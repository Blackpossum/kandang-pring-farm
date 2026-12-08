import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Icon } from '../atoms/Icon';
import { Link } from '../atoms/Link';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';
import { Badge } from '../atoms/Badge';

/** The dark bamboo tile with the promise and the main call to action. */
export function HeroHeadline({ ctaTo }: { ctaTo: string }) {
  return (
    <Card tone="bamboo" radius="photo" padding="xl" layout="spread" gap="xl">
      <Stack gap="md" align="start">
        <Badge tone="onDark">Langsung dari kandang di Boyolali</Badge>
        <Heading level={1} size="hero" tone="inverse">
          Ayam &amp; telur KUB,{' '}
          <Text as="span" size="inherit" tone="lime" weight="inherit">
            segar dari kandang
          </Text>
          .
        </Heading>
        <Text size="lead" tone="inverseSoft" weight="medium">
          Harga jelas, stok jujur, bisa diambil atau diantar.
        </Text>
      </Stack>
      <Stack align="start">
        <Link look={{ appearance: 'button', variant: 'secondary' }} to={ctaTo}>
          Lihat Produk <Icon name="arrowRight" size="sm" />
        </Link>
      </Stack>
    </Card>
  );
}
