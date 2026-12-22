import { Locale } from '@kandang-pring/shared';

const RUPIAH = new Intl.NumberFormat(Locale.Language, {
  maximumFractionDigits: 0,
});

/** 65000 -> "Rp65.000", the format used across the Stitch screens. */
export function formatRupiah(amount: number): string {
  return `${Locale.CurrencySymbol}${RUPIAH.format(amount)}`;
}

const DATE_TIME = new Intl.DateTimeFormat(Locale.Language, {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: Locale.TimeZone,
});

/** "8 Des, 15.30 WIB": always farm time, labelled, whatever the buyer's time zone. */
export function formatDateTime(iso: string): string {
  return `${DATE_TIME.format(new Date(iso))} ${Locale.TimeZoneLabel}`;
}

const DATE = new Intl.DateTimeFormat(Locale.Language, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: Locale.TimeZone,
});

/** "9 Des 2026": a calendar date in farm time (the "Harga per" line). */
export function formatDate(date: Date): string {
  return DATE.format(date);
}
