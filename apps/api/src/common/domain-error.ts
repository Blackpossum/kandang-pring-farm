/**
 * Every business rule violation has a stable, machine-readable code. Adding a
 * code here forces an HTTP status for it in http-exception.filter.ts (the
 * compiler checks the map is complete), so no error can reach a client
 * without a deliberate status.
 */
export type DomainErrorCode =
  | 'PRODUCT_NOT_FOUND'
  | 'PRODUCT_UNAVAILABLE'
  | 'INSUFFICIENT_STOCK'
  | 'INVALID_PHONE'
  | 'ORDER_NOT_FOUND'
  | 'PAYMENT_GATEWAY_ERROR'
  | 'MALFORMED_WEBHOOK'
  | 'INVALID_SIGNATURE'
  | 'SKU_TAKEN'
  | 'ORDER_NOT_CANCELLABLE';

/** Base class for errors thrown by services. Knows nothing about HTTP. */
export abstract class DomainError extends Error {
  abstract readonly code: DomainErrorCode;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
