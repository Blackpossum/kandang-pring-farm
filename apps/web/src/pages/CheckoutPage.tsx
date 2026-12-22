import { type CreateOrderRequest, WebRoute } from '@kandang-pring/shared';
import { Navigate } from 'react-router';
import { useCreateOrder } from '../api/orders';
import { Card } from '../components/atoms/Card';
import { Container } from '../components/atoms/Container';
import { Stack } from '../components/atoms/Stack';
import { Text } from '../components/atoms/Text';
import { SectionHeader } from '../components/molecules/SectionHeader';
import { CartSummary } from '../components/organisms/CartSummary';
import { CheckoutForm } from '../components/organisms/CheckoutForm';
import { QueryState } from '../components/organisms/QueryState';
import { toOrderItems } from '../cart/cart-selectors';
import { useCart } from '../cart/use-cart';
import { useCartView } from '../cart/use-cart-view';
import { rememberPhone } from '../lib/order-session';
import { usePageTitle } from './use-page-title';

export function CheckoutPage() {
  usePageTitle('Checkout');
  const { clear } = useCart();
  const { rows, subtotalIdr, overStock, products } = useCartView();
  const createOrder = useCreateOrder();

  function retry() {
    void products.refetch();
  }

  function handleSubmit(order: CreateOrderRequest) {
    createOrder.mutate(order, {
      onSuccess({ code, redirectUrl }) {
        rememberPhone(code, order.phone);
        clear();
        // Full navigation to Midtrans Snap; it sends the buyer back to the status page.
        window.location.assign(redirectUrl);
      },
    });
  }

  const emptyCart =
    products.data !== undefined && rows.length === 0 && !createOrder.isSuccess;
  if (emptyCart) {
    return <Navigate to={WebRoute.Cart} replace />;
  }

  return (
    <Container width="reading" spacing="page">
      <Stack gap="xl">
        <SectionHeader eyebrow="Checkout" title="Pesan" level={1} />
        <QueryState
          isPending={products.isPending}
          error={products.error}
          onRetry={retry}
        >
          <Stack gap="lg">
            <CartSummary rows={rows} subtotalIdr={subtotalIdr} />
            {createOrder.error ? (
              <Card tone="cream" role="alert">
                <Text tone="danger" weight="semibold">
                  {createOrder.error.message}
                </Text>
              </Card>
            ) : null}
            <CheckoutForm
              items={toOrderItems(rows)}
              subtotalIdr={subtotalIdr}
              submitting={createOrder.isPending || createOrder.isSuccess}
              disabled={overStock}
              onSubmit={handleSubmit}
            />
          </Stack>
        </QueryState>
      </Stack>
    </Container>
  );
}
