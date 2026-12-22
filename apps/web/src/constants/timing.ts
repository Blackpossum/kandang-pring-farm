/** How often live data is refreshed while a page is open. */
export const RefreshInterval = {
  /** Prices and stock change rarely; 30 s keeps badges honest. */
  CatalogMs: 30_000,
  /** A paid order should flip to "Dibayar" within one poll of the webhook. */
  OrderStatusMs: 5_000,
} as const;
