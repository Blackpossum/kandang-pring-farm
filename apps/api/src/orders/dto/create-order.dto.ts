import { FieldLimit, PhoneFormat } from '@kandang-pring/shared';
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

  @ApiProperty({
    minimum: FieldLimit.QtyMin,
    maximum: FieldLimit.QtyMax,
    example: 2,
  })
  @IsInt()
  @Min(FieldLimit.QtyMin)
  @Max(FieldLimit.QtyMax)
  qty!: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'Bu Sri' })
  @IsString()
  @Length(FieldLimit.CustomerNameMin, FieldLimit.CustomerNameMax)
  customerName!: string;

  @ApiProperty({ example: PhoneFormat.Example })
  @IsString()
  @MaxLength(FieldLimit.PhoneMax)
  phone!: string;

  @ApiPropertyOptional({ example: 'sri@example.com' })
  @IsOptional()
  @IsEmail()
  @MaxLength(FieldLimit.EmailMax)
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
  @MaxLength(FieldLimit.AddressMax)
  address?: string;

  @ApiProperty({ type: [OrderItemInputDto] })
  @ArrayMinSize(1)
  @ArrayMaxSize(FieldLimit.ItemsMax)
  @ArrayUnique((item: OrderItemInputDto) => item.productId, {
    message: 'each product may appear only once; use qty instead',
  })
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items!: OrderItemInputDto[];
}
