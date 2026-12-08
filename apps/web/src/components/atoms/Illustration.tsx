import businessPartner from '../../assets/illustrations/business-partner.svg';
import delivery from '../../assets/illustrations/delivery.svg';
import docChicks from '../../assets/illustrations/doc-chicks.svg';
import emptyCart from '../../assets/illustrations/empty-cart.svg';
import freshHarvest from '../../assets/illustrations/fresh-harvest.svg';
import orderReceived from '../../assets/illustrations/order-received.svg';
import outOfStock from '../../assets/illustrations/out-of-stock.svg';
import pickup from '../../assets/illustrations/pickup.svg';
import whatsapp from '../../assets/illustrations/whatsapp.svg';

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

/** Decorative by default (empty alt); pass alt when it carries meaning. */
export function Illustration({
  name,
  alt = '',
  className = '',
}: {
  name: IllustrationName;
  alt?: string;
  className?: string;
}) {
  return (
    <img
      src={SOURCES[name]}
      alt={alt}
      width={220}
      height={180}
      className={className}
    />
  );
}
