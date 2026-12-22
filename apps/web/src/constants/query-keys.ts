/**
 * TanStack Query cache keys. Storefront only (the API has no cache), so they
 * live here and not in the shared package. One place, so invalidation and
 * reads can never drift apart.
 */
export const QueryKey = {
  Products: ['products'],
  order: (orderCode: string, phone: string | null) => [
    'order',
    orderCode,
    phone,
  ],
} as const;
