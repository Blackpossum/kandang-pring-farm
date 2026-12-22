import type { ValueOf } from './enum.js';

export const ProductCategory = {
  Carcass: 'CARCASS',
  Egg: 'EGG',
  BreederSet: 'BREEDER_SET',
  Doc: 'DOC',
} as const;
export type ProductCategory = ValueOf<typeof ProductCategory>;

export const OrderStatus = {
  PendingPayment: 'PENDING_PAYMENT',
  Paid: 'PAID',
  Expired: 'EXPIRED',
  Cancelled: 'CANCELLED',
} as const;
export type OrderStatus = ValueOf<typeof OrderStatus>;

export const DeliveryMethod = {
  Pickup: 'PICKUP',
  Delivery: 'DELIVERY',
} as const;
export type DeliveryMethod = ValueOf<typeof DeliveryMethod>;

export type CategoryInfo = {
  id: ProductCategory;
  label: string;
  blurb: string;
};

/** Catalog order and Indonesian copy for each category. */
export const PRODUCT_CATEGORIES: readonly CategoryInfo[] = [
  {
    id: ProductCategory.Carcass,
    label: 'Karkas',
    blurb: 'Ayam KUB potong bersih, siap olah',
  },
  {
    id: ProductCategory.Egg,
    label: 'Telur',
    blurb: 'Telur ayam KUB, dipanen tiap pagi',
  },
  {
    id: ProductCategory.BreederSet,
    label: 'Indukan',
    blurb: 'Indukan dan pejantan untuk peternak',
  },
  { id: ProductCategory.Doc, label: 'DOC', blurb: 'Anak ayam KUB umur sehari' },
];

export function categoryLabel(id: ProductCategory): string {
  return PRODUCT_CATEGORIES.find((category) => category.id === id)?.label ?? id;
}

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  [DeliveryMethod.Pickup]: 'Ambil di kandang',
  [DeliveryMethod.Delivery]: 'Diantar',
};
