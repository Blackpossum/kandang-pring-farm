import { OrderStatus } from '../generated/prisma/enums.js';
import { orderStatusFor } from './midtrans-status.js';

describe('orderStatusFor', () => {
  it.each([
    ['settlement', undefined, OrderStatus.PAID],
    ['capture', 'accept', OrderStatus.PAID],
    ['capture', 'challenge', null],
    ['pending', undefined, null],
    ['expire', undefined, OrderStatus.EXPIRED],
    ['cancel', undefined, OrderStatus.CANCELLED],
    ['deny', undefined, OrderStatus.CANCELLED],
    ['failure', undefined, OrderStatus.CANCELLED],
    ['refund', undefined, null],
  ])('%s (fraud %s) -> %s', (status, fraud, expected) => {
    expect(orderStatusFor(status, fraud)).toBe(expected);
  });
});
