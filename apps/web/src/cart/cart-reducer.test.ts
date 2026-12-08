import { describe, expect, it } from 'vitest';
import { cartReducer, MAX_QTY } from './cart-reducer';

describe('cartReducer', () => {
  it('adds a new product with qty 1, then increments', () => {
    const once = cartReducer([], { type: 'add', productId: 'a' });
    expect(cartReducer(once, { type: 'add', productId: 'a' })).toEqual([
      { productId: 'a', qty: 2 },
    ]);
  });

  it('removes a line when qty drops to 0', () => {
    const lines = [{ productId: 'a', qty: 1 }];
    expect(
      cartReducer(lines, { type: 'setQty', productId: 'a', qty: 0 }),
    ).toEqual([]);
  });

  it('caps qty at the API limit', () => {
    const lines = [{ productId: 'a', qty: 1 }];
    expect(
      cartReducer(lines, { type: 'setQty', productId: 'a', qty: 500 }),
    ).toEqual([{ productId: 'a', qty: MAX_QTY }]);
  });

  it('clears everything', () => {
    expect(
      cartReducer([{ productId: 'a', qty: 3 }], { type: 'clear' }),
    ).toEqual([]);
  });
});
