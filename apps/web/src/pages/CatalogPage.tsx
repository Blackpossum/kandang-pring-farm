import type { ProductCategory } from '@kandang-pring/shared';
import { useState } from 'react';
import { useProducts } from '../api/products';
import { Illustration } from '../components/atoms/Illustration';
import { ProductGrid } from '../components/organisms/ProductGrid';
import { QueryState } from '../components/organisms/QueryState';
import { SectionHeader } from '../components/organisms/SectionHeader';
import { CATEGORIES } from '../lib/catalog';
import { usePageTitle } from './use-page-title';

type Filter = ProductCategory | 'ALL';

const chip = (active: boolean) =>
  `min-h-11 shrink-0 rounded-pill px-4 text-sm font-bold ${active ? 'bg-lime text-ink' : 'bg-surface text-ink shadow-card hover:bg-bamboo-soft'}`;

export function CatalogPage() {
  usePageTitle('Produk');
  const products = useProducts();
  const [filter, setFilter] = useState<Filter>('ALL');
  const visible = CATEGORIES.filter(
    (category) => filter === 'ALL' || category.id === filter,
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
      <SectionHeader eyebrow="Katalog" title="Produk Kandang Pring" />
      <div
        role="group"
        aria-label="Saring kategori"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
      >
        <button
          type="button"
          aria-pressed={filter === 'ALL'}
          className={chip(filter === 'ALL')}
          onClick={() => setFilter('ALL')}
        >
          Semua
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={filter === category.id}
            className={chip(filter === category.id)}
            onClick={() => setFilter(category.id)}
          >
            {category.label}
          </button>
        ))}
      </div>
      <QueryState
        isPending={products.isPending}
        error={products.error}
        onRetry={() => void products.refetch()}
      >
        {products.data?.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Illustration name="outOfStock" className="w-40" />
            <p className="font-semibold">
              Belum ada produk yang dijual hari ini.
            </p>
          </div>
        ) : (
          visible.map((category) => {
            const items = (products.data ?? []).filter(
              (product) => product.category === category.id,
            );
            if (items.length === 0) return null;
            return (
              <section
                key={category.id}
                aria-labelledby={`kategori-${category.id}`}
                className="flex flex-col gap-3"
              >
                <div>
                  <h2
                    id={`kategori-${category.id}`}
                    className="font-display text-xl font-bold text-ink"
                  >
                    {category.label}
                  </h2>
                  <p className="text-sm text-muted">{category.blurb}</p>
                </div>
                <ProductGrid products={items} />
              </section>
            );
          })
        )}
      </QueryState>
    </div>
  );
}
