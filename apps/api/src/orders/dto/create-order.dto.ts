import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { DeliveryMethod } from '../../generated/prisma/enums.js';

/** The client sends only product ids and quantities, never prices. */
export class OrderItemInputDto {
  @ApiProperty({ example: 'cmxedf7ux0000xoijgqapc1lo' })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({ minimum: 1, maximum: 100, example: 2 })
  @IsInt()
  @Min(1)
  @Max(100)
  qty!: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'Bu Sri' })
  @IsString()
  @Length(2, 100)
  customerName!: string;

  @ApiProperty({ example: '081234567890' })
  @IsString()
  @MaxLength(20)
  phone!: string;

  @ApiPropertyOptional({ example: 'sri@example.com' })
  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string;

  @ApiProperty({ enum: DeliveryMethod, enumName: 'DeliveryMethod' })
  @IsEnum(DeliveryMethod)
  deliveryMethod!: DeliveryMethod;

  @ApiPropertyOptional({
    description: 'Required when deliveryMethod is DELIVERY',
  })
  @ValidateIf(
    (order: CreateOrderDto) => order.deliveryMethod === DeliveryMethod.DELIVERY,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  address?: string;

  @ApiProperty({ type: [OrderItemInputDto] })
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ArrayUnique((item: OrderItemInputDto) => item.productId, {
    message: 'each product may appear only once; use qty instead',
  })
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items!: OrderItemInputDto[];
}
