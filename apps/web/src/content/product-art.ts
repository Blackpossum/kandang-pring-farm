import { ProductCategory } from '@kandang-pring/shared';
import type { IllustrationName } from '../components/atoms/Illustration';

/** Which Stitch spot illustration stands for each category. */
export const PRODUCT_ART: Record<ProductCategory, IllustrationName> = {
  [ProductCategory.Carcass]: 'businessPartner',
  [ProductCategory.Egg]: 'freshHarvest',
  [ProductCategory.BreederSet]: 'emptyCart',
  [ProductCategory.Doc]: 'docChicks',
};
