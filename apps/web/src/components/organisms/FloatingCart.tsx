import { WebRoute } from '@kandang-pring/shared';
import { useCartView } from '../../cart/use-cart-view';
import { useCart } from '../../cart/use-cart';
import { formatRupiah } from '../../lib/format';
import { CounterBadge } from '../atoms/CounterBadge';
import { Floating } from '../atoms/Floating';
import { Link } from '../atoms/Link';
import { Text } from '../atoms/Text';

/**
 * The bamboo pill that follows the shopper on product pages once the cart
 * has something in it: "2 produk · Rp93.000 · Lanjut".
 */
export function FloatingCart() {
  const { count } = useCart();
  const { rows, subtotalIdr } = useCartView();
  // Not `count`: it is known before the products (and so the prices) are.
  if (rows.length === 0) return null;
  return (
    <Floating>
      <Link
        look={{ appearance: 'button', variant: 'floating' }}
        to={WebRoute.Cart}
      >
        <CounterBadge count={count} placement="inline" />
        <Text as="span" size="inherit" tone="inherit" weight="inherit" numeric>
          {rows.length} produk · {formatRupiah(subtotalIdr)} · Lanjut
        </Text>
      </Link>
    </Floating>
  );
}
