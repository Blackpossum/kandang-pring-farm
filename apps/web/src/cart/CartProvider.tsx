import { type ReactNode, useEffect, useMemo, useReducer } from 'react';
import { createCartActions, createCartApi } from './cart-api';
import { CartContext } from './cart-context';
import { cartReducer } from './cart-reducer';
import { loadCart, saveCart } from './cart-storage';

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    saveCart(lines);
  }, [lines]);

  const actions = useMemo(() => createCartActions(dispatch), []);
  const api = useMemo(() => createCartApi(lines, actions), [lines, actions]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}
