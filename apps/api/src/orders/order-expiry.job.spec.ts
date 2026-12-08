import { Test } from '@nestjs/testing';
import { OrderStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrderExpiryJob } from './order-expiry.job.js';
import { OrdersService } from './orders.service.js';

describe('OrderExpiryJob', () => {
  const prisma = {
    order: { findMany: vi.fn() },
    $transaction: vi.fn((work: (tx: unknown) => unknown) => work('tx')),
  };
  const orders = { applyStatus: vi.fn() };
  let job: OrderExpiryJob;

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        OrderExpiryJob,
        { provide: PrismaService, useValue: prisma },
        { provide: OrdersService, useValue: orders },
      ],
    }).compile();
    job = moduleRef.get(OrderExpiryJob);
  });

  it('expires only unpaid orders past expiresAt', async () => {
    prisma.order.findMany.mockResolvedValue([]);
    const now = new Date('2026-12-08T10:00:00Z');

    await job.expireDueOrders(now);

    expect(prisma.order.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: OrderStatus.PENDING_PAYMENT, expiresAt: { lt: now } },
      }),
    );
  });

  it('counts applied expiries and keeps going when one order fails', async () => {
    prisma.order.findMany.mockResolvedValue([
      { id: 'a' },
      { id: 'b' },
      { id: 'c' },
    ]);
    orders.applyStatus
      .mockResolvedValueOnce({
        action: 'apply',
        to: OrderStatus.EXPIRED,
        releaseStock: true,
      })
      .mockRejectedValueOnce(new Error('db hiccup'))
      .mockResolvedValueOnce({ action: 'ignore' }); // a webhook closed it first

    await expect(job.expireDueOrders(new Date())).resolves.toBe(1);
    expect(orders.applyStatus).toHaveBeenCalledTimes(3);
    expect(orders.applyStatus).toHaveBeenCalledWith(
      'tx',
      'c',
      OrderStatus.EXPIRED,
    );
  });
});
