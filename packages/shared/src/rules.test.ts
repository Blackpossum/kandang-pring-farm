import { describe, expect, it } from 'vitest';
import { StockLevel, stockLevel } from './stock.js';
import {
  compactPhone,
  isMobilePhone,
  toInternationalPhone,
} from './validation.js';

describe('stockLevel', () => {
  it.each([
    [0, StockLevel.Empty],
    [5, StockLevel.Limited],
    [6, StockLevel.Available],
  ])('stock %i is %s', (stock, level) => {
    expect(stockLevel(stock)).toBe(level);
  });
});

describe('isMobilePhone', () => {
  it.each(['081234567890', '6281234567890', '+62 812-3456-7890'])(
    'accepts %s',
    (phone) => {
      expect(isMobilePhone(phone)).toBe(true);
    },
  );

  it.each(['12345', '0212345678', '08123'])('rejects %s', (phone) => {
    expect(isMobilePhone(phone)).toBe(false);
  });
});

describe('toInternationalPhone', () => {
  it.each(['081234567890', '6281234567890', '+62 812-3456-7890'])(
    'turns %s into +6281234567890',
    (phone) => {
      expect(toInternationalPhone(compactPhone(phone))).toBe('+6281234567890');
    },
  );
});
