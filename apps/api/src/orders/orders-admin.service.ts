import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { OrderStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AdminOrderDto } from './dto/admin-order.dto.js';
import {
  OrderNotCancellableError,
  OrderNotFoundError,
} from './orders.errors.js';
import { OrdersService } from './orders.service.js';

const LIST_LIMIT = 100;

const ADMIN_FIELDS = {
  code: true,
  status: true,
  needsReview: true,
  customerName: true,
  phone: true,
  email: true,
  address: true,
  deliveryMethod: true,
  totalIdr: true,
  expiresAt: true,
  paidAt: true,
  createdAt: true,
  payment: { select: { status: true, paymentType: true } },
  items: {
    select: {
      qty: true,
      unitPriceIdr: true,
      product: { select: { name: true, unit: true } },
    },
  },
} satisfies Prisma.OrderSelect;

type AdminOrderRow = Prisma.OrderGetPayload<{ select: typeof ADMIN_FIELDS }>;

@Injectable()
export class OrdersAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly orders: OrdersService,
  ) {}

  /** Newest first, flagged orders included so nothing paid gets lost. */
  async list(status?: OrderStatus): Promise<AdminOrderDto[]> {
    const rows = await this.prisma.order.findMany({
      where: status ? { status } : {},
      select: ADMIN_FIELDS,
      orderBy: { createdAt: 'desc' },
      take: LIST_LIMIT,
    });
    return rows.map(toAdminOrder);
  }

  /** Same state machine as the webhook and the expiry job: stock is released. */
  async cancel(code: string): Promise<void> {
    const order = await this.prisma.order.findUnique({
      where: { code },
      select: { id: true },
    });
    if (!order) {
      throw new OrderNotFoundError();
    }
    const decision = await this.prisma.$transaction((tx) =>
      this.orders.applyStatus(tx, order.id, OrderStatus.CANCELLED),
    );
    if (decision.action !== 'apply') {
      const { status } = await this.prisma.order.findUniqueOrThrow({
        where: { id: order.id },
        select: { status: true },
      });
      throw new OrderNotCancellableError(status);
    }
  }
}

function toAdminOrder({
  payment,
  items,
  ...order
}: AdminOrderRow): AdminOrderDto {
  return {
    ...order,
    paymentStatus: payment?.status ?? null,
    paymentType: payment?.paymentType ?? null,
    items: items.map(({ product, qty, unitPriceIdr }) => ({
      productName: product.name,
      unit: product.unit,
      qty,
      unitPriceIdr,
    })),
  };
}
