/**
 * Field rules shared by the API (authoritative, class-validator DTOs) and the
 * storefront (early feedback only), so the two can never disagree.
 */

import { PhoneFormat } from './locale.js';

const { CountryCode, TrunkPrefix, MobileLead } = PhoneFormat;

/** Any of the ways a number starts: +62, 62 or the trunk 0 (for Indonesia). */
const DIALING_PREFIX = `(\\+${CountryCode}|${CountryCode}|${TrunkPrefix})`;
const DIALING_PREFIX_PATTERN = new RegExp(`^${DIALING_PREFIX}`);

/** Mobile number in any dialing form (0812..., 62812..., +62812...), spaces and dashes removed. */
export const MOBILE_PHONE_PATTERN = new RegExp(
  `^${DIALING_PREFIX}${MobileLead}\\d{7,11}$`,
);

/** Loose email shape for client feedback; the API runs a full IsEmail check. */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const FieldLimit = {
  CustomerNameMin: 2,
  CustomerNameMax: 100,
  PhoneMax: 20,
  EmailMax: 254,
  AddressMax: 500,
  QtyMin: 1,
  QtyMax: 100,
  ItemsMax: 20,
} as const;

/** Strips the spaces and dashes people type in phone numbers. */
export function compactPhone(raw: string): string {
  return raw.replace(/[\s-]/g, '');
}

export function isMobilePhone(raw: string): boolean {
  return MOBILE_PHONE_PATTERN.test(compactPhone(raw));
}

/**
 * One canonical international form (+628...) for a number already checked
 * with MOBILE_PHONE_PATTERN, so 0812..., 62812... and +62 812-... all match.
 */
export function toInternationalPhone(compact: string): string {
  return `+${CountryCode}${compact.replace(DIALING_PREFIX_PATTERN, '')}`;
}

/** Field messages both apps show, so the API and the form say the same thing. */
export const ValidationMessage = {
  InvalidPhone: `Nomor HP tidak valid, contoh: ${PhoneFormat.Example}`,
} as const;
