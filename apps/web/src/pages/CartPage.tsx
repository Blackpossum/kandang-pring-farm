import { useEffect } from 'react';
import { useProducts } from '../api/products';
import { ButtonLink } from '../components/atoms/ButtonLink';
import { Illustration } from '../components/atoms/Illustration';
import { CartItem } from '../components/molecules/CartItem';
import { CartSummary } from '../components/organisms/CartSummary';
import { QueryState } from '../components/organisms/QueryState';
import { SectionHeader } from '../components/organisms/SectionHeader';
import { cartView } from '../cart/cart-rows';
import { useCart } from '../cart/use-cart';
import { usePageTitle } from './use-page-title';

export function CartPage() {
  usePageTitle('Keranjang');
  const cart = useCart();
  const products = useProducts();
  const view = cartView(cart.lines, products.data ?? []);

  // Drop lines whose product was deactivated since it was added.
  const { remove } = cart;
  const missing = products.data ? view.missingIds.join(',') : '';
  useEffect(() => {
    if (missing) missing.split(',').forEach(remove);
  }, [missing, remove]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
      <SectionHeader eyebrow="Keranjang" title="Pesananmu" />
      <QueryState
        isPending={products.isPending}
        error={products.error}
        onRetry={() => void products.refetch()}
      >
        {view.rows.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-12 text-center">
            <Illustration name="emptyCart" className="w-48" />
            <p className="font-semibold text-ink">Keranjang masih kosong.</p>
            <ButtonLink to="/produk">Lihat produk</ButtonLink>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-[1fr_360px] md:items-start">
            <ul className="flex flex-col gap-3" aria-label="Isi keranjang">
              {view.rows.map(({ product, qty }) => (
                <CartItem
                  key={product.id}
                  product={product}
                  qty={qty}
                  onQtyChange={(next) => cart.setQty(product.id, next)}
                  onRemove={() => cart.remove(product.id)}
                />
              ))}
            </ul>
            <CartSummary rows={view.rows} subtotalIdr={view.subtotalIdr}>
              {view.overStock ? (
                <p
                  role="alert"
                  className="text-sm font-semibold text-terracotta-text"
                >
                  Ada jumlah yang melebihi stok. Sesuaikan dulu sebelum lanjut.
                </p>
              ) : null}
              <ButtonLink
                to="/checkout"
                variant="accent"
                className={`w-full ${view.overStock ? 'pointer-events-none opacity-50' : ''}`}
                aria-disabled={view.overStock}
                tabIndex={view.overStock ? -1 : undefined}
              >
                Lanjut ke checkout
              </ButtonLink>
            </CartSummary>
          </div>
        )}
      </QueryState>
    </div>
  );
}
