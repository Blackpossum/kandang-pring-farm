import { formatRupiah } from '../../lib/format';

const SIZE = {
  sm: 'text-sm font-bold',
  md: 'text-lg font-bold',
  lg: 'text-2xl font-bold',
  /** The bento price tile: display face, extra bold. */
  display: 'font-display text-2xl font-extrabold leading-tight lg:text-3xl',
} as const;

export function Price({
  amount,
  size = 'md',
}: {
  amount: number;
  size?: keyof typeof SIZE;
}) {
  return (
    <span className={`text-ink tabular-nums ${SIZE[size]}`}>
      {formatRupiah(amount)}
    </span>
  );
}
