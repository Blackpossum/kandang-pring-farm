import { formatOrderCode } from './order-code.js';

describe('formatOrderCode', () => {
  it('pads the sequence to 4 digits', () => {
    expect(formatOrderCode(new Date('2026-12-08T03:00:00Z'), 7)).toBe(
      'KP-20261208-0007',
    );
  });

  it('dates the code in WIB, not UTC', () => {
    // 18:30 UTC on Dec 8 is 01:30 WIB on Dec 9.
    expect(formatOrderCode(new Date('2026-12-08T18:30:00Z'), 1)).toBe(
      'KP-20261209-0001',
    );
  });

  it('keeps growing past 9999 instead of wrapping', () => {
    expect(formatOrderCode(new Date('2026-12-08T03:00:00Z'), 12345)).toBe(
      'KP-20261208-12345',
    );
  });
});
