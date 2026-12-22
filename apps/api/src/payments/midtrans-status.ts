import { OrderStatus } from '../generated/prisma/enums.js';

/**
 * What a verified Midtrans transaction status means for our order, or null
 * when it means "no change" (pending, a card under fraud review, refunds).
 * The order state machine (orders/order-status.ts) then decides whether the
 * change is allowed.
 */
export function orderStatusFor(
  transactionStatus: string,
  fraudStatus: string | undefined,
): OrderStatus | null {
  switch (transactionStatus) {
    case 'settlement':
      return OrderStatus.PAID;
    case 'capture':
      return fraudStatus === 'accept' ? OrderStatus.PAID : null;
    case 'expire':
      return OrderStatus.EXPIRED;
    case 'cancel':
    case 'deny':
    case 'failure':
      return OrderStatus.CANCELLED;
    default:
      return null;
  }
}
