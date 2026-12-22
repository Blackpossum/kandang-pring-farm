import { OrderStatus } from '@kandang-pring/shared';
import type { BadgeTone } from '../components/atoms/Badge';
import type { IllustrationName } from '../components/atoms/Illustration';

type StatusContent = {
  badge: { tone: BadgeTone; label: string };
  art: IllustrationName;
  title: string;
  body: string;
};

/** Everything the storefront says about an order status, per the Stitch status standard. */
export const ORDER_STATUS_CONTENT: Record<OrderStatus, StatusContent> = {
  [OrderStatus.PendingPayment]: {
    badge: { tone: 'pending', label: 'Menunggu bayar' },
    art: 'orderReceived',
    title: 'Menunggu pembayaran',
    body: 'Halaman ini diperbarui otomatis begitu pembayaran kami terima.',
  },
  [OrderStatus.Paid]: {
    badge: { tone: 'success', label: 'Dibayar' },
    art: 'freshHarvest',
    title: 'Pembayaran diterima',
    body: 'Terima kasih! Kami siapkan pesananmu dan mengabari lewat WhatsApp.',
  },
  [OrderStatus.Expired]: {
    badge: { tone: 'danger', label: 'Kedaluwarsa' },
    art: 'outOfStock',
    title: 'Waktu bayar habis',
    body: 'Pesanan ini kedaluwarsa dan stoknya sudah kami kembalikan. Silakan pesan ulang.',
  },
  [OrderStatus.Cancelled]: {
    badge: { tone: 'fatal', label: 'Dibatalkan' },
    art: 'outOfStock',
    title: 'Pesanan dibatalkan',
    body: 'Pembayaran tidak berhasil atau pesanan dibatalkan. Silakan pesan ulang.',
  },
};
