import type { ProductCategory } from '@kandang-pring/shared';

/** Catalog order and Indonesian labels for the categories. */
export const CATEGORIES: {
  id: ProductCategory;
  label: string;
  blurb: string;
}[] = [
  {
    id: 'CARCASS',
    label: 'Karkas',
    blurb: 'Ayam KUB potong bersih, siap olah',
  },
  { id: 'EGG', label: 'Telur', blurb: 'Telur ayam KUB, dipanen tiap pagi' },
  {
    id: 'BREEDER_SET',
    label: 'Indukan',
    blurb: 'Indukan dan pejantan untuk peternak',
  },
  { id: 'DOC', label: 'DOC', blurb: 'Anak ayam KUB umur sehari' },
];

export function categoryLabel(id: ProductCategory): string {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id;
}

/** At or below this many units a product shows "Terbatas". */
export const LOW_STOCK = 5;

export type StockLevel = 'available' | 'limited' | 'empty';

export function stockLevel(stock: number): StockLevel {
  if (stock <= 0) return 'empty';
  return stock <= LOW_STOCK ? 'limited' : 'available';
}
