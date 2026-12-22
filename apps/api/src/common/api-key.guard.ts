import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { SecretsService } from '../config/secrets.service.js';

export const API_KEY_HEADER = 'x-api-key';

/**
 * Admin access with one shared key from the kp_admin_api_key secret. Both
 * values are hashed first so timingSafeEqual always compares equal lengths:
 * response time reveals neither the key nor its length.
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly expected: Buffer;

  constructor(secrets: SecretsService) {
    this.expected = sha256(secrets.adminApiKey);
  }

  canActivate(context: ExecutionContext): boolean {
    const provided = context
      .switchToHttp()
      .getRequest<Request>()
      .header(API_KEY_HEADER);
    if (!provided || !timingSafeEqual(sha256(provided), this.expected)) {
      throw new UnauthorizedException('Invalid API key');
    }
    return true;
  }
}

function sha256(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}
