import { ApiRoute } from '@kandang-pring/shared';
import { Controller, Get, Param } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/error-response.dto.js';
import { ProductResponseDto } from './dto/product-response.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('products')
@Controller()
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get(ApiRoute.Products)
  @ApiOkResponse({ type: ProductResponseDto, isArray: true })
  list(): Promise<ProductResponseDto[]> {
    return this.products.findActive();
  }

  @Get(ApiRoute.Product)
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  detail(@Param('productId') productId: string): Promise<ProductResponseDto> {
    return this.products.findActiveById(productId);
  }
}
