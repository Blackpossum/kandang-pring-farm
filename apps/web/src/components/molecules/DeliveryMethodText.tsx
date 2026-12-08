import {
  DELIVERY_METHOD_LABELS,
  type DeliveryMethod,
} from '@kandang-pring/shared';

/** "Ambil di kandang" or "Diantar", wherever a delivery method is shown. */
export function DeliveryMethodText({ method }: { method: DeliveryMethod }) {
  return <>{DELIVERY_METHOD_LABELS[method]}</>;
}
