import type { OrderStatus } from '@kandang-pring/shared';
import { ORDER_STATUS_CONTENT } from '../../content/order-status';
import { Badge } from '../atoms/Badge';

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { tone, label } = ORDER_STATUS_CONTENT[status].badge;
  return <Badge tone={tone}>{label}</Badge>;
}
