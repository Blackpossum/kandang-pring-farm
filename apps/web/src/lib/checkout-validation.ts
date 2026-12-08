import type { DeliveryMethod } from '@kandang-pring/shared';

export type CheckoutFields = {
  customerName: string;
  phone: string;
  email: string;
  deliveryMethod: DeliveryMethod;
  address: string;
};

export type CheckoutErrors = Partial<Record<keyof CheckoutFields, string>>;

/** Same rule as the API's normalizePhone: 0812..., 62812... or +62 812-... */
const PHONE = /^(\+62|62|0)8\d{7,11}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Early feedback only. The API validates everything again and is the
 * authority; this just saves a round trip for obvious typos.
 */
export function validateCheckout(fields: CheckoutFields): CheckoutErrors {
  const errors: CheckoutErrors = {};
  const name = fields.customerName.trim();
  if (name.length < 2 || name.length > 100) {
    errors.customerName = 'Isi nama, minimal 2 huruf.';
  }
  if (!PHONE.test(fields.phone.replace(/[\s-]/g, ''))) {
    errors.phone = 'Nomor HP tidak valid, contoh: 081234567890';
  }
  if (fields.email.trim() && !EMAIL.test(fields.email.trim())) {
    errors.email = 'Format email tidak valid.';
  }
  if (fields.deliveryMethod === 'DELIVERY' && !fields.address.trim()) {
    errors.address = 'Isi alamat pengantaran.';
  }
  return errors;
}
