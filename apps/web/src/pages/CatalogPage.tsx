import { PRODUCT_CATEGORIES, type ProductDto } from '@kandang-pring/shared';
import { useState } from 'react';
import { useProducts } from '../api/products';
import { Container } from '../components/atoms/Container';
import { Heading } from '../components/atoms/Heading';
import { Stack } from '../components/atoms/Stack';
import { Text } from '../components/atoms/Text';
import { EmptyState } from '../components/molecules/EmptyState';
import { SectionHeader } from '../components/molecules/SectionHeader';
import {
  ALL_CATEGORIES,
  CategoryFilter,
  type CategoryFilterValue,
} from '../components/organisms/CategoryFilter';
import { FloatingCart } from '../components/organisms/FloatingCart';
import { ProductGrid } from '../components/organisms/ProductGrid';
import { QueryState } from '../components/organisms/QueryState';
import { usePageTitle } from './use-page-title';

type CategorySection = {
  id: string;
  label: string;
  blurb: string;
  products: ProductDto[];
};

/** Categories in catalog order, each with its products; empty ones dropped. */
function groupByCategory(
  products: ProductDto[],
  filter: CategoryFilterValue,
): CategorySection[] {
  return PRODUCT_CATEGORIES.filter(
    ({ id }) => filter === ALL_CATEGORIES || id === filter,
  )
    .map((category) => ({
      ...category,
      products: products.filter((product) => product.category === category.id),
    }))
    .filter((section) => section.products.length > 0);
}

export function CatalogPage() {
  usePageTitle('Produk');
  const { data = [], isPending, error, refetch } = useProducts();
  const [filter, setFilter] = useState<CategoryFilterValue>(ALL_CATEGORIES);
  const sections = groupByCategory(data, filter);
  function retry() {
    void refetch();
  }

  return (
    <Container spacing="page">
      <Stack gap="xl">
        <SectionHeader
          eyebrow="Katalog"
          title="Produk Kandang Pring"
          level={1}
        />
        <CategoryFilter value={filter} onChange={setFilter} />
        <QueryState isPending={isPending} error={error} onRetry={retry}>
          {sections.length === 0 ? (
            <EmptyState
              illustration="outOfStock"
              message="Belum ada produk yang dijual hari ini."
            />
          ) : null}
          {sections.map(({ id, label, blurb, products }) => (
            <Stack
              as="section"
              key={id}
              gap="md"
              aria-labelledby={`kategori-${id}`}
            >
              <Stack gap="none">
                <Heading level={2} size="title" id={`kategori-${id}`}>
                  {label}
                </Heading>
                <Text size="sm" tone="muted">
                  {blurb}
                </Text>
              </Stack>
              <ProductGrid products={products} />
            </Stack>
          ))}
        </QueryState>
      </Stack>
      <FloatingCart />
    </Container>
  );
}
