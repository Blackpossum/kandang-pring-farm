import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { ProductsModule } from '../products/products.module.js';
import { AdminOrdersController } from './admin-orders.controller.js';
import { AdminProductsController } from './admin-products.controller.js';

/** HTTP surface only: the rules live in the products and orders services. */
@Module({
  imports: [ProductsModule, OrdersModule],
  controllers: [AdminProductsController, AdminOrdersController],
})
export class AdminModule {}
