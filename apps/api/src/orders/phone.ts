import { MOBILE_PHONE_PATTERN, compactPhone } from '@kandang-pring/shared';
import { InvalidPhoneError } from './orders.errors.js';

const COUNTRY_PREFIX = /^(\+62|62|0)/;

/**
 * One canonical form (+628...) for every way people type a number
 * (0812..., 62812..., +62 812-...), so the phone typed on the status page
 * matches the one stored at checkout. The pattern is shared with the
 * storefront, so both sides accept exactly the same numbers.
 */
export function normalizePhone(raw: string): string {
  const compact = compactPhone(raw);
  if (!MOBILE_PHONE_PATTERN.test(compact)) {
    throw new InvalidPhoneError();
  }
  return `+62${compact.replace(COUNTRY_PREFIX, '')}`;
}
