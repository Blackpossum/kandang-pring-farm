import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/error-response.dto.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { OrderLookupQueryDto } from './dto/order-lookup-query.dto.js';
import {
  CheckoutResponseDto,
  OrderResponseDto,
} from './dto/order-response.dto.js';
import { OrdersService } from './orders.service.js';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @ApiCreatedResponse({ type: CheckoutResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({
    type: ErrorResponseDto,
    description: 'INSUFFICIENT_STOCK or PRODUCT_UNAVAILABLE',
  })
  checkout(@Body() body: CreateOrderDto): Promise<CheckoutResponseDto> {
    return this.orders.checkout(body);
  }

  @Get(':code')
  @ApiOkResponse({ type: OrderResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  status(
    @Param('code') code: string,
    @Query() query: OrderLookupQueryDto,
  ): Promise<OrderResponseDto> {
    return this.orders.findByCode(code, query.phone);
  }
}
