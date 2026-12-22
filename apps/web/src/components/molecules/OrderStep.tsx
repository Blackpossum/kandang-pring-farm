import { StepNumber } from '../atoms/StepNumber';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

/** One numbered step of "Cara pesan". Render inside an <ol>. */
export function OrderStep({ n, label }: { n: number; label: string }) {
  return (
    <Stack as="li" direction="row" gap="lg" align="center">
      <StepNumber n={n} />
      <Text size="step" weight="bold">
        {label}
      </Text>
    </Stack>
  );
}
