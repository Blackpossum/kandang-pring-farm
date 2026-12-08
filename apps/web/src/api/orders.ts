import {
  ApiRoute,
  type CheckoutResponse,
  type CreateOrderRequest,
  ErrorCode,
  HttpMethod,
  type OrderDto,
  OrderStatus,
  buildPath,
} from '@kandang-pring/shared';
import {
  type Query,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { QueryKey } from '../constants/query-keys';
import { RetryPolicy } from '../constants/retry';
import { RefreshInterval } from '../constants/timing';
import { ApiError } from './api-error';
import { apiRequest } from './http';

function createOrder(order: CreateOrderRequest): Promise<CheckoutResponse> {
  return apiRequest<CheckoutResponse>({
    path: buildPath(ApiRoute.Orders),
    method: HttpMethod.Post,
    body: order,
  });
}

function fetchOrder(orderCode: string, phone: string): Promise<OrderDto> {
  return apiRequest<OrderDto>({
    path: buildPath(ApiRoute.Order, {
      params: { orderCode },
      query: { phone },
    }),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  function refreshCatalog() {
    // Stock changed (or a 409 told us it was stale): reload the catalog.
    return queryClient.invalidateQueries({ queryKey: QueryKey.Products });
  }
  return useMutation({ mutationFn: createOrder, onSettled: refreshCatalog });
}

/** Poll only while the buyer is still expected to pay. */
function pollWhilePending({ state: { data } }: Query<OrderDto, ApiError>) {
  return data?.status === OrderStatus.PendingPayment
    ? RefreshInterval.OrderStatusMs
    : false;
}

/** Retry network hiccups and 5xx, never a definite answer such as 404. */
function retryTransient(failureCount: number, { status }: ApiError) {
  const definite = status !== null && status < RetryPolicy.ServerErrorFrom;
  return !definite && failureCount < RetryPolicy.MaxRetries;
}

/**
 * Order status for the buyer's order code (KP-YYYYMMDD-NNNN) plus the phone
 * used at checkout. The page trusts only this API answer, never the query
 * string Snap redirects with.
 */
export function useOrder(orderCode: string, phone: string | null) {
  return useQuery<OrderDto, ApiError>({
    queryKey: QueryKey.order(orderCode, phone),
    queryFn: () => fetchOrder(orderCode, phone ?? ''),
    enabled: phone !== null,
    refetchInterval: pollWhilePending,
    retry: retryTransient,
  });
}

export function isOrderNotFound(error: ApiError | null): boolean {
  return error?.code === ErrorCode.OrderNotFound;
}
