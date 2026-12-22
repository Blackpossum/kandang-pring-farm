import { ApiRoute } from '@kandang-pring/shared';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { ErrorResponseDto } from '../common/error-response.dto.js';
import {
  AdminOrderDto,
  AdminOrdersQueryDto,
} from '../orders/dto/admin-order.dto.js';
import { OrdersAdminService } from '../orders/orders-admin.service.js';

@ApiTags('admin')
@ApiSecurity('admin')
@ApiUnauthorizedResponse({ type: ErrorResponseDto })
@UseGuards(ApiKeyGuard)
@Controller()
export class AdminOrdersController {
  constructor(private readonly orders: OrdersAdminService) {}

  @Get(ApiRoute.AdminOrders)
  @ApiOkResponse({ type: AdminOrderDto, isArray: true })
  list(@Query() query: AdminOrdersQueryDto): Promise<AdminOrderDto[]> {
    return this.orders.list(query.status);
  }

  @Post(ApiRoute.AdminOrderCancel)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Cancelled, reserved stock released' })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiConflictResponse({
    type: ErrorResponseDto,
    description: 'ORDER_NOT_CANCELLABLE',
  })
  cancel(@Param('orderCode') orderCode: string): Promise<void> {
    return this.orders.cancel(orderCode);
  }
}
