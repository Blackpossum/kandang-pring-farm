import { OrderStatus } from '../generated/prisma/enums.js';
import { decideTransition } from './order-status.js';

const { PENDING_PAYMENT, PAID, EXPIRED, CANCELLED } = OrderStatus;

describe('decideTransition', () => {
  it('pays a pending order without releasing stock', () => {
    expect(decideTransition(PENDING_PAYMENT, PAID)).toEqual({
      action: 'apply',
      to: PAID,
      releaseStock: false,
    });
  });

  it.each([EXPIRED, CANCELLED])(
    'closes a pending order as %s and releases stock',
    (to) => {
      expect(decideTransition(PENDING_PAYMENT, to)).toEqual({
        action: 'apply',
        to,
        releaseStock: true,
      });
    },
  );

  it.each([EXPIRED, CANCELLED])(
    'flags a payment on a %s order for review',
    (from) => {
      expect(decideTransition(from, PAID)).toEqual({ action: 'flagForReview' });
    },
  );

  it.each([
    [PAID, EXPIRED],
    [PAID, CANCELLED],
    [PAID, PAID],
    [EXPIRED, CANCELLED],
    [CANCELLED, EXPIRED],
    [PENDING_PAYMENT, PENDING_PAYMENT],
  ])('ignores %s -> %s (no going backwards)', (from, to) => {
    expect(decideTransition(from, to)).toEqual({ action: 'ignore' });
  });
});
