import type { OrderDto, OrderItemDto } from '@kandang-pring/shared';
import { OrderStatus } from '@kandang-pring/shared';
import { ORDER_STATUS_CONTENT } from '../../content/order-status';
import { formatDateTime } from '../../lib/format';
import { Card } from '../atoms/Card';
import { DescriptionList } from '../atoms/DescriptionList';
import { Divider } from '../atoms/Divider';
import { Heading } from '../atoms/Heading';
import { Illustration } from '../atoms/Illustration';
import { Link } from '../atoms/Link';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';
import { DeliveryMethodText } from '../molecules/DeliveryMethodText';
import { type LineItem, LineItemList } from '../molecules/LineItemList';
import { StatusBadge } from '../molecules/StatusBadge';

function toLineItem(item: OrderItemDto): LineItem {
  return {
    key: item.productName,
    label: `${item.productName} × ${item.qty} ${item.unit}`,
    amount: item.unitPriceIdr * item.qty,
  };
}

export function OrderStatusCard({ order }: { order: OrderDto }) {
  const content = ORDER_STATUS_CONTENT[order.status];
  return (
    <Card as="article" radius="photo" padding="lg" gap="xl">
      <Stack direction="responsive" gap="lg" align="responsiveCenter">
        <Illustration name={content.art} size="sm" framed />
        <Stack gap="sm" align="start" aria-live="polite">
          <StatusBadge status={order.status} />
          <Heading level={1} size="section">
            {content.title}
          </Heading>
          <Text tone="muted">{content.body}</Text>
        </Stack>
      </Stack>

      <DescriptionList>
        <DescriptionList.Item term="Kode pesanan">
          {order.code}
        </DescriptionList.Item>
        <DescriptionList.Item term="Atas nama">
          {order.customerName}
        </DescriptionList.Item>
        <DescriptionList.Item term="Pengambilan">
          <DeliveryMethodText method={order.deliveryMethod} />
        </DescriptionList.Item>
        {order.status === OrderStatus.PendingPayment ? (
          <DescriptionList.Item term="Bayar sebelum">
            {formatDateTime(order.expiresAt)}
          </DescriptionList.Item>
        ) : null}
        {order.paidAt ? (
          <DescriptionList.Item term="Dibayar">
            {formatDateTime(order.paidAt)}
          </DescriptionList.Item>
        ) : null}
      </DescriptionList>

      <Divider />
      <LineItemList
        label="Isi pesanan"
        items={order.items.map(toLineItem)}
        totalLabel="Total"
        totalAmount={order.totalIdr}
      />

      {order.paymentUrl ? (
        <Link
          look={{ appearance: 'button', variant: 'accent', fullWidth: true }}
          href={order.paymentUrl}
        >
          Lanjutkan pembayaran
        </Link>
      ) : null}
    </Card>
  );
}
