import { InvalidPhoneError } from './orders.errors.js';

const PREFIXES = ['+62', '62', '0'];
const MOBILE_NUMBER = /^8\d{7,11}$/; // Indonesian mobile, after the prefix

/**
 * One canonical form (+628...) for every way people type a number
 * (0812..., 62812..., +62 812-...), so the phone typed on the status page
 * matches the one stored at checkout.
 */
export function normalizePhone(raw: string): string {
  const compact = raw.replace(/[\s-]/g, '');
  const prefix = PREFIXES.find((candidate) => compact.startsWith(candidate));
  const local = prefix === undefined ? '' : compact.slice(prefix.length);
  if (!MOBILE_NUMBER.test(local)) {
    throw new InvalidPhoneError();
  }
  return `+62${local}`;
}
