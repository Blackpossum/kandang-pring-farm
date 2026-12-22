import type { ReactNode } from 'react';
import { List } from '../atoms/List';
import { Price } from '../atoms/Price';
import { Text } from '../atoms/Text';

export type LineItem = { key: string; label: string; amount: number };

type LineItemListProps = {
  items: LineItem[];
  totalLabel: string;
  totalAmount: number;
  label: string;
};

/** Item lines and a total row: the cart summary and the order receipt. */
export function LineItemList({
  items,
  totalLabel,
  totalAmount,
  label,
}: LineItemListProps) {
  return (
    <List aria-label={label}>
      {items.map(({ key, label: itemLabel, amount }) => (
        <List.Item key={key}>
          <Text as="span" size="sm" tone="muted">
            {itemLabel}
          </Text>
          <Price amount={amount} size="sm" />
        </List.Item>
      ))}
      <List.Item divided>
        <TotalLabel>{totalLabel}</TotalLabel>
        <Price amount={totalAmount} size="lg" />
      </List.Item>
    </List>
  );
}

function TotalLabel({ children }: { children: ReactNode }) {
  return (
    <Text as="span" weight="bold">
      {children}
    </Text>
  );
}
