import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { ErrorResponseDto } from '../common/error-response.dto.js';
import { AdminProductDto } from '../products/dto/admin-product.dto.js';
import {
  CreateProductDto,
  UpdateProductDto,
} from '../products/dto/product-input.dto.js';
import { ProductsAdminService } from '../products/products-admin.service.js';

@ApiTags('admin')
@ApiSecurity('admin')
@ApiUnauthorizedResponse({ type: ErrorResponseDto })
@UseGuards(ApiKeyGuard)
@Controller('admin/products')
export class AdminProductsController {
  constructor(private readonly products: ProductsAdminService) {}

  @Post()
  @ApiCreatedResponse({ type: AdminProductDto })
  @ApiConflictResponse({ type: ErrorResponseDto, description: 'SKU_TAKEN' })
  create(@Body() body: CreateProductDto): Promise<AdminProductDto> {
    return this.products.create(body);
  }

  @Patch(':id')
  @ApiOkResponse({ type: AdminProductDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  update(
    @Param('id') id: string,
    @Body() body: UpdateProductDto,
  ): Promise<AdminProductDto> {
    return this.products.update(id, body);
  }
}
