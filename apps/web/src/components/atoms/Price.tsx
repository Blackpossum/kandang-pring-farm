import { formatRupiah } from '../../lib/format';

const SIZES = { sm: 'text-sm', md: 'text-lg', lg: 'text-2xl' } as const;

export function Price({
  amount,
  size = 'md',
}: {
  amount: number;
  size?: keyof typeof SIZES;
}) {
  return (
    <span className={`font-bold text-ink tabular-nums ${SIZES[size]}`}>
      {formatRupiah(amount)}
    </span>
  );
}
