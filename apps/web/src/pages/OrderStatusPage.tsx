import { WebRoute } from '@kandang-pring/shared';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { isOrderNotFound, useOrder } from '../api/orders';
import { Container } from '../components/atoms/Container';
import { Link } from '../components/atoms/Link';
import { Stack } from '../components/atoms/Stack';
import { OrderStatusCard } from '../components/organisms/OrderStatusCard';
import { PhonePrompt } from '../components/organisms/PhonePrompt';
import { QueryState } from '../components/organisms/QueryState';
import { recallPhone, rememberPhone } from '../lib/order-session';
import { usePageTitle } from './use-page-title';

/**
 * Snap redirects here with ?order_id=&transaction_status=. We ignore those
 * query values on purpose: anyone can type them. Only the API answer counts.
 */
export function OrderStatusPage() {
  const { orderCode = '' } = useParams();
  usePageTitle(`Pesanan ${orderCode}`);
  const [phone, setPhone] = useState(() => recallPhone(orderCode));
  const { data: order, isPending, error, refetch } = useOrder(orderCode, phone);
  const notFound = isOrderNotFound(error);

  // Remember a typed phone only once the API confirmed it matches the order.
  useEffect(() => {
    if (order && phone) {
      rememberPhone(orderCode, phone);
    }
  }, [order, orderCode, phone]);

  function retry() {
    void refetch();
  }

  return (
    <Container width="narrow" spacing="page">
      <Stack gap="xl" align="stretch">
        {phone === null || notFound ? (
          <PhonePrompt onSubmit={setPhone} notFound={notFound} />
        ) : (
          <QueryState isPending={isPending} error={error} onRetry={retry}>
            {order ? <OrderStatusCard order={order} /> : null}
          </QueryState>
        )}
        <Stack align="center">
          <Link
            look={{ appearance: 'button', variant: 'ghost' }}
            to={WebRoute.Catalog}
          >
            Belanja lagi
          </Link>
        </Stack>
      </Stack>
    </Container>
  );
}
