import { ButtonLink } from '../components/atoms/ButtonLink';
import { Illustration } from '../components/atoms/Illustration';
import { usePageTitle } from './use-page-title';

export function NotFoundPage() {
  usePageTitle('Halaman tidak ditemukan');
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-16 text-center">
      <Illustration name="outOfStock" className="w-48" />
      <h1 className="font-display text-section-mobile font-extrabold text-ink">
        Halaman tidak ditemukan
      </h1>
      <p className="text-muted">
        Mungkin ayamnya kabur. Coba kembali ke beranda.
      </p>
      <ButtonLink to="/">Ke beranda</ButtonLink>
    </div>
  );
}
