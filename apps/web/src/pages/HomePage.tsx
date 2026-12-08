import { useProducts } from '../api/products';
import { BreedersAndLocation } from '../components/organisms/BreedersAndLocation';
import { ClosingBanner } from '../components/organisms/ClosingBanner';
import { FloatingCart } from '../components/organisms/FloatingCart';
import { HeroBento } from '../components/organisms/HeroBento';
import { HomeProducts } from '../components/organisms/HomeProducts';
import { HowToOrder } from '../components/organisms/HowToOrder';
import { QueryState } from '../components/organisms/QueryState';
import { usePageTitle } from './use-page-title';

/** The Stitch home page, top to bottom, as in "Anyaman Pagi, Beranda". */
export function HomePage() {
  usePageTitle();
  const { data = [], isPending, error, refetch } = useProducts();
  function retry() {
    void refetch();
  }
  return (
    <QueryState isPending={isPending} error={error} onRetry={retry}>
      <HeroBento products={data} />
      <HomeProducts products={data} />
      <HowToOrder />
      <BreedersAndLocation />
      <ClosingBanner />
      <FloatingCart />
    </QueryState>
  );
}
