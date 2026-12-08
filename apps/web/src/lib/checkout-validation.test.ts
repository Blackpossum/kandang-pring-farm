import { describe, expect, it } from 'vitest';
import { type CheckoutFields, validateCheckout } from './checkout-validation';

const valid: CheckoutFields = {
  customerName: 'Bu Sri',
  phone: '0812-3456-7890',
  email: '',
  deliveryMethod: 'PICKUP',
  address: '',
};

describe('validateCheckout', () => {
  it('accepts a valid pickup order', () => {
    expect(validateCheckout(valid)).toEqual({});
  });

  it.each(['081234567890', '6281234567890', '+62 812 3456 7890'])(
    'accepts phone %s',
    (phone) => {
      expect(validateCheckout({ ...valid, phone }).phone).toBeUndefined();
    },
  );

  it.each(['12345', '0212345678', '08123'])('rejects phone %s', (phone) => {
    expect(validateCheckout({ ...valid, phone }).phone).toBeDefined();
  });

  it('requires an address for delivery', () => {
    expect(
      validateCheckout({ ...valid, deliveryMethod: 'DELIVERY' }).address,
    ).toBeDefined();
  });

  it('rejects a malformed optional email', () => {
    expect(validateCheckout({ ...valid, email: 'sri@' }).email).toBeDefined();
  });
});
