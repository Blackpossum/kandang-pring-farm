import type { CreateOrderRequest, OrderItemInput } from '@kandang-pring/shared';
import {
  CHECKOUT_FIELDS,
  CHECKOUT_INITIAL_VALUES,
  type CheckoutValues,
  toCreateOrderRequest,
  validateCheckout,
} from '../../forms/checkout-form';
import { useForm } from '../../forms/use-form';
import { Button } from '../atoms/Button';
import { FormGenerator } from './FormGenerator';

type CheckoutFormProps = {
  items: OrderItemInput[];
  submitting: boolean;
  disabled: boolean;
  onSubmit: (order: CreateOrderRequest) => void;
};

/** Contact and delivery details. Sends ids and quantities only, never prices. */
export function CheckoutForm({
  items,
  submitting,
  disabled,
  onSubmit,
}: CheckoutFormProps) {
  function handleValid(values: CheckoutValues) {
    onSubmit(toCreateOrderRequest(values, items));
  }
  const form = useForm({
    initialValues: CHECKOUT_INITIAL_VALUES,
    validate: validateCheckout,
    onValid: handleValid,
  });

  return (
    <FormGenerator
      fields={CHECKOUT_FIELDS}
      form={form}
      footer={
        <Button
          type="submit"
          variant="accent"
          fullWidth
          disabled={disabled || submitting}
        >
          {submitting ? 'Membuat pesanan...' : 'Bayar sekarang'}
        </Button>
      }
    />
  );
}
