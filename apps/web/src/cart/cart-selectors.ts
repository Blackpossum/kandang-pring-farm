import type { ProductDto } from '@kandang-pring/shared';
import type { CartLine } from './cart-reducer';

export type CartRow = { product: ProductDto; qty: number };

/** Pure functions over cart data: no React, easy to test. */
export function lineTotal({ product, qty }: CartRow): number {
  return product.priceIdr * qty;
}

/** Estimate from the prices on screen; the server computes the real total. */
export function subtotal(rows: CartRow[]): number {
  return rows.reduce((sum, row) => sum + lineTotal(row), 0);
}

export function exceedsStock({ product, qty }: CartRow): boolean {
  return qty > product.stock;
}

/** Joins the stored lines (ids and quantities) with live product data. */
export function toCartRows(
  lines: CartLine[],
  products: ProductDto[],
): CartRow[] {
  const byId = new Map(products.map((product) => [product.id, product]));
  return lines.flatMap(({ productId, qty }) => {
    const product = byId.get(productId);
    return product ? [{ product, qty }] : [];
  });
}

export function toOrderItems(rows: CartRow[]) {
  return rows.map(({ product, qty }) => ({ productId: product.id, qty }));
}
