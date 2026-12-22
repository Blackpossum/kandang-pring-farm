import { Module } from '@nestjs/common';
import { PaymentsModule } from '../payments/payments.module.js';
import { ProductsModule } from '../products/products.module.js';
import { CheckoutService } from './checkout.service.js';
import { OrderExpiryJob } from './order-expiry.job.js';
import { OrdersAdminService } from './orders-admin.service.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

@Module({
  imports: [ProductsModule, PaymentsModule],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    CheckoutService,
    OrdersAdminService,
    OrderExpiryJob,
  ],
  exports: [OrdersService, OrdersAdminService],
})
export class OrdersModule {}
