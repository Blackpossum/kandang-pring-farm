import { ApiProperty } from '@nestjs/swagger';

/** The one error body every endpoint returns. */
export class ErrorResponseDto {
  @ApiProperty({ example: 'PRODUCT_NOT_FOUND' })
  code!: string;

  @ApiProperty({ example: 'Produk tidak ditemukan' })
  message!: string;
}
