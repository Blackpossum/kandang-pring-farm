import { DomainError } from '../common/domain-error.js';

export class InvalidPhoneError extends DomainError {
  readonly code = 'INVALID_PHONE';

  constructor() {
    super('Nomor HP tidak valid, contoh: 081234567890');
  }
}

/** Same error for an unknown code and a wrong phone: codes cannot be probed. */
export class OrderNotFoundError extends DomainError {
  readonly code = 'ORDER_NOT_FOUND';

  constructor() {
    super('Pesanan tidak ditemukan');
  }
}
