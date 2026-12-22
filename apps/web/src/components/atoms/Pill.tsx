import type { ReactNode } from 'react';

/**
 * A plain label pill without a status dot ("Gratis", "Untuk Peternak").
 * Badge is for states (stock, order); Pill is for naming things.
 */
export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex w-fit rounded-pill px-3 py-1 text-xs font-bold whitespace-nowrap bg-lime text-ink">
      {children}
    </span>
  );
}
