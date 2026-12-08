type QuantityStepperProps = {
  value: number;
  max: number;
  onChange: (qty: number) => void;
  /** Product name, so screen readers hear "Kurangi DOC ayam KUB". */
  label: string;
  size?: 'sm' | 'md';
};

/** The Stitch stepper: minus on white, plus on bamboo, qty in between. */
export function QuantityStepper({
  value,
  max,
  onChange,
  label,
  size = 'md',
}: QuantityStepperProps) {
  const button = size === 'sm' ? 'size-8 text-sm' : 'size-11 text-lg';
  return (
    <div className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-cream p-0.5">
      <button
        type="button"
        aria-label={`Kurangi ${label}`}
        onClick={() => onChange(value - 1)}
        className={`${button} flex items-center justify-center rounded-pill bg-surface font-bold text-ink shadow-card`}
      >
        −
      </button>
      <span
        className="min-w-6 text-center text-sm font-bold text-ink tabular-nums"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        aria-label={`Tambah ${label}`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className={`${button} flex items-center justify-center rounded-pill bg-bamboo font-bold text-surface shadow-card disabled:opacity-40`}
      >
        +
      </button>
    </div>
  );
}
