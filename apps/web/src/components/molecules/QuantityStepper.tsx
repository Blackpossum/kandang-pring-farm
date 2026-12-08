import { IconButton } from '../atoms/IconButton';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

type QuantityStepperProps = {
  value: number;
  max: number;
  onChange: (qty: number) => void;
  /** Product name, so screen readers hear "Kurangi DOC ayam KUB". */
  label: string;
  size?: 'sm' | 'md';
};

/** The Stitch stepper: minus on white, plus on bamboo, quantity in between. */
export function QuantityStepper({
  value,
  max,
  onChange,
  label,
  size = 'md',
}: QuantityStepperProps) {
  function decrease() {
    onChange(value - 1);
  }
  function increase() {
    onChange(value + 1);
  }
  return (
    <Stack direction="row" gap="xs" align="center">
      <IconButton
        icon="minus"
        label={`Kurangi ${label}`}
        variant="secondary"
        size={size}
        onClick={decrease}
      />
      <Text
        as="span"
        size="sm"
        weight="bold"
        align="center"
        numeric
        aria-live="polite"
      >
        {value}
      </Text>
      <IconButton
        icon="plus"
        label={`Tambah ${label}`}
        size={size}
        onClick={increase}
        disabled={value >= max}
      />
    </Stack>
  );
}
