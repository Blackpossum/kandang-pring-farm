import {
  MOBILE_PHONE_PATTERN,
  compactPhone,
  toInternationalPhone,
} from '@kandang-pring/shared';
import { InvalidPhoneError } from './orders.errors.js';

/**
 * One canonical international form for every way people type a number
 * (local, with country code, with spaces or dashes), so the phone typed on the status page
 * matches the one stored at checkout. The pattern is shared with the
 * storefront, so both sides accept exactly the same numbers.
 */
export function normalizePhone(raw: string): string {
  const compact = compactPhone(raw);
  if (!MOBILE_PHONE_PATTERN.test(compact)) {
    throw new InvalidPhoneError();
  }
  return toInternationalPhone(compact);
}
