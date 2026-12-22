import { WebRoute } from '@kandang-pring/shared';
import { Card } from '../atoms/Card';
import { Container } from '../atoms/Container';
import { Divider } from '../atoms/Divider';
import { Heading } from '../atoms/Heading';
import { Illustration } from '../atoms/Illustration';
import { Link } from '../atoms/Link';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

/** Stitch "state 2, empty cart" on a white card (the drawer): boxed art, title, hint, one wide button. */
export function EmptyCart() {
  return (
    <Container width="reading" spacing="page">
      <Card padding="lg" gap="xl">
        <Stack gap="xl" align="center">
          <Illustration name="emptyCart" boxed />
          <Stack gap="xs" align="center">
            <Heading level={2} size="title">
              Keranjangmu masih kosong
            </Heading>
            <Text size="sm" tone="muted" align="center">
              Pilih ayam atau telur segar dari kandang untuk mulai memesan.
            </Text>
          </Stack>
          <Link
            look={{ appearance: 'button', fullWidth: true }}
            to={WebRoute.Catalog}
          >
            Lihat Produk
          </Link>
        </Stack>
        <Stack gap="lg">
          <Divider />
          <Text size="sm" tone="muted" align="center">
            Stok diperbarui setiap pagi jam 07.00
          </Text>
        </Stack>
      </Card>
    </Container>
  );
}
