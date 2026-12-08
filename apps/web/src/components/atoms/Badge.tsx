import type { ReactNode } from 'react';

/** The 7 semantic roles of the Stitch "Status Color & Badge Standard". */
export type BadgeTone =
  'primary' | 'success' | 'pending' | 'warning' | 'danger' | 'fatal' | 'info';

const TONES: Record<BadgeTone, { pill: string; dot: string }> = {
  primary: { pill: 'bg-bamboo-soft text-bamboo', dot: 'bg-bamboo' },
  success: {
    pill: 'bg-lime text-ink border border-bamboo/25',
    dot: 'bg-bamboo',
  },
  pending: { pill: 'bg-yolk-soft text-ink border border-yolk', dot: 'bg-yolk' },
  warning: { pill: 'bg-warning-soft text-warning-text', dot: 'bg-warning' },
  danger: {
    pill: 'bg-terracotta-soft text-terracotta-text',
    dot: 'bg-terracotta',
  },
  fatal: { pill: 'bg-fatal text-surface', dot: 'bg-fatal-dot' },
  info: { pill: 'bg-info-soft text-info-text', dot: 'bg-info' },
};

/** Pill: 6px dot, 10px x 4px padding, 12px bold, one line (spec 02). */
export function Badge({
  tone,
  children,
}: {
  tone: BadgeTone;
  children: ReactNode;
}) {
  const { pill, dot } = TONES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs leading-none font-bold whitespace-nowrap ${pill}`}
    >
      <span
        className={`size-1.5 shrink-0 rounded-full ${dot}`}
        aria-hidden="true"
      />
      {children}
    </span>
  );
}
