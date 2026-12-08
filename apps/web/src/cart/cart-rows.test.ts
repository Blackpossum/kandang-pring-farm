import type { ProductDto } from '@kandang-pring/shared';
import { describe, expect, it } from 'vitest';
import { cartView } from './cart-rows';

const product = (id: string, priceIdr: number, stock: number): ProductDto => ({
  id,
  sku: id,
  name: id,
  category: 'EGG',
  unit: 'butir',
  priceIdr,
  stock,
});

describe('cartView', () => {
  it('joins lines with products and sums the estimate', () => {
    const view = cartView(
      [
        { productId: 'a', qty: 2 },
        { productId: 'b', qty: 3 },
      ],
      [product('a', 85000, 10), product('b', 2500, 10)],
    );
    expect(view.rows).toHaveLength(2);
    expect(view.subtotalIdr).toBe(177500);
    expect(view.overStock).toBe(false);
  });

  it('reports lines whose product disappeared', () => {
    const view = cartView(
      [{ productId: 'gone', qty: 1 }],
      [product('a', 1000, 1)],
    );
    expect(view.rows).toEqual([]);
    expect(view.missingIds).toEqual(['gone']);
  });

  it('flags a quantity above the stock left', () => {
    const view = cartView(
      [{ productId: 'a', qty: 4 }],
      [product('a', 1000, 3)],
    );
    expect(view.overStock).toBe(true);
  });
});
