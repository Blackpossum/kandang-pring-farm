import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ProductResponseDto } from './dto/product-response.dto.js';
import {
  InsufficientStockError,
  ProductNotFoundError,
  ProductUnavailableError,
} from './products.errors.js';

/** Selecting only public columns keeps internal fields out of every response. */
const PUBLIC_FIELDS = {
  id: true,
  sku: true,
  name: true,
  category: true,
  unit: true,
  priceIdr: true,
  stock: true,
} satisfies Prisma.ProductSelect;

/** What checkout needs to price an order: the price comes from the DB only. */
export type CheckoutProduct = { id: string; name: string; priceIdr: number };

/** One stock change: take qty units of a product. */
export type ReserveLine = { product: CheckoutProduct; qty: number };

/** Units going back on the shelf. */
export type ReleaseLine = { productId: string; qty: number };

/**
 * Owns the product table, including stock. Other modules change stock only
 * through reserveStock, passing their transaction client so the stock change
 * commits or rolls back together with their own writes.
 */
@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Active products, grouped by category for the catalog page. */
  findActive(): Promise<ProductResponseDto[]> {
    return this.prisma.product.findMany({
      where: { active: true },
      select: PUBLIC_FIELDS,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  /** An inactive product is reported as not found, like a missing one. */
  async findActiveById(id: string): Promise<ProductResponseDto> {
    const product = await this.prisma.product.findFirst({
      where: { id, active: true },
      select: PUBLIC_FIELDS,
    });
    if (!product) {
      throw new ProductNotFoundError();
    }
    return product;
  }

  /** Loads the products in a cart; any missing or inactive one fails checkout. */
  async findForCheckout(
    tx: Prisma.TransactionClient,
    ids: string[],
  ): Promise<Map<string, CheckoutProduct>> {
    const products = await tx.product.findMany({
      where: { id: { in: ids }, active: true },
      select: { id: true, name: true, priceIdr: true },
    });
    if (products.length !== new Set(ids).size) {
      throw new ProductUnavailableError();
    }
    return new Map(products.map((product) => [product.id, product]));
  }

  /**
   * Takes stock with one conditional UPDATE per product:
   *   UPDATE "Product" SET stock = stock - qty
   *   WHERE id = ? AND active AND stock >= qty
   * Postgres locks the row and re-checks the WHERE after any concurrent update
   * commits, so two checkouts can never both take the last unit: the loser
   * matches 0 rows and the whole transaction rolls back.
   * Lines are processed in productId order, so two multi-item checkouts lock
   * rows in the same order and cannot deadlock each other.
   */
  async reserveStock(
    tx: Prisma.TransactionClient,
    lines: ReserveLine[],
  ): Promise<void> {
    const ordered = [...lines].sort((a, b) =>
      a.product.id.localeCompare(b.product.id),
    );
    for (const { product, qty } of ordered) {
      const { count } = await tx.product.updateMany({
        where: { id: product.id, active: true, stock: { gte: qty } },
        data: { stock: { decrement: qty } },
      });
      if (count === 0) {
        throw new InsufficientStockError(product.name);
      }
    }
  }

  /** Puts reserved units back when an unpaid order expires or is cancelled. */
  async releaseStock(
    tx: Prisma.TransactionClient,
    lines: ReleaseLine[],
  ): Promise<void> {
    const ordered = [...lines].sort((a, b) =>
      a.productId.localeCompare(b.productId),
    );
    for (const { productId, qty } of ordered) {
      await tx.product.update({
        where: { id: productId },
        data: { stock: { increment: qty } },
      });
    }
  }
}
