const MAX_SHOWN = 99;

/** The small lime count on an icon (cart). Sits in the icon's top-right corner. */
export function CounterBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute top-1 right-0.5 flex size-5 items-center justify-center rounded-pill bg-lime text-xs font-bold text-ink tabular-nums"
    >
      {Math.min(count, MAX_SHOWN)}
    </span>
  );
}
