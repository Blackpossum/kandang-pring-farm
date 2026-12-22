import { useEffect, useMemo } from 'react';
import { useProducts } from '../api/products';
import {
  type CartRow,
  exceedsStock,
  subtotal,
  toCartRows,
} from './cart-selectors';
import { useCart } from './use-cart';

export type CartView = {
  rows: CartRow[];
  subtotalIdr: number;
  overStock: boolean;
  products: ReturnType<typeof useProducts>;
};

/**
 * The cart as pages show it: stored lines joined with live products. Also
 * drops lines whose product stopped being sold, so the header count and
 * storage never keep ghosts.
 */
export function useCartView(): CartView {
  const { lines, retainOnly } = useCart();
  const products = useProducts();
  const { data } = products;

  useEffect(() => {
    if (data) {
      retainOnly(new Set(data.map((product) => product.id)));
    }
  }, [data, retainOnly]);

  const rows = useMemo(() => toCartRows(lines, data ?? []), [lines, data]);

  return {
    rows,
    subtotalIdr: subtotal(rows),
    overStock: rows.some(exceedsStock),
    products,
  };
}
