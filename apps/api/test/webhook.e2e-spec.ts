import { OrderStatus } from '../src/generated/prisma/enums.js';
import {
  checkoutBody,
  createProduct,
  createTestApp,
  notification,
  resetDatabase,
  stockOf,
  type TestApp,
} from './test-app.js';

const WEBHOOK = '/payments/midtrans/notification';
const PRICE = 50_000;
const QTY = 2;
const TOTAL = PRICE * QTY;

describe('Midtrans webhook', () => {
  let t: TestApp;
  let productId: string;
  let code: string;

  /** Sends a notification and makes the fake status API agree with it. */
  function send(status: string, transactionId = 'tx-1') {
    t.midtrans.report(code, { transactionId, status, grossAmount: TOTAL });
    return t
      .http()
      .post(WEBHOOK)
      .send(notification(code, { transactionId, status, grossAmount: TOTAL }));
  }

  const order = () => t.prisma.order.findUniqueOrThrow({ where: { code } });
  const eventCount = () => t.prisma.paymentEvent.count();

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(async () => {
    await resetDatabase(t.prisma);
    const product = await createProduct(t.prisma, {
      stock: 10,
      priceIdr: PRICE,
    });
    productId = product.id;
    const res = await t
      .http()
      .post('/orders')
      .send(checkoutBody(productId, QTY))
      .expect(201);
    code = res.body.code;
  });

  afterAll(async () => {
    await t.app.close();
  });

  it('rejects a bad signature with 403 and changes nothing', async () => {
    const forged = notification(code, {
      transactionId: 'tx-1',
      status: 'settlement',
      grossAmount: TOTAL,
      signature: 'f'.repeat(128),
    });

    const res = await t.http().post(WEBHOOK).send(forged).expect(403);

    expect(res.body.code).toBe('INVALID_SIGNATURE');
    expect((await order()).status).toBe(OrderStatus.PENDING_PAYMENT);
    expect(await eventCount()).toBe(0);
    const rejected = await t.prisma.rejectedWebhook.findMany();
    expect(rejected).toMatchObject([
      { orderCode: code, reason: 'INVALID_SIGNATURE' },
    ]);
  });

  it('does not let a forged event block the genuine one', async () => {
    const forged = notification(code, {
      transactionId: 'tx-1',
      status: 'settlement',
      grossAmount: TOTAL,
      signature: 'f'.repeat(128),
    });
    await t.http().post(WEBHOOK).send(forged).expect(403);

    await send('settlement').expect(200);

    expect((await order()).status).toBe(OrderStatus.PAID);
  });

  it('applies the same settlement once, even when sent repeatedly', async () => {
    await send('settlement').expect(200);
    const first = await order();
    await send('settlement').expect(200);
    await Promise.all([
      send('settlement'),
      send('settlement'),
      send('settlement'),
    ]);

    const after = await order();
    expect(after.status).toBe(OrderStatus.PAID);
    expect(after.paidAt).toEqual(first.paidAt);
    expect(await eventCount()).toBe(1);
    expect(await stockOf(t.prisma, productId)).toBe(10 - QTY);
  });

  it('releases stock when the payment expires', async () => {
    await send('expire').expect(200);

    expect((await order()).status).toBe(OrderStatus.EXPIRED);
    expect(await stockOf(t.prisma, productId)).toBe(10);
  });

  it('ignores an expire after PAID (no going backwards)', async () => {
    await send('settlement').expect(200);
    await send('expire').expect(200);

    expect((await order()).status).toBe(OrderStatus.PAID);
    expect(await stockOf(t.prisma, productId)).toBe(10 - QTY);
  });

  it('flags a settlement on an expired order for review', async () => {
    await send('expire').expect(200);
    await send('settlement').expect(200);

    const after = await order();
    expect(after.status).toBe(OrderStatus.EXPIRED);
    expect(after.needsReview).toBe(true);
    expect(await stockOf(t.prisma, productId)).toBe(10);
  });

  it('trusts the Midtrans status API over the notification', async () => {
    t.midtrans.report(code, {
      transactionId: 'tx-1',
      status: 'pending',
      grossAmount: TOTAL,
    });
    const claimsPaid = notification(code, {
      transactionId: 'tx-1',
      status: 'settlement',
      grossAmount: TOTAL,
    });

    await t.http().post(WEBHOOK).send(claimsPaid).expect(200);

    expect((await order()).status).toBe(OrderStatus.PENDING_PAYMENT);
  });

  it('records an amount mismatch without touching the order', async () => {
    const wrongAmount = notification(code, {
      transactionId: 'tx-1',
      status: 'settlement',
      grossAmount: 1,
    });

    await t.http().post(WEBHOOK).send(wrongAmount).expect(200);

    expect((await order()).status).toBe(OrderStatus.PENDING_PAYMENT);
    expect(await t.prisma.rejectedWebhook.findMany()).toMatchObject([
      { reason: 'AMOUNT_MISMATCH' },
    ]);
  });
});
