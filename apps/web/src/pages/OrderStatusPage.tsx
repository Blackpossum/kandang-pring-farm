import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { ApiError } from '../api/http';
import { useOrder } from '../api/orders';
import { ButtonLink } from '../components/atoms/ButtonLink';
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
  const { code = '' } = useParams();
  usePageTitle(`Pesanan ${code}`);
  const [phone, setPhone] = useState(() => recallPhone(code));
  const order = useOrder(code, phone);

  const notFound =
    order.error instanceof ApiError && order.error.status === 404;

  // Remember a typed phone only once the API confirmed it matches the order.
  const found = order.data !== undefined;
  useEffect(() => {
    if (found && phone) {
      rememberPhone(code, phone);
    }
  }, [found, code, phone]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6 md:py-10">
      {phone === null || notFound ? (
        <PhonePrompt
          onSubmit={setPhone}
          error={
            notFound
              ? 'Pesanan tidak ditemukan untuk kode dan nomor HP ini.'
              : undefined
          }
        />
      ) : (
        <QueryState
          isPending={order.isPending}
          error={order.error}
          onRetry={() => void order.refetch()}
        >
          {order.data ? <OrderStatusCard order={order.data} /> : null}
        </QueryState>
      )}
      <ButtonLink to="/produk" variant="ghost" className="self-center">
        Belanja lagi
      </ButtonLink>
    </div>
  );
}
