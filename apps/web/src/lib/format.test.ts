import { describe, expect, it } from 'vitest';
import { stockLevel } from './catalog';
import { formatDateTime, formatRupiah } from './format';

describe('formatRupiah', () => {
  it('uses Indonesian thousands separators without decimals', () => {
    expect(formatRupiah(65_000)).toBe('Rp65.000');
    expect(formatRupiah(1_200_000)).toBe('Rp1.200.000');
  });
});

describe('stockLevel', () => {
  it('maps stock to the badge levels', () => {
    expect(stockLevel(0)).toBe('empty');
    expect(stockLevel(5)).toBe('limited');
    expect(stockLevel(6)).toBe('available');
  });
});

describe('formatDateTime', () => {
  it('shows farm time (WIB) with its label', () => {
    expect(formatDateTime('2026-12-08T08:16:00.000Z')).toMatch(
      /8 Des.*15\.16 WIB$/,
    );
  });
});
