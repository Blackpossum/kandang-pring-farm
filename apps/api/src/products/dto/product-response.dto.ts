import { ApiProperty } from '@nestjs/swagger';
import { ProductCategory } from '../../generated/prisma/enums.js';

/** What the public sees of a product: no internal flags or timestamps. */
export class ProductResponseDto {
  @ApiProperty({ example: 'cmxedf7wq0006xoijcsm8azgk' })
  id!: string;

  @ApiProperty({ example: 'KUB-DOC' })
  sku!: string;

  @ApiProperty({ example: 'DOC ayam KUB' })
  name!: string;

  @ApiProperty({ enum: ProductCategory, enumName: 'ProductCategory' })
  category!: ProductCategory;

  @ApiProperty({ example: 'ekor' })
  unit!: string;

  @ApiProperty({ description: 'Price in whole rupiah', example: 9000 })
  priceIdr!: number;

  @ApiProperty({ description: 'Units available right now', example: 100 })
  stock!: number;
}
