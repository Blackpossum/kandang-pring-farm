import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ErrorCode } from '@kandang-pring/shared';
import type { Response } from 'express';
import { DomainError, type DomainErrorCode } from './domain-error.js';
import type { ErrorResponseDto } from './error-response.dto.js';

/** The single place where domain errors become HTTP status codes. */
const STATUS_BY_CODE: Record<DomainErrorCode, HttpStatus> = {
  [ErrorCode.ProductNotFound]: HttpStatus.NOT_FOUND,
  [ErrorCode.ProductUnavailable]: HttpStatus.CONFLICT,
  [ErrorCode.InsufficientStock]: HttpStatus.CONFLICT,
  [ErrorCode.InvalidPhone]: HttpStatus.BAD_REQUEST,
  [ErrorCode.OrderNotFound]: HttpStatus.NOT_FOUND,
  // 503, not 502: Cloudflare replaces an origin 502/504 with its own page,
  // which has no CORS headers, so the shop could only say "cannot connect".
  // A 503 passes through with our { code, message }.
  [ErrorCode.PaymentGatewayError]: HttpStatus.SERVICE_UNAVAILABLE,
  [ErrorCode.MalformedWebhook]: HttpStatus.BAD_REQUEST,
  [ErrorCode.InvalidSignature]: HttpStatus.FORBIDDEN,
  [ErrorCode.SkuTaken]: HttpStatus.CONFLICT,
  [ErrorCode.OrderNotCancellable]: HttpStatus.CONFLICT,
};

type ErrorReply = { status: HttpStatus; body: ErrorResponseDto };

/**
 * Catches everything, so every error response has the same { code, message }
 * shape. Unknown errors are logged with their stack and answered with a
 * generic 500, so internals never leak to the client.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const { status, body } = this.toReply(exception);
    host.switchToHttp().getResponse<Response>().status(status).json(body);
  }

  private toReply(exception: unknown): ErrorReply {
    if (exception instanceof DomainError) {
      const { code, message } = exception;
      return { status: STATUS_BY_CODE[code], body: { code, message } };
    }
    if (exception instanceof HttpException) {
      return fromHttpException(exception);
    }
    this.logger.error(exception);
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      body: {
        code: ErrorCode.InternalError,
        message: 'Terjadi kesalahan pada server',
      },
    };
  }
}

/** Framework errors (validation, unknown route, throttling) keep their status. */
function fromHttpException(exception: HttpException): ErrorReply {
  const status = exception.getStatus();
  const code = HttpStatus[status] ?? 'HTTP_ERROR';
  const response = exception.getResponse();
  const raw =
    typeof response === 'object' && 'message' in response
      ? response.message
      : exception.message;
  const message = Array.isArray(raw) ? raw.join('; ') : String(raw);
  return { status, body: { code, message } };
}
