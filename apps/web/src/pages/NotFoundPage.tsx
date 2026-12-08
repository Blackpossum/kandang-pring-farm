import { WebRoute } from '@kandang-pring/shared';
import { Heading } from '../components/atoms/Heading';
import { Link } from '../components/atoms/Link';
import { EmptyState } from '../components/molecules/EmptyState';
import { usePageTitle } from './use-page-title';

export function NotFoundPage() {
  usePageTitle('Halaman tidak ditemukan');
  return (
    <EmptyState
      illustration="outOfStock"
      title={
        <Heading level={1} size="section">
          Halaman tidak ditemukan
        </Heading>
      }
      message="Mungkin ayamnya kabur. Coba kembali ke beranda."
      action={
        <Link look={{ appearance: 'button' }} to={WebRoute.Home}>
          Ke beranda
        </Link>
      }
    />
  );
}
