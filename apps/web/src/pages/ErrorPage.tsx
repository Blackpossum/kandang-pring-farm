import { WebRoute } from '@kandang-pring/shared';
import { Heading } from '../components/atoms/Heading';
import { Link } from '../components/atoms/Link';
import { EmptyState } from '../components/molecules/EmptyState';

/** Route error boundary: a calm message instead of React Router's developer screen. */
export function ErrorPage() {
  return (
    <EmptyState
      illustration="outOfStock"
      title={
        <Heading level={1} size="section">
          Ada yang tidak beres
        </Heading>
      }
      message="Halaman ini gagal dimuat. Muat ulang atau kembali ke beranda."
      action={
        <Link look={{ appearance: 'button' }} href={WebRoute.Home}>
          Ke beranda
        </Link>
      }
    />
  );
}
