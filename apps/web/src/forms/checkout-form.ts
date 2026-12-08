import {
  type CreateOrderRequest,
  DeliveryMethod,
  EMAIL_PATTERN,
  FieldLimit,
  type OrderItemInput,
  PhoneFormat,
  ValidationMessage,
  isMobilePhone,
} from '@kandang-pring/shared';
import { type FieldConfig, type FormErrors, FormFieldType } from './form-types';

export type CheckoutValues = {
  customerName: string;
  phone: string;
  email: string;
  deliveryMethod: DeliveryMethod;
  address: string;
};

export const CHECKOUT_INITIAL_VALUES: CheckoutValues = {
  customerName: '',
  phone: '',
  email: '',
  deliveryMethod: DeliveryMethod.Pickup,
  address: '',
};

const isDelivery = (values: CheckoutValues) =>
  values.deliveryMethod === DeliveryMethod.Delivery;

/** The checkout form, described as data; FormGenerator draws it. */
export const CHECKOUT_FIELDS: FieldConfig<CheckoutValues>[] = [
  {
    type: FormFieldType.Text,
    name: 'customerName',
    section: 'Data pemesan',
    label: 'Nama',
    autoComplete: 'name',
    maxLength: FieldLimit.CustomerNameMax,
  },
  {
    type: FormFieldType.Tel,
    name: 'phone',
    section: 'Data pemesan',
    label: 'Nomor HP (WhatsApp)',
    hint: 'Dipakai untuk konfirmasi dan untuk melihat status pesanan.',
    autoComplete: 'tel',
    placeholder: PhoneFormat.Example,
    maxLength: FieldLimit.PhoneMax,
  },
  {
    type: FormFieldType.Email,
    name: 'email',
    section: 'Data pemesan',
    label: 'Email (opsional)',
    autoComplete: 'email',
    maxLength: FieldLimit.EmailMax,
  },
  {
    type: FormFieldType.ChoiceCards,
    name: 'deliveryMethod',
    section: 'Cara terima',
    label: 'Cara terima pesanan',
    options: [
      {
        value: DeliveryMethod.Pickup,
        title: 'Ambil di kandang',
        description:
          'Gratis, di Boyolali. Kami kabari lewat WhatsApp saat siap.',
        illustration: 'pickup',
      },
      {
        value: DeliveryMethod.Delivery,
        title: 'Diantar',
        description: 'Boyolali dan Solo. Ongkir dikonfirmasi lewat WhatsApp.',
        illustration: 'delivery',
      },
    ],
  },
  {
    type: FormFieldType.TextArea,
    name: 'address',
    section: 'Cara terima',
    label: 'Alamat pengantaran',
    autoComplete: 'street-address',
    maxLength: FieldLimit.AddressMax,
    visibleWhen: isDelivery,
  },
];

/**
 * Early feedback only, with the shared rules. The API validates everything
 * again and is the authority.
 */
export function validateCheckout(
  values: CheckoutValues,
): FormErrors<CheckoutValues> {
  const errors: FormErrors<CheckoutValues> = {};
  const name = values.customerName.trim();
  if (
    name.length < FieldLimit.CustomerNameMin ||
    name.length > FieldLimit.CustomerNameMax
  ) {
    errors.customerName = `Isi nama, minimal ${FieldLimit.CustomerNameMin} huruf.`;
  }
  if (!isMobilePhone(values.phone)) {
    errors.phone = ValidationMessage.InvalidPhone;
  }
  const email = values.email.trim();
  if (email && !EMAIL_PATTERN.test(email)) {
    errors.email = 'Format email tidak valid.';
  }
  if (isDelivery(values) && !values.address.trim()) {
    errors.address = 'Isi alamat pengantaran.';
  }
  return errors;
}

/** Form values to the API request: trimmed, optional fields left out when empty. */
export function toCreateOrderRequest(
  values: CheckoutValues,
  items: OrderItemInput[],
): CreateOrderRequest {
  const email = values.email.trim();
  return {
    customerName: values.customerName.trim(),
    phone: values.phone.trim(),
    ...(email ? { email } : {}),
    deliveryMethod: values.deliveryMethod,
    ...(isDelivery(values) ? { address: values.address.trim() } : {}),
    items,
  };
}
