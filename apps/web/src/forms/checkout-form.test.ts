import { DeliveryMethod } from '@kandang-pring/shared';
import { describe, expect, it } from 'vitest';
import {
  type CheckoutValues,
  toCreateOrderRequest,
  validateCheckout,
} from './checkout-form';

const valid: CheckoutValues = {
  customerName: 'Bu Sri',
  phone: '0812-3456-7890',
  email: '',
  deliveryMethod: DeliveryMethod.Pickup,
  address: '',
};

describe('validateCheckout', () => {
  it('accepts a valid pickup order', () => {
    expect(validateCheckout(valid)).toEqual({});
  });

  it('rejects a bad phone with the API wording', () => {
    expect(validateCheckout({ ...valid, phone: '0212345678' }).phone).toContain(
      '081234567890',
    );
  });

  it('requires an address for delivery', () => {
    expect(
      validateCheckout({ ...valid, deliveryMethod: DeliveryMethod.Delivery })
        .address,
    ).toBeDefined();
  });

  it('rejects a malformed optional email', () => {
    expect(validateCheckout({ ...valid, email: 'sri@' }).email).toBeDefined();
  });
});

describe('toCreateOrderRequest', () => {
  const items = [{ productId: 'a', qty: 2 }];

  it('leaves out empty optional fields and the address for pickup', () => {
    expect(
      toCreateOrderRequest({ ...valid, address: 'ignored' }, items),
    ).toEqual({
      customerName: 'Bu Sri',
      phone: '0812-3456-7890',
      deliveryMethod: DeliveryMethod.Pickup,
      items,
    });
  });

  it('sends the trimmed address for delivery', () => {
    const request = toCreateOrderRequest(
      {
        ...valid,
        deliveryMethod: DeliveryMethod.Delivery,
        address: '  Jl. Pandanaran 1 ',
      },
      items,
    );
    expect(request.address).toBe('Jl. Pandanaran 1');
  });
});
