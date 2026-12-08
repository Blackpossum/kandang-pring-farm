import { DomainError } from '../common/domain-error.js';

/** Midtrans failed or was unreachable. Details go to the log, not the client. */
export class PaymentGatewayError extends DomainError {
  readonly code = 'PAYMENT_GATEWAY_ERROR';

  constructor() {
    super('Layanan pembayaran sedang bermasalah, silakan coba lagi');
  }
}

export class MalformedWebhookError extends DomainError {
  readonly code = 'MALFORMED_WEBHOOK';

  constructor() {
    super('Malformed notification');
  }
}

export class InvalidSignatureError extends DomainError {
  readonly code = 'INVALID_SIGNATURE';

  constructor() {
    super('Invalid signature');
  }
}
