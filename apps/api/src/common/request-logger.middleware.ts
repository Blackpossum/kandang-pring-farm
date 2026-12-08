import { Injectable, Logger, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

/**
 * One line per request: method, path, status, duration. Never the query
 * string (GET /orders/:code?phone= carries a phone number), headers (the
 * admin API key) or bodies (names, addresses).
 */
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(request: Request, response: Response, next: NextFunction): void {
    const started = process.hrtime.bigint();
    const path = request.originalUrl.split('?')[0];
    response.on('finish', () => {
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      this.logger.log(
        `${request.method} ${path} ${response.statusCode} ${ms.toFixed(0)}ms`,
      );
    });
    next();
  }
}
