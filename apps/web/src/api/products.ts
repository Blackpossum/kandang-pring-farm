import type { ProductDto } from '@kandang-pring/shared';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './http';

export const productsKey = ['products'] as const;

/** Active products with live prices and stock, refreshed every 30 seconds. */
export function useProducts() {
  return useQuery({
    queryKey: productsKey,
    queryFn: () => apiFetch<ProductDto[]>('/products'),
    staleTime: 30_000,
    refetchInterval: 30_000,
  });
}
