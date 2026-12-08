import { createHash, timingSafeEqual } from 'node:crypto';

/** The fields of a Midtrans HTTP notification this API relies on. */
export type MidtransNotification = {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_id: string;
  transaction_status: string;
};

const REQUIRED_FIELDS = [
  'order_id',
  'status_code',
  'gross_amount',
  'signature_key',
  'transaction_id',
  'transaction_status',
] as const;

/**
 * Midtrans sends many more fields than we use, so the webhook body is checked
 * here by hand instead of by a whitelisting DTO, which would reject it.
 */
export function parseNotification(body: unknown): MidtransNotification | null {
  if (typeof body !== 'object' || body === null) {
    return null;
  }
  const record = body as Record<string, unknown>;
  const complete = REQUIRED_FIELDS.every(
    (field) => typeof record[field] === 'string' && record[field] !== '',
  );
  return complete ? (record as MidtransNotification) : null;
}

/**
 * signature_key = SHA512(order_id + status_code + gross_amount + Signature
 * Secret Key). Before 28 October 2026 Midtrans used the server key here.
 */
export function expectedSignature(
  n: Pick<MidtransNotification, 'order_id' | 'status_code' | 'gross_amount'>,
  signatureKey: string,
): string {
  return createHash('sha512')
    .update(n.order_id + n.status_code + n.gross_amount + signatureKey)
    .digest('hex');
}

/**
 * True when the signature matches any accepted key (more than one only while
 * rotating). Constant-time compare, so timing does not leak the signature.
 */
export function hasValidSignature(
  n: MidtransNotification,
  signatureKeys: readonly string[],
): boolean {
  const actual = Buffer.from(n.signature_key);
  return signatureKeys.some((key) => {
    const expected = Buffer.from(expectedSignature(n, key));
    return (
      expected.length === actual.length && timingSafeEqual(expected, actual)
    );
  });
}

/** Midtrans sends amounts as strings like "195000.00"; ours are whole rupiah. */
export function amountMatches(
  midtransAmount: string,
  totalIdr: number,
): boolean {
  return Number(midtransAmount) === totalIdr;
}
