import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import type { WebhookRejectReason } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  MidtransClient,
  type SnapRequest,
  type VerifiedTransaction,
} from './midtrans.client.js';

export type PaymentRef = { id: string; orderId: string };

export type Rejection = {
  orderCode: string | null;
  reason: WebhookRejectReason;
  payload: unknown;
  ip: string | undefined;
};

/** Owns Payment, PaymentEvent and RejectedWebhook. */
@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly midtrans: MidtransClient,
  ) {}

  /** Creates the Snap transaction and stores it. Returns the payment page URL. */
  async createSnapPayment(
    orderId: string,
    request: SnapRequest,
  ): Promise<string> {
    const snap = await this.midtrans.createSnapTransaction(request);
    await this.prisma.payment.create({
      data: {
        orderId,
        snapToken: snap.token,
        redirectUrl: snap.redirectUrl,
        status: 'pending',
        grossAmount: request.grossAmount,
      },
    });
    return snap.redirectUrl;
  }

  findByOrderId(orderId: string): Promise<PaymentRef | null> {
    return this.prisma.payment.findUnique({
      where: { orderId },
      select: { id: true, orderId: true },
    });
  }

  verifyWithMidtrans(orderCode: string): Promise<VerifiedTransaction | null> {
    return this.midtrans.getTransaction(orderCode);
  }

  async recordRejection(rejection: Rejection): Promise<void> {
    await this.prisma.rejectedWebhook.create({
      data: { ...rejection, payload: toJson(rejection.payload) },
    });
  }

  /**
   * Stores a verified event once. INSERT ... ON CONFLICT DO NOTHING on
   * (transactionId, transactionStatus): a repeat returns false instead of
   * throwing, so the surrounding transaction stays usable. A concurrent
   * duplicate waits for the first insert to commit, then gets false.
   */
  async recordEvent(
    tx: Prisma.TransactionClient,
    paymentId: string,
    transaction: VerifiedTransaction,
    payload: unknown,
  ): Promise<boolean> {
    const { count } = await tx.paymentEvent.createMany({
      data: {
        paymentId,
        transactionId: transaction.transactionId,
        transactionStatus: transaction.transactionStatus,
        payload: toJson(payload),
      },
      skipDuplicates: true,
    });
    return count === 1;
  }

  async updateStatus(
    tx: Prisma.TransactionClient,
    paymentId: string,
    transaction: VerifiedTransaction,
  ): Promise<void> {
    await tx.payment.update({
      where: { id: paymentId },
      data: {
        status: transaction.transactionStatus,
        paymentType: transaction.paymentType ?? null,
      },
    });
  }
}

function toJson(value: unknown): Prisma.InputJsonValue {
  return (value ?? {}) as Prisma.InputJsonValue;
}
