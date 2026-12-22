import { ApiProperty } from '@nestjs/swagger';
import { DeliveryMethod, OrderStatus } from '../../generated/prisma/enums.js';

/** Fields shared by the checkout and status responses. */
export class OrderSummaryDto {
  @ApiProperty({ example: 'KP-20261208-0001' })
  code!: string;

  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status!: OrderStatus;

  @ApiProperty({
    description: 'Computed on the server, in rupiah',
    example: 170000,
  })
  totalIdr!: number;

  @ApiProperty({ description: 'Unpaid orders are released after this time' })
  expiresAt!: Date;
}

/** Returned right after checkout: send the customer to redirectUrl to pay. */
export class CheckoutResponseDto extends OrderSummaryDto {
  @ApiProperty({ description: 'Midtrans Snap payment page' })
  redirectUrl!: string;
}

export class OrderItemResponseDto {
  @ApiProperty({ example: 'Ayam KUB karkas' })
  productName!: string;

  @ApiProperty({ example: 'ekor' })
  unit!: string;

  @ApiProperty({ example: 2 })
  qty!: number;

  @ApiProperty({ description: 'Price at checkout time', example: 85000 })
  unitPriceIdr!: number;
}

/** Order status for the customer. Contact details are left out on purpose. */
export class OrderResponseDto extends OrderSummaryDto {
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Snap payment page while the order awaits payment, else null',
  })
  paymentUrl!: string | null;

  @ApiProperty({ example: 'Bu Sri' })
  customerName!: string;

  @ApiProperty({ enum: DeliveryMethod, enumName: 'DeliveryMethod' })
  deliveryMethod!: DeliveryMethod;

  @ApiProperty({ type: Date, nullable: true })
  paidAt!: Date | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty({ type: [OrderItemResponseDto] })
  items!: OrderItemResponseDto[];
}
