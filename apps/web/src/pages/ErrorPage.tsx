import { ButtonLink } from '../components/atoms/ButtonLink';
import { Illustration } from '../components/atoms/Illustration';

/** Route error boundary: a calm message instead of React Router's developer screen. */
export function ErrorPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-16 text-center">
      <Illustration name="outOfStock" className="w-48" />
      <h1 className="font-display text-section-mobile font-extrabold text-ink">
        Ada yang tidak beres
      </h1>
      <p className="text-muted">
        Halaman ini gagal dimuat. Muat ulang atau kembali ke beranda.
      </p>
      <ButtonLink to="/" reloadDocument>
        Ke beranda
      </ButtonLink>
    </div>
  );
}
