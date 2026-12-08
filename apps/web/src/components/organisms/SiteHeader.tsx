import { WebRoute } from '@kandang-pring/shared';
import { useCart } from '../../cart/use-cart';
import { Bar } from '../atoms/Bar';
import { Container } from '../atoms/Container';
import { CounterBadge } from '../atoms/CounterBadge';
import { Icon } from '../atoms/Icon';
import { Link } from '../atoms/Link';
import { Logo } from '../atoms/Logo';
import { NavItem } from '../atoms/NavItem';
import { Stack } from '../atoms/Stack';

export function SiteHeader() {
  const { count } = useCart();
  return (
    <Bar as="header" tone="surface" sticky>
      <Container spacing="bar">
        <Stack direction="row" justify="between" align="center">
          <Link
            look={{ appearance: 'subtle' }}
            to={WebRoute.Home}
            aria-label="Kandang Pring, beranda"
          >
            <Logo />
          </Link>
          <Stack
            as="nav"
            direction="row"
            gap="xs"
            align="center"
            aria-label="Utama"
          >
            <NavItem to={WebRoute.Catalog}>Produk</NavItem>
            <Link
              look={{ appearance: 'icon' }}
              to={WebRoute.Cart}
              aria-label={`Keranjang, ${count} barang`}
            >
              <Icon name="cart" size="lg" />
              <CounterBadge count={count} />
            </Link>
          </Stack>
        </Stack>
      </Container>
    </Bar>
  );
}
