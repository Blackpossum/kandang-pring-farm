import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [ConfigModule, PrismaModule, ProductsModule, OrdersModule],
})
export class AppModule {}
