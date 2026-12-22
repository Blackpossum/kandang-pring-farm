import { ErrorCode } from '@kandang-pring/shared';

/**
 * Every business rule violation has a stable, machine-readable code from the
 * shared ErrorCode enum, so the storefront can branch on the same values.
 * Adding a code forces an HTTP status for it in http-exception.filter.ts (the
 * compiler checks the map is complete), so no error can reach a client
 * without a deliberate status. INTERNAL_ERROR is the filter's own fallback.
 */
export type DomainErrorCode = Exclude<
  ErrorCode,
  typeof ErrorCode.InternalError
>;

/** Base class for errors thrown by services. Knows nothing about HTTP. */
export abstract class DomainError extends Error {
  abstract readonly code: DomainErrorCode;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
