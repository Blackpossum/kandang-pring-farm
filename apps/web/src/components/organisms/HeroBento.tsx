import type { ProductDto } from '@kandang-pring/shared';
import { Link } from 'react-router';
import { ButtonLink } from '../atoms/ButtonLink';
import { Illustration } from '../atoms/Illustration';
import { Price } from '../atoms/Price';
import { StockBadge } from '../molecules/StockBadge';

const tile = 'rounded-photo bg-surface p-5 shadow-card';

/**
 * The Stitch bento hero: one dark headline tile, the rest white. On mobile
 * the tiles stack; from md up they sit on the 12-column grid of the design.
 * Price and stock tiles show live API data, never hard-coded numbers.
 */
export function HeroBento({ products }: { products: ProductDto[] }) {
  const featured =
    products.find((product) => product.category === 'CARCASS') ?? products[0];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 pb-6 md:px-8 md:pt-10">
      <div className="grid gap-3 md:grid-cols-12 md:grid-rows-[240px_240px_auto] md:gap-4">
        <div className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-photo bg-bamboo p-6 text-surface shadow-card md:col-span-6 md:row-span-2 md:p-12">
          <div className="flex flex-col items-start gap-3">
            <span className="inline-flex items-center gap-2 rounded-pill bg-ink px-3 py-1 text-xs font-bold text-surface">
              <span
                className="size-2 rounded-full bg-lime"
                aria-hidden="true"
              />
              Langsung dari kandang di Boyolali
            </span>
            <h1 className="font-display text-hero-mobile font-extrabold text-surface md:text-[64px] md:leading-none">
              Ayam &amp; telur KUB,{' '}
              <span className="text-lime">segar dari kandang</span>.
            </h1>
            <p className="text-base font-medium text-surface/90 md:text-lg">
              Harga jelas, stok jujur, bisa diambil atau diantar.
            </p>
          </div>
          <ButtonLink to="/produk" variant="secondary" className="self-start">
            Lihat Produk <span aria-hidden="true">→</span>
          </ButtonLink>
        </div>

        <div className="hidden items-center justify-center overflow-hidden rounded-photo bg-cream shadow-card md:col-span-3 md:row-span-2 md:flex">
          <Illustration
            name="pickup"
            alt="Kandang bambu dengan ayam KUB"
            className="w-11/12"
          />
        </div>

        {featured ? (
          <Link
            to="/produk"
            className={`${tile} group flex flex-col items-start justify-between gap-3 md:col-span-3`}
          >
            <StockBadge stock={featured.stock} />
            <div>
              <p className="text-sm font-semibold text-muted group-hover:text-bamboo">
                {featured.name} →
              </p>
              <p className="mt-0.5">
                <Price amount={featured.priceIdr} size="lg" />{' '}
                <span className="text-sm font-semibold text-muted">
                  / {featured.unit}
                </span>
              </p>
            </div>
          </Link>
        ) : null}

        <div
          className={`${tile} flex flex-col gap-3 border border-soft-border md:col-span-3`}
        >
          <p className="inline-flex items-center gap-2 text-sm font-bold text-ink">
            <span
              className="size-2.5 animate-pulse rounded-full bg-bamboo"
              aria-hidden="true"
            />
            Stok hari ini
          </p>
          <ul className="flex flex-col gap-2">
            {products.slice(0, 3).map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="font-medium text-ink">{product.name}</span>
                <StockBadge stock={product.stock} />
              </li>
            ))}
          </ul>
        </div>

        <div className={`${tile} flex items-center gap-4 md:col-span-6`}>
          <Illustration
            name="delivery"
            className="w-20 shrink-0 rounded-input bg-cream"
          />
          <div>
            <p className="font-display text-xl leading-tight font-bold text-ink">
              Antar Boyolali &amp; Solo
            </p>
            <p className="text-sm font-medium text-muted">
              atau ambil langsung di kandang
            </p>
          </div>
        </div>

        <div className={`${tile} flex items-center gap-4 md:col-span-6`}>
          <Illustration
            name="orderReceived"
            className="w-20 shrink-0 rounded-input bg-cream"
          />
          <div>
            <p className="font-display text-xl leading-tight font-bold text-ink">
              QRIS · Transfer · E-wallet
            </p>
            <p className="text-sm font-medium text-muted">
              Dibayar aman lewat Midtrans
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
