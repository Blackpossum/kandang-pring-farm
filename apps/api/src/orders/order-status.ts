import { OrderStatus } from '../generated/prisma/enums.js';

/**
 * The order state machine, the only place that knows which status changes are
 * allowed. Used by the Midtrans webhook, the expiry job and admin cancel.
 *
 *   PENDING_PAYMENT -> PAID                  (payment settled)
 *   PENDING_PAYMENT -> EXPIRED | CANCELLED   (releases reserved stock)
 *   PAID, EXPIRED, CANCELLED are final: no going backwards.
 *
 * One exception concerns money: a payment for an order we already closed
 * (EXPIRED or CANCELLED) keeps the status but flags the order for a human,
 * who refunds or fulfils it by hand.
 */
export type StatusDecision =
  | { action: 'apply'; to: OrderStatus; releaseStock: boolean }
  | { action: 'flagForReview' }
  | { action: 'ignore' };

const CLOSED_WITHOUT_PAYMENT: OrderStatus[] = [
  OrderStatus.EXPIRED,
  OrderStatus.CANCELLED,
];

export function decideTransition(
  current: OrderStatus,
  target: OrderStatus,
): StatusDecision {
  if (current === OrderStatus.PENDING_PAYMENT && target !== current) {
    return {
      action: 'apply',
      to: target,
      releaseStock: target !== OrderStatus.PAID,
    };
  }
  if (target === OrderStatus.PAID && CLOSED_WITHOUT_PAYMENT.includes(current)) {
    return { action: 'flagForReview' };
  }
  return { action: 'ignore' };
}
