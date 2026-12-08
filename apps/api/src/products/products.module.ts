import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller.js';
import { ProductsAdminService } from './products-admin.service.js';
import { ProductsService } from './products.service.js';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, ProductsAdminService],
  exports: [ProductsService, ProductsAdminService],
})
export class ProductsModule {}
