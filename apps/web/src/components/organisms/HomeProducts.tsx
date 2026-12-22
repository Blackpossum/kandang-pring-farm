import type { ProductDto } from '@kandang-pring/shared';
import { useState } from 'react';
import { HomeSection } from '../../content/home-sections';
import { formatDate } from '../../lib/format';
import { Container } from '../atoms/Container';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';
import { HarvestNote } from '../molecules/HarvestNote';
import { SectionHeader } from '../molecules/SectionHeader';
import {
  ALL_CATEGORIES,
  CategoryFilter,
  type CategoryFilterValue,
} from './CategoryFilter';
import { ProductGrid } from './ProductGrid';

const HEADING_ID = 'produk-hari-ini';

function inCategory(
  products: ProductDto[],
  filter: CategoryFilterValue,
): ProductDto[] {
  return filter === ALL_CATEGORIES
    ? products
    : products.filter((product) => product.category === filter);
}

/**
 * "Produk hari ini" on the home page: category chips, every product of the
 * day and the harvest note. The date line is today's date, because prices
 * come live from the API.
 */
export function HomeProducts({ products }: { products: ProductDto[] }) {
  const [filter, setFilter] = useState<CategoryFilterValue>(ALL_CATEGORIES);
  return (
    <Container
      as="section"
      spacing="section"
      id={HomeSection.Products}
      aria-labelledby={HEADING_ID}
    >
      <Stack gap="xl">
        <CategoryFilter value={filter} onChange={setFilter} />
        <Stack direction="row" justify="between" align="end" gap="lg" wrap>
          <SectionHeader
            eyebrow="Produk kandang"
            title="Produk hari ini"
            id={HEADING_ID}
          />
          <Text size="sm" tone="muted" weight="medium">
            Harga{' '}
            <Text
              as="span"
              size="inherit"
              tone="inherit"
              weight="inherit"
              wideOnly
            >
              per{' '}
            </Text>
            {formatDate(new Date())}
          </Text>
        </Stack>
        <ProductGrid products={inCategory(products, filter)} />
        <HarvestNote />
      </Stack>
    </Container>
  );
}
