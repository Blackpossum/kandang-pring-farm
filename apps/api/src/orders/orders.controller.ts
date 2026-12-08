import { ApiRoute } from '@kandang-pring/shared';
import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiServiceUnavailableResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/error-response.dto.js';
import { Throttle } from '@nestjs/throttler';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrderLookupQueryDto } from './dto/order-lookup-query.dto.js';
import {
  CheckoutResponseDto,
  OrderResponseDto,
} from './dto/order-response.dto.js';
import { CheckoutService } from './checkout.service.js';
import { OrdersService } from './orders.service.js';

@ApiTags('orders')
@Controller()
export class OrdersController {
  constructor(
    private readonly checkoutService: CheckoutService,
    private readonly orders: OrdersService,
  ) {}

  @Post(ApiRoute.Orders)
  @Throttle({ default: { ttl: 60_000, limit: 10 } }) // checkout holds stock
  @ApiCreatedResponse({ type: CheckoutResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({
    type: ErrorResponseDto,
    description: 'INSUFFICIENT_STOCK or PRODUCT_UNAVAILABLE',
  })
  @ApiServiceUnavailableResponse({
    type: ErrorResponseDto,
    description: 'Midtrans failed; the order was cancelled and stock released',
  })
  checkout(@Body() body: CreateOrderDto): Promise<CheckoutResponseDto> {
    return this.checkoutService.checkout(body);
  }

  @Get(ApiRoute.Order)
  @ApiOkResponse({ type: OrderResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  status(
    @Param('orderCode') orderCode: string,
    @Query() query: OrderLookupQueryDto,
  ): Promise<OrderResponseDto> {
    return this.orders.findByCode(orderCode, query.phone);
  }
}
