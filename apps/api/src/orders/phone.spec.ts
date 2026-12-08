import { InvalidPhoneError } from './orders.errors.js';
import { normalizePhone } from './phone.js';

describe('normalizePhone', () => {
  it.each([
    '081234567890',
    '6281234567890',
    '+6281234567890',
    '+62 812-3456-7890',
    ' 0812 3456 7890 ',
  ])('normalizes %j to +62 form', (raw) => {
    expect(normalizePhone(raw)).toBe('+6281234567890');
  });

  it.each([
    '',
    '12345',
    '0212345678',
    '+1 555 123 4567',
    '08abc',
    '0812345678901234',
  ])('rejects %j', (raw) => {
    expect(() => normalizePhone(raw)).toThrow(InvalidPhoneError);
  });
});
