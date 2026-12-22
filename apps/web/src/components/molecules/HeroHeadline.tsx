import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Icon } from '../atoms/Icon';
import { Link } from '../atoms/Link';
import { PhotoBackdrop } from '../atoms/PhotoBackdrop';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

type HeroHeadlineProps = {
  ctaTo: string;
  /** Section anchor for the second, text-only call to action. */
  breedersTo: string;
  /** Right half on phones, fading into the green (Stitch mobile hero). */
  photo: string;
};

/** The dark bamboo tile with the promise and the main call to action. */
export function HeroHeadline({ ctaTo, breedersTo, photo }: HeroHeadlineProps) {
  return (
    <Card tone="bamboo" radius="photo" padding="xl" layout="spread" gap="lg">
      <PhotoBackdrop src={photo} />
      <Stack gap="md" align="start">
        <Heading level={1} size="hero" tone="inverse">
          Ayam &amp; telur KUB,{' '}
          <Text as="span" size="inherit" tone="lime" weight="inherit">
            segar dari kandang
          </Text>
          .
        </Heading>
        <Text size="lead" tone="inverseSoft" weight="medium">
          Harga jelas, langsung dari peternak dengan kualitas terjamin, bisa
          diambil atau diantar.
        </Text>
      </Stack>
      <Stack direction="row" gap="lg" align="center" wrap>
        <Link look={{ appearance: 'button', variant: 'secondary' }} to={ctaTo}>
          Lihat Produk <Icon name="arrowRight" size="sm" />
        </Link>
        <Link look={{ appearance: 'onDark' }} href={breedersTo}>
          Untuk Peternak <Icon name="arrowRight" size="sm" />
        </Link>
      </Stack>
    </Card>
  );
}
