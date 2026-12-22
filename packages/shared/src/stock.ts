import type { ValueOf } from './enum.js';

/** At or below this many units a product counts as limited. */
export const LOW_STOCK_THRESHOLD = 5;

export const StockLevel = {
  Available: 'available',
  Limited: 'limited',
  Empty: 'empty',
} as const;
export type StockLevel = ValueOf<typeof StockLevel>;

export function stockLevel(stock: number): StockLevel {
  if (stock <= 0) return StockLevel.Empty;
  return stock <= LOW_STOCK_THRESHOLD
    ? StockLevel.Limited
    : StockLevel.Available;
}
