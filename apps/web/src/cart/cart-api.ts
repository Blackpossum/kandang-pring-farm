import type { Dispatch } from 'react';
import type { CartApi } from './cart-context';
import { type CartAction, CartActionType, type CartLine } from './cart-reducer';

export type CartActions = Pick<
  CartApi,
  'add' | 'setQty' | 'remove' | 'retainOnly' | 'clear'
>;

/**
 * Named operations over the reducer's dispatch. They depend only on
 * dispatch, which React keeps stable, so they never change identity and are
 * safe in effect dependency lists.
 */
export function createCartActions(dispatch: Dispatch<CartAction>): CartActions {
  return {
    add: (productId) => dispatch({ type: CartActionType.Add, productId }),
    setQty: (productId, qty) =>
      dispatch({ type: CartActionType.SetQty, productId, qty }),
    remove: (productId) => dispatch({ type: CartActionType.Remove, productId }),
    retainOnly: (productIds) =>
      dispatch({ type: CartActionType.RetainOnly, productIds }),
    clear: () => dispatch({ type: CartActionType.Clear }),
  };
}

/** The current cart state plus its actions, as components see it. */
export function createCartApi(
  lines: CartLine[],
  actions: CartActions,
): CartApi {
  return {
    ...actions,
    lines,
    count: lines.reduce((sum, line) => sum + line.qty, 0),
    qtyOf: (productId) =>
      lines.find((line) => line.productId === productId)?.qty ?? 0,
  };
}
