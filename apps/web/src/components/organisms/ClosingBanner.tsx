import { sectionHref, HomeSection } from '../../content/home-sections';
import { Card } from '../atoms/Card';
import { Container } from '../atoms/Container';
import { Heading } from '../atoms/Heading';
import { Link } from '../atoms/Link';
import { Stack } from '../atoms/Stack';

/** The last bamboo banner of the home page, back up to the products. */
export function ClosingBanner() {
  return (
    <Container as="section" spacing="section" aria-label="Ajakan belanja">
      <Card tone="bamboo" padding="xl">
        <Stack
          direction="responsive"
          justify="between"
          align="responsiveCenter"
          gap="lg"
        >
          <Heading level={2} size="section" tone="inverse">
            Siap pesan untuk minggu ini?
          </Heading>
          <Link
            look={{ appearance: 'button', variant: 'secondary' }}
            href={sectionHref(HomeSection.Products)}
          >
            Belanja Sekarang
          </Link>
        </Stack>
      </Card>
    </Container>
  );
}
