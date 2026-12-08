import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OrderStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrdersService } from './orders.service.js';

const BATCH_SIZE = 100;

/**
 * Safety net for lost webhooks: every 5 minutes, unpaid orders past expiresAt
 * become EXPIRED and their stock goes back on the shelf.
 *
 * Safe with several API instances: each order goes through applyStatus,
 * which locks the row and lets the state machine ignore an order another
 * instance (or a webhook) already closed.
 */
@Injectable()
export class OrderExpiryJob {
  private readonly logger = new Logger(OrderExpiryJob.name);
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly orders: OrdersService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async run(): Promise<number> {
    if (this.running) {
      return 0; // the previous run is still busy; never overlap in one process
    }
    this.running = true;
    try {
      return await this.expireDueOrders(new Date());
    } finally {
      this.running = false;
    }
  }

  /** One transaction per order, so one failure does not block the others. */
  async expireDueOrders(now: Date): Promise<number> {
    const due = await this.prisma.order.findMany({
      where: { status: OrderStatus.PENDING_PAYMENT, expiresAt: { lt: now } },
      select: { id: true },
      orderBy: { expiresAt: 'asc' },
      take: BATCH_SIZE,
    });
    let expired = 0;
    for (const { id } of due) {
      try {
        const decision = await this.prisma.$transaction((tx) =>
          this.orders.applyStatus(tx, id, OrderStatus.EXPIRED),
        );
        expired += decision.action === 'apply' ? 1 : 0;
      } catch (error) {
        this.logger.error(`Could not expire order ${id}: ${String(error)}`);
      }
    }
    if (expired > 0) {
      this.logger.log(`Expired ${expired} unpaid order(s)`);
    }
    return expired;
  }
}
