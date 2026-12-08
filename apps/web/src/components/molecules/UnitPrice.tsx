import { Price } from '../atoms/Price';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

const LAYOUT = {
  inline: { direction: 'row', gap: 'xs', align: 'baseline' },
  stacked: { direction: 'column', gap: 'none', align: 'start' },
  /** Stacked in the phone grid, one line from md up (Stitch product card). */
  responsive: { direction: 'responsive', gap: 'xs', align: 'baseline' },
} as const;

type UnitPriceProps = {
  amount: number;
  unit: string;
  size?: 'sm' | 'md' | 'lg' | 'display';
  layout?: keyof typeof LAYOUT;
};

/** "Rp85.000 / ekor": a price always shown with its unit. */
export function UnitPrice({
  amount,
  unit,
  size = 'md',
  layout = 'stacked',
}: UnitPriceProps) {
  const { direction, gap, align } = LAYOUT[layout];
  return (
    <Stack direction={direction} gap={gap} align={align}>
      <Price amount={amount} size={size} />
      <Text as="span" size="sm" tone="muted" weight="semibold">
        / {unit}
      </Text>
    </Stack>
  );
}
