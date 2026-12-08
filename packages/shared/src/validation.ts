/**
 * Field rules shared by the API (authoritative, class-validator DTOs) and the
 * storefront (early feedback only), so the two can never disagree.
 */

/** Indonesian mobile number: 0812..., 62812... or +62812..., spaces and dashes removed. */
export const MOBILE_PHONE_PATTERN = /^(\+62|62|0)8\d{7,11}$/;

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
