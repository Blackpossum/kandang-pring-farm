import type {
  CheckoutResponse,
  CreateOrderRequest,
  OrderDto,
} from '@kandang-pring/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, apiFetch } from './http';
import { productsKey } from './products';

const POLL_MS = 5_000;

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (order: CreateOrderRequest) =>
      apiFetch<CheckoutResponse>('/orders', {
        method: 'POST',
        body: JSON.stringify(order),
      }),
    // Stock changed (or a 409 told us it was stale): reload the catalog.
    onSettled: () => queryClient.invalidateQueries({ queryKey: productsKey }),
  });
}

/**
 * Order status, polled every 5 seconds while payment is pending. The page
 * trusts only this API answer, never the query string Snap redirects with.
 */
export function useOrder(code: string, phone: string | null) {
  return useQuery({
    queryKey: ['order', code, phone],
    queryFn: () =>
      apiFetch<OrderDto>(
        `/orders/${encodeURIComponent(code)}?phone=${encodeURIComponent(phone ?? '')}`,
      ),
    enabled: phone !== null,
    refetchInterval: (query) =>
      query.state.data?.status === 'PENDING_PAYMENT' ? POLL_MS : false,
    retry: (failures, error) =>
      !(error instanceof ApiError && error.status < 500) && failures < 2,
  });
}
