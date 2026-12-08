import { stockLevel } from '../../lib/catalog';
import { Badge } from '../atoms/Badge';

export function StockBadge({ stock }: { stock: number }) {
  switch (stockLevel(stock)) {
    case 'empty':
      return <Badge tone="fatal">Habis</Badge>;
    case 'limited':
      return <Badge tone="danger">Terbatas · sisa {stock}</Badge>;
    case 'available':
      return <Badge tone="success">Tersedia</Badge>;
  }
}
