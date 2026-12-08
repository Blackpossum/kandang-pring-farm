import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { OrderStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsService } from '../products/products.service.js';
import type { OrderResponseDto } from './dto/order-response.dto.js';
import { decideTransition, type StatusDecision } from './order-status.js';
import { OrderNotFoundError } from './orders.errors.js';
import { normalizePhone } from './phone.js';

const STATUS_FIELDS = {
  code: true,
  status: true,
  totalIdr: true,
  expiresAt: true,
  phone: true,
  customerName: true,
  deliveryMethod: true,
  paidAt: true,
  createdAt: true,
  payment: { select: { redirectUrl: true } },
  items: {
    select: {
      qty: true,
      unitPriceIdr: true,
      product: { select: { name: true, unit: true } },
    },
  },
} satisfies Prisma.OrderSelect;

type OrderWithItems = Prisma.OrderGetPayload<{ select: typeof STATUS_FIELDS }>;

/** What the webhook needs to check a notification against our order. */
export type PayableOrder = { id: string; totalIdr: number };

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly products: ProductsService,
  ) {}

  /** The phone must match too, so knowing a code is not enough to read an order. */
  async findByCode(code: string, rawPhone: string): Promise<OrderResponseDto> {
    const phone = normalizePhone(rawPhone);
    const order = await this.prisma.order.findUnique({
      where: { code },
      select: STATUS_FIELDS,
    });
    if (!order || order.phone !== phone) {
      throw new OrderNotFoundError();
    }
    return toOrderResponse(order);
  }

  findPayable(code: string): Promise<PayableOrder | null> {
    return this.prisma.order.findUnique({
      where: { code },
      select: { id: true, totalIdr: true },
    });
  }

  /**
   * Moves an order towards `target` if the state machine allows it. The row is
   * locked first (SELECT ... FOR UPDATE), so a webhook, the expiry job and an
   * admin cancel acting on the same order run one after another, and each
   * sees the status the previous one committed.
   */
  async applyStatus(
    tx: Prisma.TransactionClient,
    orderId: string,
    target: OrderStatus,
  ): Promise<StatusDecision> {
    const [locked] = await tx.$queryRaw<
      { code: string; status: OrderStatus }[]
    >`
      SELECT code, status FROM "Order" WHERE id = ${orderId} FOR UPDATE`;
    if (!locked) {
      throw new OrderNotFoundError();
    }
    const decision = decideTransition(locked.status, target);
    await this.carryOut(tx, orderId, locked.code, decision);
    this.logger.log(
      `${locked.code}: ${locked.status} + ${target} -> ${describe(decision)}`,
    );
    return decision;
  }

  private async carryOut(
    tx: Prisma.TransactionClient,
    orderId: string,
    code: string,
    decision: StatusDecision,
  ): Promise<void> {
    if (decision.action === 'flagForReview') {
      this.logger.warn(
        `Payment received for closed order ${code}: needs review`,
      );
      await tx.order.update({
        where: { id: orderId },
        data: { needsReview: true },
      });
      return;
    }
    if (decision.action === 'ignore') {
      return;
    }
    const paidAt = decision.to === OrderStatus.PAID ? new Date() : undefined;
    await tx.order.update({
      where: { id: orderId },
      data: { status: decision.to, paidAt },
    });
    if (decision.releaseStock) {
      const items = await tx.orderItem.findMany({
        where: { orderId },
        select: { productId: true, qty: true },
      });
      await this.products.releaseStock(tx, items);
    }
  }
}

function describe(decision: StatusDecision): string {
  return decision.action === 'apply' ? decision.to : decision.action;
}

function toOrderResponse(order: OrderWithItems): OrderResponseDto {
  const { phone: _phone, payment, items, ...rest } = order;
  const awaitingPayment = rest.status === OrderStatus.PENDING_PAYMENT;
  return {
    ...rest,
    paymentUrl: awaitingPayment ? (payment?.redirectUrl ?? null) : null,
    items: items.map(({ product, qty, unitPriceIdr }) => ({
      productName: product.name,
      unit: product.unit,
      qty,
      unitPriceIdr,
    })),
  };
}
