import type { OrderDto } from '@kandang-pring/shared';
import { formatDateTime } from '../../lib/format';
import { buttonClasses } from '../atoms/button-styles';
import { Illustration, type IllustrationName } from '../atoms/Illustration';
import { Price } from '../atoms/Price';
import { StatusBadge } from '../molecules/StatusBadge';

const COPY: Record<
  OrderDto['status'],
  { art: IllustrationName; title: string; body: string }
> = {
  PENDING_PAYMENT: {
    art: 'orderReceived',
    title: 'Menunggu pembayaran',
    body: 'Halaman ini diperbarui otomatis begitu pembayaran kami terima.',
  },
  PAID: {
    art: 'freshHarvest',
    title: 'Pembayaran diterima',
    body: 'Terima kasih! Kami siapkan pesananmu dan mengabari lewat WhatsApp.',
  },
  EXPIRED: {
    art: 'outOfStock',
    title: 'Waktu bayar habis',
    body: 'Pesanan ini kedaluwarsa dan stoknya sudah kami kembalikan. Silakan pesan ulang.',
  },
  CANCELLED: {
    art: 'outOfStock',
    title: 'Pesanan dibatalkan',
    body: 'Pembayaran tidak berhasil atau pesanan dibatalkan. Silakan pesan ulang.',
  },
};

export function OrderStatusCard({ order }: { order: OrderDto }) {
  const copy = COPY[order.status];
  return (
    <article className="flex flex-col gap-6 rounded-photo bg-surface p-6 shadow-card md:p-8">
      <div className="flex flex-col items-start gap-4 md:flex-row md:items-center">
        <Illustration
          name={copy.art}
          className="w-32 shrink-0 rounded-card bg-cream"
        />
        <div className="flex flex-col items-start gap-2" aria-live="polite">
          <StatusBadge status={order.status} />
          <h1 className="font-display text-section-mobile font-extrabold text-ink md:text-section-desktop">
            {copy.title}
          </h1>
          <p className="text-muted">{copy.body}</p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted">Kode pesanan</dt>
        <dd className="font-bold text-ink tabular-nums">{order.code}</dd>
        <dt className="text-muted">Atas nama</dt>
        <dd className="font-semibold text-ink">{order.customerName}</dd>
        <dt className="text-muted">Pengambilan</dt>
        <dd className="font-semibold text-ink">
          {order.deliveryMethod === 'PICKUP' ? 'Ambil di kandang' : 'Diantar'}
        </dd>
        {order.status === 'PENDING_PAYMENT' ? (
          <>
            <dt className="text-muted">Bayar sebelum</dt>
            <dd className="font-semibold text-ink">
              {formatDateTime(order.expiresAt)}
            </dd>
          </>
        ) : null}
        {order.paidAt ? (
          <>
            <dt className="text-muted">Dibayar</dt>
            <dd className="font-semibold text-ink">
              {formatDateTime(order.paidAt)}
            </dd>
          </>
        ) : null}
      </dl>

      <ul className="flex flex-col gap-2 border-t border-soft-border pt-4 text-sm">
        {order.items.map((item) => (
          <li key={item.productName} className="flex justify-between gap-3">
            <span className="text-muted">
              {item.productName} × {item.qty} {item.unit}
            </span>
            <Price amount={item.unitPriceIdr * item.qty} size="sm" />
          </li>
        ))}
        <li className="flex items-baseline justify-between gap-3 border-t border-soft-border pt-3">
          <span className="font-bold text-ink">Total</span>
          <Price amount={order.totalIdr} size="lg" />
        </li>
      </ul>

      {order.paymentUrl ? (
        <a
          href={order.paymentUrl}
          className={buttonClasses('accent', 'md', 'w-full')}
        >
          Lanjutkan pembayaran
        </a>
      ) : null}
    </article>
  );
}
