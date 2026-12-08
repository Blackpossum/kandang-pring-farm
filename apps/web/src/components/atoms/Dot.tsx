import { cx } from '../../lib/cx';

const TONE = { bamboo: 'bg-bamboo', lime: 'bg-lime' } as const;

/** The small round marker before "Stok hari ini" and list items; it can pulse. */
export function Dot({
  tone = 'bamboo',
  pulsing = false,
}: {
  tone?: keyof typeof TONE;
  pulsing?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'size-2 shrink-0 rounded-full',
        TONE[tone],
        pulsing && 'animate-pulse',
      )}
    />
  );
}
