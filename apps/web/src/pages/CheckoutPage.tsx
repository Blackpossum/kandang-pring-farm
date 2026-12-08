import type { CreateOrderRequest } from '@kandang-pring/shared';
import { Navigate } from 'react-router';
import { useCreateOrder } from '../api/orders';
import { useProducts } from '../api/products';
import { CartSummary } from '../components/organisms/CartSummary';
import { CheckoutForm } from '../components/organisms/CheckoutForm';
import { QueryState } from '../components/organisms/QueryState';
import { SectionHeader } from '../components/organisms/SectionHeader';
import { cartView } from '../cart/cart-rows';
import { useCart } from '../cart/use-cart';
import { rememberPhone } from '../lib/order-session';
import { usePageTitle } from './use-page-title';

export function CheckoutPage() {
  usePageTitle('Checkout');
  const cart = useCart();
  const products = useProducts();
  const createOrder = useCreateOrder();
  const view = cartView(cart.lines, products.data ?? []);

  if (products.data && view.rows.length === 0 && !createOrder.isSuccess) {
    return <Navigate to="/keranjang" replace />;
  }

  const submit = (order: CreateOrderRequest) => {
    createOrder.mutate(order, {
      onSuccess: (result) => {
        rememberPhone(result.code, order.phone);
        cart.clear();
        // Full navigation to Midtrans Snap; it sends the buyer back to /pesanan/:code.
        window.location.assign(result.redirectUrl);
      },
    });
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
      <SectionHeader eyebrow="Checkout" title="Data pemesan" />
      <QueryState
        isPending={products.isPending}
        error={products.error}
        onRetry={() => void products.refetch()}
      >
        <div className="grid gap-6 md:grid-cols-[1fr_360px] md:items-start">
          <div className="flex flex-col gap-4">
            {createOrder.error ? (
              <p
                role="alert"
                className="rounded-card bg-terracotta-soft p-4 font-semibold text-terracotta-text"
              >
                {createOrder.error.message}
              </p>
            ) : null}
            <CheckoutForm
              items={view.rows.map(({ product, qty }) => ({
                productId: product.id,
                qty,
              }))}
              submitting={createOrder.isPending || createOrder.isSuccess}
              disabled={view.overStock}
              onSubmit={submit}
            />
          </div>
          <CartSummary rows={view.rows} subtotalIdr={view.subtotalIdr} />
        </div>
      </QueryState>
    </div>
  );
}
