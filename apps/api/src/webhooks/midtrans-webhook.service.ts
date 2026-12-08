import { Injectable, Logger } from '@nestjs/common';
import { SecretsService } from '../config/secrets.service.js';
import { WebhookRejectReason } from '../generated/prisma/enums.js';
import { OrdersService, type PayableOrder } from '../orders/orders.service.js';
import type { VerifiedTransaction } from '../payments/midtrans.client.js';
import {
  amountMatches,
  hasValidSignature,
  type MidtransNotification,
  parseNotification,
} from '../payments/midtrans-notification.js';
import { orderStatusFor } from '../payments/midtrans-status.js';
import {
  InvalidSignatureError,
  MalformedWebhookError,
} from '../payments/payments.errors.js';
import {
  PaymentsService,
  type PaymentRef,
} from '../payments/payments.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

type Notification = { body: unknown; ip: string | undefined };

/**
 * Handles a Midtrans notification in the order the brief sets:
 * shape, signature, known order, amount, status re-check with Midtrans,
 * then record + apply in one transaction. Anything that fails a check is
 * stored in RejectedWebhook and never touches PaymentEvent.
 *
 * Responses: 400 malformed, 403 bad signature (both cannot be Midtrans),
 * 503 when Midtrans is unreachable (so it retries), 200 for everything else,
 * including rejections and duplicates, so Midtrans stops retrying.
 */
@Injectable()
export class MidtransWebhookService {
  private readonly logger = new Logger(MidtransWebhookService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly secrets: SecretsService,
    private readonly orders: OrdersService,
    private readonly payments: PaymentsService,
  ) {}

  async handle({ body, ip }: Notification): Promise<void> {
    const notification = parseNotification(body);
    if (!notification) {
      await this.reject(null, WebhookRejectReason.MALFORMED_PAYLOAD, body, ip);
      throw new MalformedWebhookError();
    }
    const orderCode = notification.order_id;
    if (!hasValidSignature(notification, this.secrets.midtransSignatureKeys)) {
      await this.reject(
        orderCode,
        WebhookRejectReason.INVALID_SIGNATURE,
        body,
        ip,
      );
      throw new InvalidSignatureError();
    }
    const order = await this.orders.findPayable(orderCode);
    const payment = order && (await this.payments.findByOrderId(order.id));
    if (!order || !payment) {
      return this.reject(
        orderCode,
        WebhookRejectReason.UNKNOWN_ORDER,
        body,
        ip,
      );
    }
    if (!amountMatches(notification.gross_amount, order.totalIdr)) {
      return this.reject(
        orderCode,
        WebhookRejectReason.AMOUNT_MISMATCH,
        body,
        ip,
      );
    }
    const verified = await this.payments.verifyWithMidtrans(orderCode);
    if (!isConsistent(verified, notification, order)) {
      return this.reject(
        orderCode,
        WebhookRejectReason.STATUS_MISMATCH,
        body,
        ip,
      );
    }
    await this.apply(order, payment, verified, body);
  }

  /**
   * Recording the event and changing the order share one transaction: if the
   * status change fails, the event row rolls back too, so Midtrans' retry is
   * processed instead of being mistaken for a duplicate.
   */
  private async apply(
    order: PayableOrder,
    payment: PaymentRef,
    verified: VerifiedTransaction,
    body: unknown,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const isNew = await this.payments.recordEvent(
        tx,
        payment.id,
        verified,
        body,
      );
      if (!isNew) {
        this.logger.log(
          `Duplicate ${verified.transactionStatus} for order ${order.id}`,
        );
        return;
      }
      await this.payments.updateStatus(tx, payment.id, verified);
      const target = orderStatusFor(
        verified.transactionStatus,
        verified.fraudStatus,
      );
      if (target) {
        await this.orders.applyStatus(tx, order.id, target);
      }
    });
  }

  private async reject(
    orderCode: string | null,
    reason: WebhookRejectReason,
    payload: unknown,
    ip: string | undefined,
  ): Promise<void> {
    this.logger.warn(
      `Rejected webhook for ${orderCode ?? 'unknown order'}: ${reason}`,
    );
    await this.payments.recordRejection({ orderCode, reason, payload, ip });
  }
}

/** Midtrans' own record must be the same transaction for the same amount. */
function isConsistent(
  verified: VerifiedTransaction | null,
  notification: MidtransNotification,
  order: PayableOrder,
): verified is VerifiedTransaction {
  return (
    verified !== null &&
    verified.transactionId === notification.transaction_id &&
    amountMatches(verified.grossAmount, order.totalIdr)
  );
}
