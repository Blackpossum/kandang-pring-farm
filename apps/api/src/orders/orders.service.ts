import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  type CheckoutProduct,
  ProductsService,
  type ReserveLine,
} from '../products/products.service.js';
import { ProductUnavailableError } from '../products/products.errors.js';
import type {
  CreateOrderDto,
  OrderItemInputDto,
} from './dto/create-order.dto.js';
import type {
  CheckoutResponseDto,
  OrderResponseDto,
} from './dto/order-response.dto.js';
import { nextOrderCode } from './order-code.js';
import { OrderNotFoundError } from './orders.errors.js';
import { normalizePhone } from './phone.js';

/** Unpaid orders hold stock this long (Snap stops accepting payment at 55). */
export const ORDER_TTL_MINUTES = 60;

const CHECKOUT_FIELDS = {
  code: true,
  status: true,
  totalIdr: true,
  expiresAt: true,
} satisfies Prisma.OrderSelect;

const STATUS_FIELDS = {
  ...CHECKOUT_FIELDS,
  phone: true,
  customerName: true,
  deliveryMethod: true,
  paidAt: true,
  createdAt: true,
  items: {
    select: {
      qty: true,
      unitPriceIdr: true,
      product: { select: { name: true, unit: true } },
    },
  },
} satisfies Prisma.OrderSelect;

type OrderWithItems = Prisma.OrderGetPayload<{ select: typeof STATUS_FIELDS }>;

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly products: ProductsService,
  ) {}

  /**
   * Prices the cart from the database, reserves stock and creates the order,
   * all in one transaction: if any step fails, nothing is written and no
   * stock is taken.
   */
  async checkout(input: CreateOrderDto): Promise<CheckoutResponseDto> {
    const phone = normalizePhone(input.phone);
    const now = new Date();
    return this.prisma.$transaction(async (tx) => {
      const ids = input.items.map((item) => item.productId);
      const products = await this.products.findForCheckout(tx, ids);
      const lines = toReserveLines(input.items, products);
      await this.products.reserveStock(tx, lines);
      return tx.order.create({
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
        select: CHECKOUT_FIELDS,
      });
    });
  }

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

function toOrderResponse({
  phone: _phone,
  items,
  ...order
}: OrderWithItems): OrderResponseDto {
  return {
    ...order,
    items: items.map(({ product, qty, unitPriceIdr }) => ({
      productName: product.name,
      unit: product.unit,
      qty,
      unitPriceIdr,
    })),
  };
}
