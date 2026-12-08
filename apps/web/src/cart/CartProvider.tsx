import { type ReactNode, useEffect, useMemo, useReducer } from 'react';
import { CartContext, type CartApi } from './cart-context';
import { cartReducer } from './cart-reducer';
import { loadCart, saveCart } from './cart-storage';

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    saveCart(lines);
  }, [lines]);

  const api = useMemo<CartApi>(
    () => ({
      lines,
      count: lines.reduce((sum, line) => sum + line.qty, 0),
      qtyOf: (productId) =>
        lines.find((line) => line.productId === productId)?.qty ?? 0,
      add: (productId) => dispatch({ type: 'add', productId }),
      setQty: (productId, qty) => dispatch({ type: 'setQty', productId, qty }),
      remove: (productId) => dispatch({ type: 'remove', productId }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [lines],
  );

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}
