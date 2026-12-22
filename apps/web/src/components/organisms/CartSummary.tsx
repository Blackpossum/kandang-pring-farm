import type { ReactNode } from 'react';
import { type CartRow, lineTotal } from '../../cart/cart-selectors';
import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Text } from '../atoms/Text';
import { type LineItem, LineItemList } from '../molecules/LineItemList';

type CartSummaryProps = {
  rows: CartRow[];
  subtotalIdr: number;
  children?: ReactNode;
};

function toLineItem(row: CartRow): LineItem {
  return {
    key: row.product.id,
    label: `${row.product.name} × ${row.qty}`,
    amount: lineTotal(row),
  };
}

/** Order lines and the estimated subtotal; the server sets the final total. */
export function CartSummary({ rows, subtotalIdr, children }: CartSummaryProps) {
  return (
    <Card as="aside" aria-label="Ringkasan pesanan" gap="lg">
      <Heading level={2} size="title">
        Ringkasan pesanan
      </Heading>
      <LineItemList
        label="Isi pesanan"
        items={rows.map(toLineItem)}
        totalLabel="Perkiraan subtotal"
        totalAmount={subtotalIdr}
      />
      <Text size="sm" tone="muted">
        Total akhir dihitung ulang oleh server dengan harga dan stok terbaru
        saat checkout.
      </Text>
      {children}
    </Card>
  );
}
