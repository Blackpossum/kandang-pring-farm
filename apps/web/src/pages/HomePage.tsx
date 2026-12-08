import { WebRoute } from '@kandang-pring/shared';
import { useProducts } from '../api/products';
import { Container } from '../components/atoms/Container';
import { Icon } from '../components/atoms/Icon';
import { Link } from '../components/atoms/Link';
import { Stack } from '../components/atoms/Stack';
import { SectionHeader } from '../components/molecules/SectionHeader';
import { HeroBento } from '../components/organisms/HeroBento';
import { ProductGrid } from '../components/organisms/ProductGrid';
import { QueryState } from '../components/organisms/QueryState';
import { usePageTitle } from './use-page-title';

const FEATURED_COUNT = 4;
const FEATURED_HEADING_ID = 'produk-hari-ini';

export function HomePage() {
  usePageTitle();
  const { data = [], isPending, error, refetch } = useProducts();
  function retry() {
    void refetch();
  }
  return (
    <QueryState isPending={isPending} error={error} onRetry={retry}>
      <HeroBento products={data} />
      <Container
        as="section"
        spacing="section"
        aria-labelledby={FEATURED_HEADING_ID}
      >
        <Stack gap="xl">
          <Stack direction="row" justify="between" align="end">
            <SectionHeader
              eyebrow="Produk kandang"
              title="Produk hari ini"
              id={FEATURED_HEADING_ID}
            />
            <Link
              look={{ appearance: 'button', variant: 'ghost', size: 'sm' }}
              to={WebRoute.Catalog}
            >
              Semua produk <Icon name="arrowRight" size="sm" />
            </Link>
          </Stack>
          <ProductGrid products={data.slice(0, FEATURED_COUNT)} />
        </Stack>
      </Container>
    </QueryState>
  );
}
