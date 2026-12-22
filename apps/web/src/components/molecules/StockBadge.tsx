import { stockLevel } from '@kandang-pring/shared';
import { STOCK_BADGE } from '../../content/stock-badge';
import { Badge } from '../atoms/Badge';

export function StockBadge({ stock }: { stock: number }) {
  const { tone, label } = STOCK_BADGE[stockLevel(stock)];
  return <Badge tone={tone}>{label(stock)}</Badge>;
}
