import delivery from '../../assets/illustrations/delivery.svg';
import emptyCart from '../../assets/illustrations/empty-cart.svg';
import freshHarvest from '../../assets/illustrations/fresh-harvest.svg';
import orderReceived from '../../assets/illustrations/order-received.svg';
import outOfStock from '../../assets/illustrations/out-of-stock.svg';
import pickup from '../../assets/illustrations/pickup.svg';
import { cx } from '../../lib/cx';

/** Spot illustrations from the Stitch "Ruas Bambu & Kandang" set. */
const SOURCES = {
  delivery,
  emptyCart,
  freshHarvest,
  orderReceived,
  outOfStock,
  pickup,
} as const;
export type IllustrationName = keyof typeof SOURCES;

const SIZE = {
  thumb: 'w-20',
  sm: 'w-32',
  md: 'w-40',
} as const;

type IllustrationProps = {
  name: IllustrationName;
  size?: keyof typeof SIZE;
  /** On a rounded cream tile, as in list rows and option cards. */
  framed?: boolean;
  /** Centered in a large cream box (empty cart, Stitch state 2). */
  boxed?: boolean;
  /** Gentle pulse while something loads. */
  pulsing?: boolean;
};

/** Decorative: the text beside it says the same. */
export function Illustration({
  name,
  size = 'md',
  framed = false,
  boxed = false,
  pulsing = false,
}: IllustrationProps) {
  return (
    <img
      src={SOURCES[name]}
      alt=""
      width={220}
      height={180}
      className={cx(
        'shrink-0',
        SIZE[size],
        framed && 'rounded-input bg-cream',
        boxed && 'h-40 w-48 rounded-2xl bg-cream object-contain p-3',
        pulsing && 'animate-pulse',
      )}
    />
  );
}
