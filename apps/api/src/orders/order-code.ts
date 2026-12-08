import { Locale } from '@kandang-pring/shared';
import type { Prisma } from '../generated/prisma/client.js';

// en-CA formats dates as YYYY-MM-DD, which the code needs; it is a format, not the market.
const FARM_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: Locale.TimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** KP-YYYYMMDD-NNNN, dated in the farm's time zone (WIB), not the server's. */
export function formatOrderCode(at: Date, sequence: number): string {
  const day = FARM_DATE.format(at).replaceAll('-', '');
  return `KP-${day}-${String(sequence).padStart(4, '0')}`;
}

/**
 * The number comes from the order_code_seq Postgres sequence: unique even for
 * concurrent checkouts and never reused, because Midtrans rejects a repeated
 * order_id. A rolled-back checkout leaves a gap, which is fine.
 */
export async function nextOrderCode(
  tx: Prisma.TransactionClient,
  at: Date,
): Promise<string> {
  const [row] = await tx.$queryRaw<{ value: bigint }[]>`
    SELECT nextval('order_code_seq') AS value`;
  return formatOrderCode(at, Number(row!.value));
}
