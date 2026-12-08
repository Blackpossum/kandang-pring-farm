import { ErrorCode, ValidationMessage } from '@kandang-pring/shared';
import { DomainError } from '../common/domain-error.js';

export class InvalidPhoneError extends DomainError {
  readonly code = ErrorCode.InvalidPhone;

  constructor() {
    super(ValidationMessage.InvalidPhone);
  }
}

/** Same error for an unknown code and a wrong phone: codes cannot be probed. */
export class OrderNotFoundError extends DomainError {
  readonly code = ErrorCode.OrderNotFound;

  constructor() {
    super('Pesanan tidak ditemukan');
  }
}

/** Only an order still awaiting payment can be cancelled. */
export class OrderNotCancellableError extends DomainError {
  readonly code = ErrorCode.OrderNotCancellable;

  constructor(status: string) {
    super(`Order is ${status}; only PENDING_PAYMENT orders can be cancelled`);
  }
}
