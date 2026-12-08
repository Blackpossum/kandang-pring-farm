import { Card } from '../atoms/Card';
import { Illustration } from '../atoms/Illustration';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

/** The white note with the bamboo edge under the product grid. */
export function HarvestNote() {
  return (
    <Card as="aside" tone="note" padding="lg">
      <Stack direction="row" gap="lg" align="center">
        <Illustration name="freshHarvest" size="thumb" framed />
        <Text size="statement" weight="bold">
          Dipanen pagi hari. Bobot hidup dan bobot potong berbeda; setiap
          pesanan kami cek dulu sesuai stok kandang.
        </Text>
      </Stack>
    </Card>
  );
}
