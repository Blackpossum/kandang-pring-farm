import type { ReactNode } from 'react';

/** The 7 semantic roles of the Stitch "Status Color & Badge Standard". */
const TONE = {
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
  /** On the bamboo hero tile. */
  onDark: { pill: 'bg-ink text-surface', dot: 'bg-lime' },
} as const;
export type BadgeTone = keyof typeof TONE;

const PILL =
  'inline-flex w-fit items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs leading-none font-bold whitespace-nowrap';
const DOT = 'size-1.5 shrink-0 rounded-full';

/** Pill: 6px dot, 10px x 4px padding, 12px bold, one line (spec 02). */
export function Badge({
  tone,
  children,
}: {
  tone: BadgeTone;
  children: ReactNode;
}) {
  const { pill, dot } = TONE[tone];
  return (
    <span className={`${PILL} ${pill}`}>
      <span className={`${DOT} ${dot}`} aria-hidden="true" />
      {children}
    </span>
  );
}
