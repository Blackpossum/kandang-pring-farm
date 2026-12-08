import {
  ProductCategory,
  type ProductDto,
  WebRoute,
} from '@kandang-pring/shared';
import { Card } from '../atoms/Card';
import { Container } from '../atoms/Container';
import { Grid, GridItem } from '../atoms/Grid';
import { Illustration } from '../atoms/Illustration';
import { HeroHeadline } from '../molecules/HeroHeadline';
import { InfoTile } from '../molecules/InfoTile';
import { PriceTile } from '../molecules/PriceTile';
import { StockTodayTile } from '../molecules/StockTodayTile';

const STOCK_TILE_ROWS = 3;

/**
 * The Stitch bento hero. Phones stack the tiles; from md up they sit on the
 * 12-column grid. Price and stock tiles show live API data.
 */
export function HeroBento({ products }: { products: ProductDto[] }) {
  const featured =
    products.find((product) => product.category === ProductCategory.Carcass) ??
    products[0];
  return (
    <Container as="section" spacing="hero">
      <Grid layout="bento">
        <GridItem colSpan={6} rowSpan={2}>
          <HeroHeadline ctaTo={WebRoute.Catalog} />
        </GridItem>
        <GridItem colSpan={3} rowSpan={2} desktopOnly>
          <Card tone="cream" radius="photo" layout="center" padding="none">
            <Illustration
              name="pickup"
              size="fill"
              alt="Kandang bambu dengan ayam KUB"
            />
          </Card>
        </GridItem>
        {featured ? (
          <GridItem colSpan={3}>
            <PriceTile product={featured} to={WebRoute.Catalog} />
          </GridItem>
        ) : null}
        <GridItem colSpan={3}>
          <StockTodayTile products={products.slice(0, STOCK_TILE_ROWS)} />
        </GridItem>
        <GridItem colSpan={6}>
          <InfoTile
            illustration="delivery"
            title="Antar Boyolali & Solo"
            description="atau ambil langsung di kandang"
          />
        </GridItem>
        <GridItem colSpan={6}>
          <InfoTile
            illustration="orderReceived"
            title="QRIS · Transfer · E-wallet"
            description="Dibayar aman lewat Midtrans"
          />
        </GridItem>
      </Grid>
    </Container>
  );
}
