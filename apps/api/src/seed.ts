// Seeds the Kandang Pring catalog. Lives in src so it is compiled into the
// image: on the host it runs as `node dist/seed.js` inside the API container,
// which already has the database secret and network (no tsx, no extra image).
// Prices are placeholders until Erwin sets the real ones. Safe to run again:
// it upserts by sku, refreshing name, unit and price, but never resets stock
// or the active flag of an existing product.
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, ProductCategory } from './generated/prisma/client.js';
import { readSecret } from './config/secret-files.js';

type SeedProduct = {
  sku: string;
  name: string;
  category: ProductCategory;
  unit: string;
  priceIdr: number;
  stock: number;
};

// Known limitation: the two egg SKUs keep separate stock (no shared egg pool).
const PRODUCTS: SeedProduct[] = [
  {
    sku: 'KUB-KARKAS',
    name: 'Ayam KUB karkas',
    category: ProductCategory.CARCASS,
    unit: 'ekor',
    priceIdr: 85_000,
    stock: 20,
  },
  {
    sku: 'KUB-TELUR-BUTIR',
    name: 'Telur ayam KUB',
    category: ProductCategory.EGG,
    unit: 'butir',
    priceIdr: 2_500,
    stock: 300,
  },
  {
    sku: 'KUB-TELUR-TRAY30',
    name: 'Telur ayam KUB (tray isi 30)',
    category: ProductCategory.EGG,
    unit: 'tray (30 butir)',
    priceIdr: 70_000,
    stock: 10,
  },
  {
    sku: 'KUB-INDUKAN-SET',
    name: 'Indukan set ayam KUB',
    category: ProductCategory.BREEDER_SET,
    unit: 'set (5 betina + 1 jantan)',
    priceIdr: 900_000,
    stock: 5,
  },
  {
    sku: 'KUB-INDUKAN-BETINA',
    name: 'Indukan betina ayam KUB',
    category: ProductCategory.BREEDER_SET,
    unit: 'ekor',
    priceIdr: 150_000,
    stock: 15,
  },
  {
    sku: 'KUB-PEJANTAN',
    name: 'Pejantan ayam KUB',
    category: ProductCategory.BREEDER_SET,
    unit: 'ekor',
    priceIdr: 175_000,
    stock: 5,
  },
  {
    sku: 'KUB-DOC',
    name: 'DOC ayam KUB',
    category: ProductCategory.DOC,
    unit: 'ekor',
    priceIdr: 9_000,
    stock: 100,
  },
];

async function seed(prisma: PrismaClient): Promise<void> {
  for (const { stock, ...product } of PRODUCTS) {
    await prisma.product.upsert({
      where: { sku: product.sku },
      update: product,
      create: { ...product, stock },
    });
  }
  console.log(`Seeded ${PRODUCTS.length} products.`);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: readSecret('databaseUrl') }),
});

try {
  await seed(prisma);
} finally {
  await prisma.$disconnect();
}
