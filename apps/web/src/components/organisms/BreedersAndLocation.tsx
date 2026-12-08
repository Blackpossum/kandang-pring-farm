import { WebRoute } from '@kandang-pring/shared';
import breedersPhoto from '../../assets/photos/doc-kub-divaksin-2.webp';
import { HomeSection } from '../../content/home-sections';
import { Card } from '../atoms/Card';
import { Container } from '../atoms/Container';
import { Dot } from '../atoms/Dot';
import { Eyebrow } from '../atoms/Eyebrow';
import { Grid, GridItem } from '../atoms/Grid';
import { Heading } from '../atoms/Heading';
import { Link } from '../atoms/Link';
import { List } from '../atoms/List';
import { Photo } from '../atoms/Photo';
import { Pill } from '../atoms/Pill';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

const BREEDER_POINTS = [
  'Anak ayam sehat & aktif',
  'Sudah divaksin',
  'Dikemas kotak berventilasi',
] as const;
const MAPS_URL = 'https://maps.google.com/?q=Boyolali,Jawa+Tengah';

/** The dark "Untuk Peternak" card (7 columns) beside the location card (5). */
export function BreedersAndLocation() {
  return (
    <Container as="section" spacing="section" aria-label="Peternak dan lokasi">
      <Grid layout="feature">
        <GridItem colSpan={7}>
          <Card as="article" tone="ink" padding="lg" id={HomeSection.Breeders}>
            <Grid layout="split">
              <Stack gap="lg" align="start">
                <Pill>Untuk Peternak</Pill>
                <Heading level={2} size="subsection" tone="inverse">
                  DOC &amp; indukan siap ternak
                </Heading>
                <Text tone="inverseSoft">
                  DOC sudah divaksin dan indukan usia produktif langsung dari
                  kandang kami.
                </Text>
                <List>
                  {BREEDER_POINTS.map((point) => (
                    <List.Item key={point} layout="bullet">
                      <Dot tone="lime" />
                      <Text as="span" size="sm" tone="inverse" weight="medium">
                        {point}
                      </Text>
                    </List.Item>
                  ))}
                </List>
                <Link
                  look={{ appearance: 'button', variant: 'secondary' }}
                  to={WebRoute.Catalog}
                >
                  Lihat DOC &amp; Indukan
                </Link>
              </Stack>
              <Card radius="photo" padding="none" elevated={false}>
                <Photo
                  src={breedersPhoto}
                  alt="Anak ayam KUB umur sehari di kandang"
                  ratio="feature"
                />
              </Card>
            </Grid>
          </Card>
        </GridItem>
        <GridItem colSpan={5}>
          <Card
            as="article"
            padding="lg"
            layout="spread"
            gap="xl"
            id={HomeSection.Location}
          >
            <Stack gap="xs">
              <Eyebrow>Lokasi kandang</Eyebrow>
              <Heading level={2} size="subsection">
                Boyolali, Jawa Tengah
              </Heading>
              <Text tone="muted">
                Kunjungan &amp; pengambilan dengan janji dulu
              </Text>
            </Stack>
            <Stack direction="row">
              <Link
                look={{ appearance: 'button', variant: 'outline' }}
                href={MAPS_URL}
                external
              >
                Buka di Google Maps
              </Link>
            </Stack>
          </Card>
        </GridItem>
      </Grid>
    </Container>
  );
}
