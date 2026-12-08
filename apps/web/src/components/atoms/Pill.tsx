import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const TONE = {
  lime: 'bg-lime text-ink',
  cream: 'bg-cream text-bamboo border border-bamboo/25',
} as const;

/**
 * A plain label pill without a status dot ("Gratis", "Untuk Peternak").
 * Badge is for states (stock, order); Pill is for naming things.
 */
export function Pill({
  tone = 'lime',
  children,
}: {
  tone?: keyof typeof TONE;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        'inline-flex w-fit rounded-pill px-3 py-1 text-xs font-bold whitespace-nowrap',
        TONE[tone],
      )}
    >
      {children}
    </span>
  );
}
