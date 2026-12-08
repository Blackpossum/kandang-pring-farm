import type { OrderStatus } from '@kandang-pring/shared';
import { Badge, type BadgeTone } from '../atoms/Badge';

/** Order status to badge role, per the Stitch status standard. */
const STATUS: Record<OrderStatus, { tone: BadgeTone; label: string }> = {
  PENDING_PAYMENT: { tone: 'pending', label: 'Menunggu bayar' },
  PAID: { tone: 'success', label: 'Dibayar' },
  EXPIRED: { tone: 'danger', label: 'Kedaluwarsa' },
  CANCELLED: { tone: 'fatal', label: 'Dibatalkan' },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { tone, label } = STATUS[status];
  return <Badge tone={tone}>{label}</Badge>;
}
