import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { ProductCategory } from '../src/generated/prisma/enums.js';
import { MidtransClient } from '../src/payments/midtrans.client.js';
import { expectedSignature } from '../src/payments/midtrans-notification.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { FAKE_SECRETS } from './e2e-env.js';
import { FakeMidtrans } from './fake-midtrans.js';

export type TestApp = {
  app: INestApplication<App>;
  prisma: PrismaService;
  midtrans: FakeMidtrans;
  http: () => ReturnType<typeof request>;
};

/** The real AppModule and global setup; only Midtrans is replaced. */
export async function createTestApp(): Promise<TestApp> {
  const midtrans = new FakeMidtrans();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MidtransClient)
    .useValue(midtrans)
    .compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>();
  configureApp(app);
  await app.init();
  return {
    app,
    midtrans,
    prisma: app.get(PrismaService),
    http: () => request(app.getHttpServer()),
  };
}

export async function resetDatabase(prisma: PrismaService): Promise<void> {
  await prisma.$executeRawUnsafe(
    'TRUNCATE "PaymentEvent", "Payment", "OrderItem", "Order", "RejectedWebhook", "Product" CASCADE',
  );
}

export function createProduct(
  prisma: PrismaService,
  { stock, priceIdr = 50_000 }: { stock: number; priceIdr?: number },
) {
  return prisma.product.create({
    data: {
      sku: `TEST-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      name: 'Ayam KUB uji',
      category: ProductCategory.CARCASS,
      unit: 'ekor',
      priceIdr,
      stock,
    },
  });
}

export function checkoutBody(productId: string, qty: number) {
  return {
    customerName: 'Bu Sri',
    phone: '081234567890',
    deliveryMethod: 'PICKUP',
    items: [{ productId, qty }],
  };
}

/** A notification signed the way Midtrans signs it, with the fake signature key. */
export function notification(
  orderCode: string,
  {
    transactionId,
    status,
    grossAmount,
    signature,
  }: {
    transactionId: string;
    status: string;
    grossAmount: number;
    signature?: string;
  },
) {
  const fields = {
    order_id: orderCode,
    status_code: '200',
    gross_amount: `${grossAmount}.00`,
  };
  return {
    ...fields,
    signature_key:
      signature ??
      expectedSignature(fields, FAKE_SECRETS.kp_midtrans_signature_key),
    transaction_id: transactionId,
    transaction_status: status,
    payment_type: 'qris',
    transaction_time: '2026-12-08 10:00:00',
  };
}

export async function stockOf(
  prisma: PrismaService,
  productId: string,
): Promise<number> {
  const product = await prisma.product.findUniqueOrThrow({
    where: { id: productId },
  });
  return product.stock;
}
