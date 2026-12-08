import { WebRoute } from '@kandang-pring/shared';
import { useCart } from '../../cart/use-cart';
import { HomeSection, sectionHref } from '../../content/home-sections';
import { Bar } from '../atoms/Bar';
import { Container } from '../atoms/Container';
import { CounterBadge } from '../atoms/CounterBadge';
import { Icon } from '../atoms/Icon';
import { Link } from '../atoms/Link';
import { Logo } from '../atoms/Logo';
import { NavItem } from '../atoms/NavItem';
import { Stack } from '../atoms/Stack';

/** Home sections linked from the desktop bar, after "Produk". */
const SECTION_LINKS = [
  { section: HomeSection.Breeders, label: 'Untuk Peternak' },
  { section: HomeSection.HowToOrder, label: 'Cara Pesan' },
  { section: HomeSection.Location, label: 'Lokasi' },
] as const;

/**
 * The Stitch top bar. Phones: logo, "Produk" and the cart. From lg up the
 * section links and the "Pesan Sekarang" button join them.
 */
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
            <Logo tagline />
          </Link>
          <Stack
            as="nav"
            direction="row"
            gap="lg"
            align="center"
            aria-label="Utama"
          >
            <NavItem to={WebRoute.Catalog}>Produk</NavItem>
            <Stack direction="row" gap="lg" visible="lgUp">
              {SECTION_LINKS.map(({ section, label }) => (
                <Link
                  key={section}
                  look={{ appearance: 'nav' }}
                  href={sectionHref(section)}
                >
                  {label}
                </Link>
              ))}
            </Stack>
            <Link
              look={{ appearance: 'icon' }}
              to={WebRoute.Cart}
              aria-label={`Keranjang, ${count} barang`}
            >
              <Icon name="cart" size="lg" />
              <CounterBadge count={count} />
            </Link>
            <Stack direction="row" visible="lgUp">
              <Link
                look={{ appearance: 'button', size: 'sm' }}
                to={WebRoute.Catalog}
              >
                Pesan Sekarang
              </Link>
            </Stack>
          </Stack>
        </Stack>
      </Container>
    </Bar>
  );
}
