const RUPIAH = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

/** 65000 -> "Rp65.000", the format used across the Stitch screens. */
export function formatRupiah(amount: number): string {
  return `Rp${RUPIAH.format(amount)}`;
}

const DATE_TIME = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

/** "8 Des, 15.30 WIB": always farm time, labelled, whatever the buyer's time zone. */
export function formatDateTime(iso: string): string {
  return `${DATE_TIME.format(new Date(iso))} WIB`;
}
