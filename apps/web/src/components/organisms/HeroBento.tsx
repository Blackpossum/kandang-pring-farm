import {
  ProductCategory,
  type ProductDto,
  stockLevel,
  StockLevel,
  WebRoute,
} from '@kandang-pring/shared';
import heroPhoto from '../../assets/photos/hero-kandang-bambu.webp';
import { HomeSection, sectionHref } from '../../content/home-sections';
import { Card } from '../atoms/Card';
import { Container } from '../atoms/Container';
import { Dot } from '../atoms/Dot';
import { Grid, GridItem } from '../atoms/Grid';
import { Icon } from '../atoms/Icon';
import { IconDisc } from '../atoms/IconDisc';
import { Link } from '../atoms/Link';
import { Photo } from '../atoms/Photo';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';
import { HeroHeadline } from '../molecules/HeroHeadline';
import { InfoTile } from '../molecules/InfoTile';
import { MiniTile } from '../molecules/MiniTile';
import { PriceTile } from '../molecules/PriceTile';
import { StockBadge } from '../molecules/StockBadge';
import { StockTodayTile } from '../molecules/StockTodayTile';
import { formatRupiah } from '../../lib/format';

const STOCK_TILE_ROWS = 3;
const HERO_PHOTO_ALT = 'Ayam kampung KUB di kandang bambu Boyolali';
const DELIVERY = {
  title: 'Antar Boyolali & Solo',
  description: 'atau ambil langsung di kandang',
};
const PAYMENT = {
  title: 'QRIS · Transfer · E-wallet',
  description: 'Dibayar aman lewat Midtrans',
};

/** "5 dari 7 produk tersedia": the stock line of the phone tile. */
function stockSummary(products: ProductDto[]): string {
  const available = products.filter(
    (product) => stockLevel(product.stock) !== StockLevel.Empty,
  ).length;
  return `${available} dari ${products.length} produk tersedia`;
}

/**
 * The Stitch hero. From xl (1280px) up: the 12-column bento (headline, photo, price,
 * stock, delivery, payment). Below xl: the headline with the photo fading in
 * behind it, then a sideways row of four small tiles, as in Stitch mobile.
 * Price and stock always come from the API.
 */
export function HeroBento({ products }: { products: ProductDto[] }) {
  const featured =
    products.find((product) => product.category === ProductCategory.Carcass) ??
    products[0];
  return (
    <Container as="section" spacing="hero" aria-label="Sorotan">
      <Stack gap="md">
        <Grid layout="bento">
          <GridItem from="xl" colSpan={6} rowSpan={2}>
            <HeroHeadline
              ctaTo={WebRoute.Catalog}
              breedersTo={sectionHref(HomeSection.Breeders)}
              photo={heroPhoto}
            />
          </GridItem>
          <GridItem from="xl" colSpan={3} rowSpan={2} desktopOnly>
            <Card radius="photo" padding="none">
              <Photo src={heroPhoto} alt={HERO_PHOTO_ALT} priority />
            </Card>
          </GridItem>
          {featured ? (
            <GridItem from="xl" colSpan={3} desktopOnly>
              <PriceTile product={featured} to={WebRoute.Catalog} />
            </GridItem>
          ) : null}
          <GridItem from="xl" colSpan={3} desktopOnly>
            <StockTodayTile products={products.slice(0, STOCK_TILE_ROWS)} />
          </GridItem>
          <GridItem from="xl" colSpan={6} desktopOnly>
            <InfoTile
              icons={['scooter']}
              {...DELIVERY}
              action={
                <Link
                  look={{ appearance: 'action' }}
                  href={sectionHref(HomeSection.Location)}
                >
                  Cek area <Icon name="arrowRight" size="sm" />
                </Link>
              }
            />
          </GridItem>
          <GridItem from="xl" colSpan={6} desktopOnly>
            <InfoTile icons={['qris', 'bank', 'wallet']} {...PAYMENT} />
          </GridItem>
        </Grid>

        <Stack
          direction="row"
          gap="sm"
          scroll="x"
          visible="belowXl"
          aria-label="Info singkat"
        >
          {featured ? (
            <MiniTile>
              <StockBadge stock={featured.stock} />
              <Stack gap="none">
                <Text size="sm" tone="muted" weight="semibold">
                  {featured.name}
                </Text>
                <Text size="sm" weight="bold" numeric>
                  {formatRupiah(featured.priceIdr)}/{featured.unit}
                </Text>
              </Stack>
            </MiniTile>
          ) : null}
          <MiniTile>
            <Stack direction="row" gap="sm" align="center">
              <Dot pulsing />
              <Text size="sm" weight="bold">
                Stok hari ini
              </Text>
            </Stack>
            <Text size="sm" tone="muted">
              {stockSummary(products)}
            </Text>
          </MiniTile>
          <MiniTile>
            <IconDisc name="scooter" size="sm" />
            <Text size="sm" weight="bold">
              {DELIVERY.title}
            </Text>
          </MiniTile>
          <MiniTile>
            <IconDisc name="qris" size="sm" />
            <Text size="sm" weight="bold">
              {PAYMENT.title}
            </Text>
          </MiniTile>
        </Stack>
      </Stack>
    </Container>
  );
}
