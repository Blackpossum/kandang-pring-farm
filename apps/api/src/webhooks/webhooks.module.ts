import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { PaymentsModule } from '../payments/payments.module.js';
import { MidtransWebhookController } from './midtrans-webhook.controller.js';
import { MidtransWebhookService } from './midtrans-webhook.service.js';

/**
 * The webhook coordinates payments and orders. It lives in its own module so
 * orders -> payments stays a one-way dependency (no circular imports).
 */
@Module({
  imports: [OrdersModule, PaymentsModule],
  controllers: [MidtransWebhookController],
  providers: [MidtransWebhookService],
})
export class WebhooksModule {}
