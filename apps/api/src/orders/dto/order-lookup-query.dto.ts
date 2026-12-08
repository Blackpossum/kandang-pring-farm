import { FieldLimit } from '@kandang-pring/shared';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class OrderLookupQueryDto {
  @ApiProperty({
    description: 'The phone used at checkout',
    example: '081234567890',
  })
  @IsString()
  @MaxLength(FieldLimit.PhoneMax)
  phone!: string;
}
