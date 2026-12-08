import { StockLevel } from '@kandang-pring/shared';
import type { BadgeTone } from '../components/atoms/Badge';

export const STOCK_BADGE: Record<
  StockLevel,
  { tone: BadgeTone; label: (stock: number) => string }
> = {
  [StockLevel.Empty]: { tone: 'fatal', label: () => 'Habis' },
  [StockLevel.Limited]: {
    tone: 'danger',
    label: (stock) => `Terbatas · sisa ${stock}`,
  },
  [StockLevel.Available]: { tone: 'success', label: () => 'Tersedia' },
};
