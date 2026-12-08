import type { CreateOrderRequest } from '@kandang-pring/shared';
import { type FormEvent, useState } from 'react';
import {
  type CheckoutErrors,
  type CheckoutFields,
  validateCheckout,
} from '../../lib/checkout-validation';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';
import { TextArea } from '../atoms/TextArea';
import { ChoiceCard } from '../molecules/ChoiceCard';
import { FormField } from '../molecules/FormField';

type CheckoutFormProps = {
  items: CreateOrderRequest['items'];
  submitting: boolean;
  disabled: boolean;
  onSubmit: (order: CreateOrderRequest) => void;
};

const EMPTY: CheckoutFields = {
  customerName: '',
  phone: '',
  email: '',
  deliveryMethod: 'PICKUP',
  address: '',
};

/** Contact and delivery details. Sends ids and quantities only, never prices. */
export function CheckoutForm({
  items,
  submitting,
  disabled,
  onSubmit,
}: CheckoutFormProps) {
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState<CheckoutErrors>({});

  const set = <K extends keyof CheckoutFields>(
    key: K,
    value: CheckoutFields[K],
  ) => setFields((current) => ({ ...current, [key]: value }));

  const errorProps = (key: keyof CheckoutFields) =>
    errors[key]
      ? { 'aria-invalid': true, 'aria-describedby': `${key}-error` }
      : {};

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateCheckout(fields);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const email = fields.email.trim();
    onSubmit({
      customerName: fields.customerName.trim(),
      phone: fields.phone.trim(),
      ...(email ? { email } : {}),
      deliveryMethod: fields.deliveryMethod,
      ...(fields.deliveryMethod === 'DELIVERY'
        ? { address: fields.address.trim() }
        : {}),
      items,
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <FormField
        label="Nama"
        htmlFor="customerName"
        error={errors.customerName}
      >
        <Input
          id="customerName"
          autoComplete="name"
          maxLength={100}
          value={fields.customerName}
          onChange={(event) => set('customerName', event.target.value)}
          {...errorProps('customerName')}
        />
      </FormField>
      <FormField
        label="Nomor HP (WhatsApp)"
        htmlFor="phone"
        hint="Dipakai untuk konfirmasi dan untuk melihat status pesanan."
        error={errors.phone}
      >
        <Input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="081234567890"
          maxLength={20}
          value={fields.phone}
          onChange={(event) => set('phone', event.target.value)}
          {...errorProps('phone')}
        />
      </FormField>
      <FormField label="Email (opsional)" htmlFor="email" error={errors.email}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          value={fields.email}
          onChange={(event) => set('email', event.target.value)}
          {...errorProps('email')}
        />
      </FormField>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1.5 text-sm font-bold text-ink">
          Cara terima pesanan
        </legend>
        <ChoiceCard
          name="deliveryMethod"
          value="PICKUP"
          checked={fields.deliveryMethod === 'PICKUP'}
          onChange={() => set('deliveryMethod', 'PICKUP')}
          title="Ambil di kandang"
          description="Gratis, di Boyolali. Kami kabari lewat WhatsApp saat siap."
          illustration="pickup"
        />
        <ChoiceCard
          name="deliveryMethod"
          value="DELIVERY"
          checked={fields.deliveryMethod === 'DELIVERY'}
          onChange={() => set('deliveryMethod', 'DELIVERY')}
          title="Diantar"
          description="Boyolali dan Solo. Ongkir dikonfirmasi lewat WhatsApp."
          illustration="delivery"
        />
      </fieldset>

      {fields.deliveryMethod === 'DELIVERY' ? (
        <FormField
          label="Alamat pengantaran"
          htmlFor="address"
          error={errors.address}
        >
          <TextArea
            id="address"
            autoComplete="street-address"
            maxLength={500}
            value={fields.address}
            onChange={(event) => set('address', event.target.value)}
            {...errorProps('address')}
          />
        </FormField>
      ) : null}

      <Button
        type="submit"
        variant="accent"
        disabled={disabled || submitting}
        className="w-full"
      >
        {submitting ? 'Membuat pesanan...' : 'Bayar sekarang'}
      </Button>
    </form>
  );
}
