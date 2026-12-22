import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductNotFoundError } from './products.errors.js';
import { ProductsService } from './products.service.js';

const DOC = {
  id: 'p1',
  sku: 'KUB-DOC',
  name: 'DOC ayam KUB',
  category: 'DOC',
  unit: 'ekor',
  priceIdr: 9000,
  stock: 100,
};

describe('ProductsService', () => {
  const prisma = { product: { findMany: vi.fn(), findFirst: vi.fn() } };
  let service: ProductsService;

  beforeEach(async () => {
    vi.resetAllMocks();
    // Built through Nest DI on purpose: proves decorator metadata works in Vitest.
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(ProductsService);
  });

  it('lists only active products', async () => {
    prisma.product.findMany.mockResolvedValue([DOC]);

    await expect(service.findActive()).resolves.toEqual([DOC]);
    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { active: true } }),
    );
  });

  it('never selects internal fields', async () => {
    prisma.product.findMany.mockResolvedValue([]);

    await service.findActive();
    const { select } = prisma.product.findMany.mock.calls[0]![0];
    expect(Object.keys(select)).not.toContain('active');
    expect(Object.keys(select)).not.toContain('updatedAt');
  });

  it('returns an active product by id', async () => {
    prisma.product.findFirst.mockResolvedValue(DOC);

    await expect(service.findActiveById('p1')).resolves.toEqual(DOC);
    expect(prisma.product.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'p1', active: true } }),
    );
  });

  it('throws ProductNotFoundError for a missing or inactive product', async () => {
    prisma.product.findFirst.mockResolvedValue(null);

    await expect(service.findActiveById('nope')).rejects.toBeInstanceOf(
      ProductNotFoundError,
    );
  });
});
