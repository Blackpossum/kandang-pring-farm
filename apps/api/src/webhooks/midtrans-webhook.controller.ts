import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Ip,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/error-response.dto.js';
import { MidtransWebhookService } from './midtrans-webhook.service.js';

@ApiTags('payments')
@Controller('payments/midtrans')
export class MidtransWebhookController {
  constructor(private readonly webhook: MidtransWebhookService) {}

  /**
   * Body typed as unknown on purpose: the global ValidationPipe skips it, and
   * the service checks the fields it needs (Midtrans sends many more).
   */
  @Post('notification')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    description: 'Processed, duplicate or recorded as rejected',
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({
    type: ErrorResponseDto,
    description: 'Invalid signature',
  })
  async notification(@Body() body: unknown, @Ip() ip: string): Promise<void> {
    await this.webhook.handle({ body, ip });
  }
}
