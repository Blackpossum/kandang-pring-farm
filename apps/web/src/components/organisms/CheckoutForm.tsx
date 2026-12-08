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
import { Price } from '../atoms/Price';
import { Stack } from '../atoms/Stack';
import { StickyFooter } from '../atoms/StickyFooter';
import { Text } from '../atoms/Text';
import { FormGenerator } from './FormGenerator';

type CheckoutFormProps = {
  items: OrderItemInput[];
  /** Shown in the sticky bar; the server computes the real total. */
  subtotalIdr: number;
  submitting: boolean;
  disabled: boolean;
  onSubmit: (order: CreateOrderRequest) => void;
};

/** Contact and delivery details. Sends ids and quantities only, never prices. */
export function CheckoutForm({
  items,
  subtotalIdr,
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
        <StickyFooter>
          <Stack direction="row" justify="between" align="center" gap="lg">
            <Stack gap="none">
              <Text size="xs" tone="muted">
                Total
              </Text>
              <Price amount={subtotalIdr} />
            </Stack>
            <Button type="submit" disabled={disabled || submitting}>
              {submitting ? 'Membuat pesanan...' : 'Bayar sekarang'}
            </Button>
          </Stack>
        </StickyFooter>
      }
    />
  );
}
