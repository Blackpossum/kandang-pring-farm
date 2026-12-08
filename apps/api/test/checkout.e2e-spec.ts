import { OrderStatus } from '../src/generated/prisma/enums.js';
import {
  checkoutBody,
  createProduct,
  createTestApp,
  resetDatabase,
  stockOf,
  type TestApp,
} from './test-app.js';

describe('Checkout (POST /orders)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(async () => {
    await resetDatabase(t.prisma);
    t.midtrans.snapFails = false;
  });

  afterAll(async () => {
    await t.app.close();
  });

  it('reserves stock, prices on the server and returns the Snap URL', async () => {
    const product = await createProduct(t.prisma, {
      stock: 10,
      priceIdr: 85_000,
    });

    const res = await t
      .http()
      .post('/orders')
      .send(checkoutBody(product.id, 3))
      .expect(201);

    expect(res.body).toMatchObject({
      status: OrderStatus.PENDING_PAYMENT,
      totalIdr: 255_000,
      redirectUrl: `https://fake-midtrans.test/pay/${res.body.code}`,
    });
    expect(res.body.code).toMatch(/^KP-\d{8}-\d{4,}$/);
    expect(await stockOf(t.prisma, product.id)).toBe(7);
    expect(t.midtrans.snapRequests.at(-1)?.grossAmount).toBe(255_000);
  });

  it('rejects insufficient stock with 409 and changes nothing', async () => {
    const product = await createProduct(t.prisma, { stock: 2 });

    const res = await t
      .http()
      .post('/orders')
      .send(checkoutBody(product.id, 3))
      .expect(409);

    expect(res.body.code).toBe('INSUFFICIENT_STOCK');
    expect(await stockOf(t.prisma, product.id)).toBe(2);
    expect(await t.prisma.order.count()).toBe(0);
  });

  it('sells the last unit exactly once under parallel checkouts', async () => {
    const product = await createProduct(t.prisma, { stock: 1 });

    const responses = await Promise.all(
      Array.from({ length: 8 }, () =>
        t.http().post('/orders').send(checkoutBody(product.id, 1)),
      ),
    );

    const statuses = responses.map((res) => res.status);
    expect(statuses.filter((status) => status === 201)).toHaveLength(1);
    expect(statuses.filter((status) => status === 409)).toHaveLength(7);
    expect(await stockOf(t.prisma, product.id)).toBe(0);
    expect(await t.prisma.order.count()).toBe(1);
  });

  it('never accepts a price from the client', async () => {
    const product = await createProduct(t.prisma, { stock: 5 });
    const body = checkoutBody(product.id, 1);
    const withPrice = { ...body, items: [{ ...body.items[0], priceIdr: 1 }] };

    await t.http().post('/orders').send(withPrice).expect(400);
    expect(await stockOf(t.prisma, product.id)).toBe(5);
  });

  it('cancels the order and releases stock when Midtrans fails', async () => {
    const product = await createProduct(t.prisma, { stock: 5 });
    t.midtrans.snapFails = true;

    const res = await t
      .http()
      .post('/orders')
      .send(checkoutBody(product.id, 2))
      .expect(502);

    expect(res.body.code).toBe('PAYMENT_GATEWAY_ERROR');
    expect(await stockOf(t.prisma, product.id)).toBe(5);
    const order = await t.prisma.order.findFirstOrThrow();
    expect(order.status).toBe(OrderStatus.CANCELLED);
  });

  it('limits checkouts to 10 per minute per client', async () => {
    const product = await createProduct(t.prisma, { stock: 100 });
    process.env.THROTTLE_DISABLED = 'false';
    try {
      const statuses: number[] = [];
      for (let i = 0; i < 11; i += 1) {
        const res = await t
          .http()
          .post('/orders')
          .send(checkoutBody(product.id, 1));
        statuses.push(res.status);
      }
      expect(statuses.slice(0, 10).every((status) => status === 201)).toBe(
        true,
      );
      expect(statuses[10]).toBe(429);
    } finally {
      process.env.THROTTLE_DISABLED = 'true';
    }
  });

  it('shows the order only to the phone used at checkout', async () => {
    const product = await createProduct(t.prisma, { stock: 5 });
    const { body } = await t
      .http()
      .post('/orders')
      .send(checkoutBody(product.id, 1));

    await t
      .http()
      .get(`/orders/${body.code}`)
      .query({ phone: '+62 812-3456-7890' })
      .expect(200);
    const wrong = await t
      .http()
      .get(`/orders/${body.code}`)
      .query({ phone: '081299999999' })
      .expect(404);
    expect(wrong.body.code).toBe('ORDER_NOT_FOUND');
  });
});
