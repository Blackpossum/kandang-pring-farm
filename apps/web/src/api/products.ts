import { ApiRoute, type ProductDto, buildPath } from '@kandang-pring/shared';
import { useQuery } from '@tanstack/react-query';
import { QueryKey } from '../constants/query-keys';
import { RefreshInterval } from '../constants/timing';
import { apiRequest } from './http';

function fetchProducts(): Promise<ProductDto[]> {
  return apiRequest<ProductDto[]>({ path: buildPath(ApiRoute.Products) });
}

/** Active products with live prices and stock. */
export function useProducts() {
  return useQuery({
    queryKey: QueryKey.Products,
    queryFn: fetchProducts,
    staleTime: RefreshInterval.CatalogMs,
    refetchInterval: RefreshInterval.CatalogMs,
  });
}
