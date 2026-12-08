import { Link, NavLink } from 'react-router';
import { useCart } from '../../cart/use-cart';
import { Logo } from '../atoms/Logo';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `min-h-11 inline-flex items-center rounded-pill px-4 font-semibold ${isActive ? 'bg-cream text-bamboo' : 'text-ink hover:bg-cream'}`;

export function SiteHeader() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-soft-border bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 md:h-18 md:px-8">
        <Link
          to="/"
          className="flex min-h-12 items-center"
          aria-label="Kandang Pring, beranda"
        >
          <Logo />
        </Link>
        <nav aria-label="Utama" className="flex items-center gap-1">
          <NavLink to="/produk" className={navClass}>
            Produk
          </NavLink>
          <Link
            to="/keranjang"
            aria-label={`Keranjang, ${count} barang`}
            className="relative flex size-12 items-center justify-center rounded-pill text-ink hover:bg-cream"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 4h2l2.4 10.2a1.5 1.5 0 0 0 1.5 1.1h8.4a1.5 1.5 0 0 0 1.5-1.1L21 7H6.2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9.5" cy="19.5" r="1.5" fill="currentColor" />
              <circle cx="17" cy="19.5" r="1.5" fill="currentColor" />
            </svg>
            {count > 0 ? (
              <span className="absolute top-1 right-0.5 flex size-5 items-center justify-center rounded-pill bg-lime text-xs font-bold text-ink tabular-nums">
                {count > 99 ? '99' : count}
              </span>
            ) : null}
          </Link>
        </nav>
      </div>
    </header>
  );
}
