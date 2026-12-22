import type { ProductDto } from '@kandang-pring/shared';
import { describe, expect, it } from 'vitest';
import {
  exceedsStock,
  subtotal,
  toCartRows,
  toOrderItems,
} from './cart-selectors';

const product = (id: string, priceIdr: number, stock: number): ProductDto => ({
  id,
  sku: id,
  name: id,
  category: 'EGG',
  unit: 'butir',
  priceIdr,
  stock,
});

describe('cart selectors', () => {
  const products = [product('a', 85000, 10), product('b', 2500, 2)];

  it('joins lines with products and skips products no longer sold', () => {
    const rows = toCartRows(
      [
        { productId: 'a', qty: 2 },
        { productId: 'gone', qty: 1 },
      ],
      products,
    );
    expect(rows.map((row) => row.product.id)).toEqual(['a']);
  });

  it('sums the estimated subtotal', () => {
    const rows = toCartRows(
      [
        { productId: 'a', qty: 2 },
        { productId: 'b', qty: 3 },
      ],
      products,
    );
    expect(subtotal(rows)).toBe(177500);
  });

  it('flags a quantity above the stock left', () => {
    const [row] = toCartRows([{ productId: 'b', qty: 3 }], products);
    expect(row && exceedsStock(row)).toBe(true);
  });

  it('sends only ids and quantities', () => {
    const rows = toCartRows([{ productId: 'a', qty: 2 }], products);
    expect(toOrderItems(rows)).toEqual([{ productId: 'a', qty: 2 }]);
  });
});
