import type { ReactNode } from 'react';
import type { CartRow } from '../../cart/cart-rows';
import { Price } from '../atoms/Price';

type CartSummaryProps = {
  rows: CartRow[];
  subtotalIdr: number;
  children?: ReactNode;
};

/** Order lines and the estimated subtotal; the server sets the final total. */
export function CartSummary({ rows, subtotalIdr, children }: CartSummaryProps) {
  return (
    <aside
      aria-label="Ringkasan pesanan"
      className="flex flex-col gap-4 rounded-card bg-surface p-5 shadow-card"
    >
      <h2 className="font-display text-xl font-bold text-ink">Ringkasan</h2>
      <ul className="flex flex-col gap-2 text-sm">
        {rows.map(({ product, qty }) => (
          <li key={product.id} className="flex justify-between gap-3">
            <span className="text-muted">
              {product.name} × {qty}
            </span>
            <Price amount={product.priceIdr * qty} size="sm" />
          </li>
        ))}
      </ul>
      <div className="flex items-baseline justify-between gap-3 border-t border-soft-border pt-4">
        <span className="font-bold text-ink">Perkiraan subtotal</span>
        <Price amount={subtotalIdr} size="lg" />
      </div>
      <p className="text-sm text-muted">
        Total akhir dihitung ulang oleh server dengan harga dan stok terbaru
        saat checkout.
      </p>
      {children}
    </aside>
  );
}
