import { Logo } from '../atoms/Logo';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-soft-border bg-cream">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex flex-col gap-1">
          <Logo />
          <p className="text-sm text-muted">
            Peternakan ayam KUB keluarga di Boyolali, Jawa Tengah.
          </p>
        </div>
        <p className="text-sm text-muted">
          Situs demo. Pembayaran memakai Midtrans sandbox.
        </p>
      </div>
    </footer>
  );
}
