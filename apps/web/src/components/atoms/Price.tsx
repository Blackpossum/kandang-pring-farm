import { formatRupiah } from '../../lib/format';

const SIZE = { sm: 'text-sm', md: 'text-lg', lg: 'text-2xl' } as const;

export function Price({
  amount,
  size = 'md',
}: {
  amount: number;
  size?: keyof typeof SIZE;
}) {
  return (
    <span className={`font-bold text-ink tabular-nums ${SIZE[size]}`}>
      {formatRupiah(amount)}
    </span>
  );
}
