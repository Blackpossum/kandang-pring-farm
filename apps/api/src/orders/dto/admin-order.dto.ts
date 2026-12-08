import { PhoneFormat, toInternationalPhone } from '@kandang-pring/shared';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { DeliveryMethod, OrderStatus } from '../../generated/prisma/enums.js';
import { OrderItemResponseDto } from './order-response.dto.js';

export class AdminOrdersQueryDto {
  @ApiPropertyOptional({ enum: OrderStatus, enumName: 'OrderStatus' })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;
}

/** Full order for the farm, including contact details and payment state. */
export class AdminOrderDto {
  @ApiProperty({ example: 'KP-20261208-0001' })
  code!: string;

  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status!: OrderStatus;

  @ApiProperty({
    description: 'Paid after we closed it: refund or fulfil by hand',
  })
  needsReview!: boolean;

  @ApiProperty()
  customerName!: string;

  @ApiProperty({ example: toInternationalPhone(PhoneFormat.Example) })
  phone!: string;

  @ApiProperty({ type: String, nullable: true })
  email!: string | null;

  @ApiProperty({ type: String, nullable: true })
  address!: string | null;

  @ApiProperty({ enum: DeliveryMethod, enumName: 'DeliveryMethod' })
  deliveryMethod!: DeliveryMethod;

  @ApiProperty()
  totalIdr!: number;

  @ApiProperty({ type: String, nullable: true, example: 'settlement' })
  paymentStatus!: string | null;

  @ApiProperty({ type: String, nullable: true, example: 'qris' })
  paymentType!: string | null;

  @ApiProperty()
  expiresAt!: Date;

  @ApiProperty({ type: Date, nullable: true })
  paidAt!: Date | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty({ type: [OrderItemResponseDto] })
  items!: OrderItemResponseDto[];
}
