import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { ProductCategory } from '../../generated/prisma/enums.js';

const MAX_PRICE_IDR = 100_000_000;
const MAX_STOCK = 100_000;

export class CreateProductDto {
  @ApiProperty({ example: 'KUB-TELUR-TRAY10' })
  @Matches(/^[A-Z0-9-]{3,40}$/, { message: 'sku: 3-40 chars, A-Z, 0-9 and -' })
  sku!: string;

  @ApiProperty({ example: 'Telur ayam KUB (tray isi 10)' })
  @IsString()
  @Length(2, 100)
  name!: string;

  @ApiProperty({ enum: ProductCategory, enumName: 'ProductCategory' })
  @IsEnum(ProductCategory)
  category!: ProductCategory;

  @ApiProperty({ example: 'tray (10 butir)' })
  @IsString()
  @Length(1, 50)
  unit!: string;

  @ApiProperty({ example: 25000 })
  @IsInt()
  @Min(0)
  @Max(MAX_PRICE_IDR)
  priceIdr!: number;

  @ApiProperty({ example: 20 })
  @IsInt()
  @Min(0)
  @Max(MAX_STOCK)
  stock!: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

/** The brief limits edits to price, stock and the active flag. */
export class UpdateProductDto {
  @ApiPropertyOptional({ example: 90000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_PRICE_IDR)
  priceIdr?: number;

  @ApiPropertyOptional({
    description: 'Absolute count on the shelf',
    example: 25,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_STOCK)
  stock?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
