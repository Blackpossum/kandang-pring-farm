import { cx } from '../../lib/cx';

const MAX_SHOWN = 99;

const PLACEMENT = {
  /** In the top-right corner of an icon button (header cart). */
  corner: 'absolute top-1 right-0.5 size-5',
  /** In the flow of a pill, before its label (floating cart). */
  inline: 'size-6',
} as const;

/** The small lime count of items in the cart. */
export function CounterBadge({
  count,
  placement = 'corner',
}: {
  count: number;
  placement?: keyof typeof PLACEMENT;
}) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className={cx(
        'flex shrink-0 items-center justify-center rounded-pill bg-lime text-xs font-bold text-ink tabular-nums',
        PLACEMENT[placement],
      )}
    >
      {Math.min(count, MAX_SHOWN)}
    </span>
  );
}
