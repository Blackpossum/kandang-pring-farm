import businessPartner from '../../assets/illustrations/business-partner.svg';
import delivery from '../../assets/illustrations/delivery.svg';
import docChicks from '../../assets/illustrations/doc-chicks.svg';
import emptyCart from '../../assets/illustrations/empty-cart.svg';
import freshHarvest from '../../assets/illustrations/fresh-harvest.svg';
import orderReceived from '../../assets/illustrations/order-received.svg';
import outOfStock from '../../assets/illustrations/out-of-stock.svg';
import pickup from '../../assets/illustrations/pickup.svg';
import whatsapp from '../../assets/illustrations/whatsapp.svg';
import { cx } from '../../lib/cx';

/** Spot illustrations from the Stitch "Ruas Bambu & Kandang" set. */
const SOURCES = {
  businessPartner,
  delivery,
  docChicks,
  emptyCart,
  freshHarvest,
  orderReceived,
  outOfStock,
  pickup,
  whatsapp,
} as const;
export type IllustrationName = keyof typeof SOURCES;

const SIZE = {
  thumb: 'w-20',
  sm: 'w-32',
  md: 'w-40',
  lg: 'w-48',
  /** Fills most of its container (card media, hero tile). */
  fill: 'w-4/5',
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
  /** Empty (decorative) by default; pass it when the picture carries meaning. */
  alt?: string;
};

export function Illustration({
  name,
  size = 'md',
  framed = false,
  boxed = false,
  pulsing = false,
  alt = '',
}: IllustrationProps) {
  return (
    <img
      src={SOURCES[name]}
      alt={alt}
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
