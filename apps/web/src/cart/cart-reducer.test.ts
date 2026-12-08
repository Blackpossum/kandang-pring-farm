import { FieldLimit } from '@kandang-pring/shared';
import { describe, expect, it } from 'vitest';
import { CartActionType, cartReducer } from './cart-reducer';

describe('cartReducer', () => {
  it('adds a new product with qty 1, then increments', () => {
    const once = cartReducer([], { type: CartActionType.Add, productId: 'a' });
    expect(
      cartReducer(once, { type: CartActionType.Add, productId: 'a' }),
    ).toEqual([{ productId: 'a', qty: 2 }]);
  });

  it('removes a line when qty drops to 0', () => {
    const lines = [{ productId: 'a', qty: 1 }];
    expect(
      cartReducer(lines, {
        type: CartActionType.SetQty,
        productId: 'a',
        qty: 0,
      }),
    ).toEqual([]);
  });

  it('caps qty at the API limit', () => {
    const lines = [{ productId: 'a', qty: 1 }];
    expect(
      cartReducer(lines, {
        type: CartActionType.SetQty,
        productId: 'a',
        qty: 500,
      }),
    ).toEqual([{ productId: 'a', qty: FieldLimit.QtyMax }]);
  });

  it('keeps only products still sold, and the same array when nothing changes', () => {
    const lines = [
      { productId: 'a', qty: 1 },
      { productId: 'gone', qty: 2 },
    ];
    const kept = cartReducer(lines, {
      type: CartActionType.RetainOnly,
      productIds: new Set(['a']),
    });
    expect(kept).toEqual([{ productId: 'a', qty: 1 }]);
    expect(
      cartReducer(kept, {
        type: CartActionType.RetainOnly,
        productIds: new Set(['a']),
      }),
    ).toBe(kept);
  });

  it('clears everything', () => {
    expect(
      cartReducer([{ productId: 'a', qty: 3 }], { type: CartActionType.Clear }),
    ).toEqual([]);
  });
});
