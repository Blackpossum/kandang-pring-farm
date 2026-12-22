import { useEffect } from 'react';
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
  // On a page load at "/#lokasi" the browser looks for the section before the
  // products are in, when it does not exist yet; so jump once they are.
  useEffect(() => {
    if (!isPending) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, [isPending]);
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
