import { ErrorCode } from '@kandang-pring/shared';
import { DomainError } from '../common/domain-error.js';

/** Midtrans failed or was unreachable. Details go to the log, not the client. */
export class PaymentGatewayError extends DomainError {
  readonly code = ErrorCode.PaymentGatewayError;

  constructor() {
    super('Layanan pembayaran sedang bermasalah, silakan coba lagi');
  }
}

export class MalformedWebhookError extends DomainError {
  readonly code = ErrorCode.MalformedWebhook;

  constructor() {
    super('Malformed notification');
  }
}

export class InvalidSignatureError extends DomainError {
  readonly code = ErrorCode.InvalidSignature;

  constructor() {
    super('Invalid signature');
  }
}
