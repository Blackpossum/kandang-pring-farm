/**
 * The market this shop sells in. Every country or locale specific value
 * (language, time zone, currency, phone dialing codes) lives here, so moving
 * to another market means changing one file instead of hunting literals.
 */
export const Locale = {
  /** BCP 47 tag for number and date formatting. */
  Language: 'id-ID',
  /** The farm's clock (WIB): order codes and shown times use it, not the server's. */
  TimeZone: 'Asia/Jakarta',
  TimeZoneLabel: 'WIB',
  CurrencySymbol: 'Rp',
} as const;

export const PhoneFormat = {
  /** E.164 country calling code, without the plus. */
  CountryCode: '62',
  /** The leading 0 used when dialing inside the country. */
  TrunkPrefix: '0',
  /** First digit after the prefix for a mobile (not landline) number. */
  MobileLead: '8',
  /** A valid number in the local form people type, for placeholders and docs. */
  Example: '081234567890',
} as const;
