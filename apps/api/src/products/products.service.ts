import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ProductResponseDto } from './dto/product-response.dto.js';
import { ProductNotFoundError } from './products.errors.js';

/** Selecting only public columns keeps internal fields out of every response. */
const PUBLIC_FIELDS = {
  id: true,
  sku: true,
  name: true,
  category: true,
  unit: true,
  priceIdr: true,
  stock: true,
} satisfies Prisma.ProductSelect;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Active products, grouped by category for the catalog page. */
  findActive(): Promise<ProductResponseDto[]> {
    return this.prisma.product.findMany({
      where: { active: true },
      select: PUBLIC_FIELDS,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  /** An inactive product is reported as not found, like a missing one. */
  async findActiveById(id: string): Promise<ProductResponseDto> {
    const product = await this.prisma.product.findFirst({
      where: { id, active: true },
      select: PUBLIC_FIELDS,
    });
    if (!product) {
      throw new ProductNotFoundError();
    }
    return product;
  }
}
