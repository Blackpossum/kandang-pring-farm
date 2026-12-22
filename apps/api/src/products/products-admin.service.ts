import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AdminProductDto } from './dto/admin-product.dto.js';
import type {
  CreateProductDto,
  UpdateProductDto,
} from './dto/product-input.dto.js';
import { ProductNotFoundError, SkuTakenError } from './products.errors.js';

const ADMIN_FIELDS = {
  id: true,
  sku: true,
  name: true,
  category: true,
  unit: true,
  priceIdr: true,
  stock: true,
  active: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ProductSelect;

/**
 * Catalog management for the farm. The unique index on sku and the CHECK on
 * stock are the real guards; this service turns their violations into
 * readable errors.
 */
@Injectable()
export class ProductsAdminService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateProductDto): Promise<AdminProductDto> {
    try {
      return await this.prisma.product.create({
        data: input,
        select: ADMIN_FIELDS,
      });
    } catch (error) {
      throw hasCode(error, 'P2002') ? new SkuTakenError(input.sku) : error;
    }
  }

  /**
   * Stock is set, not added: the admin types what is on the shelf now.
   * Units reserved by open checkouts are already subtracted from that count.
   */
  async update(id: string, input: UpdateProductDto): Promise<AdminProductDto> {
    try {
      return await this.prisma.product.update({
        where: { id },
        data: input,
        select: ADMIN_FIELDS,
      });
    } catch (error) {
      throw hasCode(error, 'P2025') ? new ProductNotFoundError() : error;
    }
  }
}

/** P2002: unique constraint violated. P2025: record to update not found. */
function hasCode(error: unknown, code: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}
