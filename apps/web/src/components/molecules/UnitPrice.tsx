import { Price } from '../atoms/Price';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

type UnitPriceProps = {
  amount: number;
  unit: string;
  size?: 'sm' | 'md' | 'lg';
  layout?: 'inline' | 'stacked';
};

/** "Rp85.000 / ekor": a price always shown with its unit. */
export function UnitPrice({
  amount,
  unit,
  size = 'md',
  layout = 'stacked',
}: UnitPriceProps) {
  return (
    <Stack
      direction={layout === 'inline' ? 'row' : 'column'}
      gap={layout === 'inline' ? 'xs' : 'none'}
      align={layout === 'inline' ? 'baseline' : 'start'}
    >
      <Price amount={amount} size={size} />
      <Text as="span" size="sm" tone="muted" weight="semibold">
        / {unit}
      </Text>
    </Stack>
  );
}
