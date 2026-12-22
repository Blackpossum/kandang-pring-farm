import type { ProductDto } from '@kandang-pring/shared';
import { describe, expect, it } from 'vitest';
import { productMedia } from './product-media';

const breeder = (sku: string): ProductDto => ({
  id: sku,
  sku,
  name: sku,
  category: 'BREEDER_SET',
  unit: 'ekor',
  priceIdr: 150000,
  stock: 5,
});

describe('productMedia', () => {
  it("does not give a new product another product's description", () => {
    const set = productMedia(breeder('KUB-INDUKAN-SET'));
    const added = productMedia(breeder('KUB-INDUKAN-BARU'));

    expect(set.blurb).toBe('5 betina + 1 jantan');
    expect(added.blurb).toBe('Indukan dan pejantan untuk peternak');
    expect(added.photo).toBe(set.photo);
  });
});
