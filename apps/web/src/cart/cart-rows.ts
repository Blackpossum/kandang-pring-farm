import type { ProductDto } from '@kandang-pring/shared';
import type { CartLine } from './cart-reducer';

export type CartRow = { product: ProductDto; qty: number };

export type CartView = {
  rows: CartRow[];
  /** Lines whose product is no longer sold; the cart page drops them. */
  missingIds: string[];
  /** Estimate from the prices on screen; the server computes the real total. */
  subtotalIdr: number;
  /** True when some line asks for more than the stock left. */
  overStock: boolean;
};

/** Joins the stored cart (ids and quantities) with live product data. */
export function cartView(lines: CartLine[], products: ProductDto[]): CartView {
  const byId = new Map(products.map((product) => [product.id, product]));
  const rows: CartRow[] = [];
  const missingIds: string[] = [];
  for (const line of lines) {
    const product = byId.get(line.productId);
    if (product) {
      rows.push({ product, qty: line.qty });
    } else {
      missingIds.push(line.productId);
    }
  }
  return {
    rows,
    missingIds,
    subtotalIdr: rows.reduce(
      (sum, row) => sum + row.product.priceIdr * row.qty,
      0,
    ),
    overStock: rows.some((row) => row.qty > row.product.stock),
  };
}
