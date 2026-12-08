import { ApiRoute } from '@kandang-pring/shared';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { clientIp } from '../common/client-ip.js';
import { ErrorResponseDto } from '../common/error-response.dto.js';
import { MidtransWebhookService } from './midtrans-webhook.service.js';

@ApiTags('payments')
// Midtrans retries from a few addresses; a limit here could drop real payments.
@SkipThrottle()
@Controller()
export class MidtransWebhookController {
  constructor(private readonly webhook: MidtransWebhookService) {}

  /**
   * Body typed as unknown on purpose: the global ValidationPipe skips it, and
   * the service checks the fields it needs (Midtrans sends many more).
   */
  @Post(ApiRoute.MidtransNotification)
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({
    description: 'Processed, duplicate or recorded as rejected',
  })
  @ApiBadRequestResponse({ type: ErrorResponseDto })
  @ApiForbiddenResponse({
    type: ErrorResponseDto,
    description: 'Invalid signature',
  })
  async notification(
    @Body() body: unknown,
    @Req() request: Request,
  ): Promise<void> {
    await this.webhook.handle({ body, ip: clientIp(request) });
  }
}
