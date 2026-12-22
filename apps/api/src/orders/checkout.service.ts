import { Injectable, Logger } from '@nestjs/common';
import { OrderStatus } from '../generated/prisma/enums.js';
import type { SnapRequest } from '../payments/midtrans.client.js';
import { PaymentsService } from '../payments/payments.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductUnavailableError } from '../products/products.errors.js';
import {
  type CheckoutProduct,
  ProductsService,
  type ReserveLine,
} from '../products/products.service.js';
import type {
  CreateOrderDto,
  OrderItemInputDto,
} from './dto/create-order.dto.js';
import type { CheckoutResponseDto } from './dto/order-response.dto.js';
import { nextOrderCode } from './order-code.js';
import { OrdersService } from './orders.service.js';
import { normalizePhone } from './phone.js';

/** Unpaid orders hold stock this long (Snap stops accepting payment at 55). */
export const ORDER_TTL_MINUTES = 60;

type PlacedOrder = {
  order: {
    id: string;
    code: string;
    status: OrderStatus;
    totalIdr: number;
    expiresAt: Date;
  };
  snap: SnapRequest;
};

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly products: ProductsService,
    private readonly orders: OrdersService,
    private readonly payments: PaymentsService,
  ) {}

  /**
   * 1. One DB transaction: price from the DB, reserve stock, create the order.
   * 2. After commit, create the Snap payment. Calling Midtrans outside the
   *    transaction keeps row locks short; if it fails, the order is cancelled
   *    and its stock released, so a failed payment never holds stock.
   */
  async checkout(input: CreateOrderDto): Promise<CheckoutResponseDto> {
    const { order, snap } = await this.placeOrder(input);
    try {
      const redirectUrl = await this.payments.createSnapPayment(order.id, snap);
      const { id: _id, ...summary } = order;
      return { ...summary, redirectUrl };
    } catch (error) {
      this.logger.warn(`Payment creation failed, cancelling ${order.code}`);
      await this.prisma.$transaction((tx) =>
        this.orders.applyStatus(tx, order.id, OrderStatus.CANCELLED),
      );
      throw error;
    }
  }

  private placeOrder(input: CreateOrderDto): Promise<PlacedOrder> {
    const phone = normalizePhone(input.phone);
    const now = new Date();
    return this.prisma.$transaction(async (tx) => {
      const ids = input.items.map((item) => item.productId);
      const products = await this.products.findForCheckout(tx, ids);
      const lines = toReserveLines(input.items, products);
      await this.products.reserveStock(tx, lines);
      const order = await tx.order.create({
        data: {
          code: await nextOrderCode(tx, now),
          customerName: input.customerName,
          phone,
          email: input.email ?? null,
          address: input.address ?? null,
          deliveryMethod: input.deliveryMethod,
          totalIdr: orderTotal(lines),
          expiresAt: new Date(now.getTime() + ORDER_TTL_MINUTES * 60_000),
          items: { create: lines.map(toOrderItem) },
        },
        select: {
          id: true,
          code: true,
          status: true,
          totalIdr: true,
          expiresAt: true,
        },
      });
      return { order, snap: toSnapRequest(order, input, phone, lines) };
    });
  }
}

function toReserveLines(
  items: OrderItemInputDto[],
  products: Map<string, CheckoutProduct>,
): ReserveLine[] {
  return items.map(({ productId, qty }) => {
    const product = products.get(productId);
    if (!product) {
      throw new ProductUnavailableError();
    }
    return { product, qty };
  });
}

/** Server-side total: the client never sends a price. */
export function orderTotal(lines: ReserveLine[]): number {
  return lines.reduce(
    (sum, { product, qty }) => sum + product.priceIdr * qty,
    0,
  );
}

/** Snapshot the price, so later price changes never alter a placed order. */
function toOrderItem({ product, qty }: ReserveLine) {
  return { productId: product.id, qty, unitPriceIdr: product.priceIdr };
}

function toSnapRequest(
  order: { code: string; totalIdr: number },
  input: CreateOrderDto,
  phone: string,
  lines: ReserveLine[],
): SnapRequest {
  return {
    orderCode: order.code,
    grossAmount: order.totalIdr,
    items: lines.map(({ product, qty }) => ({
      id: product.id,
      name: product.name,
      price: product.priceIdr,
      quantity: qty,
    })),
    customer: { name: input.customerName, phone, email: input.email ?? null },
  };
}
