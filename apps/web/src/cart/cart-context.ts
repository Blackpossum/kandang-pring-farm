import { createContext } from 'react';
import type { CartLine } from './cart-reducer';

export type CartApi = {
  lines: CartLine[];
  count: number;
  qtyOf: (productId: string) => number;
  add: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  retainOnly: (productIds: ReadonlySet<string>) => void;
  clear: () => void;
};

/** A small context instead of prop drilling the cart through the tree. */
export const CartContext = createContext<CartApi | null>(null);
