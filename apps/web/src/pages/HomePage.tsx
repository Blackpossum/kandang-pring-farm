import { useProducts } from '../api/products';
import { ButtonLink } from '../components/atoms/ButtonLink';
import { HeroBento } from '../components/organisms/HeroBento';
import { ProductGrid } from '../components/organisms/ProductGrid';
import { QueryState } from '../components/organisms/QueryState';
import { SectionHeader } from '../components/organisms/SectionHeader';
import { usePageTitle } from './use-page-title';

const FEATURED = 4;

export function HomePage() {
  usePageTitle();
  const products = useProducts();
  return (
    <QueryState
      isPending={products.isPending}
      error={products.error}
      onRetry={() => void products.refetch()}
    >
      <HeroBento products={products.data ?? []} />
      <section
        aria-labelledby="produk-hari-ini"
        className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 md:px-8"
      >
        <div className="flex items-end justify-between gap-3">
          <SectionHeader
            eyebrow="Produk kandang"
            title="Produk hari ini"
            id="produk-hari-ini"
          />
          <ButtonLink to="/produk" variant="ghost" size="sm">
            Semua produk <span aria-hidden="true">→</span>
          </ButtonLink>
        </div>
        <ProductGrid products={(products.data ?? []).slice(0, FEATURED)} />
      </section>
    </QueryState>
  );
}
