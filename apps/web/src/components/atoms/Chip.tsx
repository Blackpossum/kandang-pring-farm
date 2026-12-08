import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const BASE = 'min-h-11 shrink-0 rounded-pill px-4 text-sm md:px-5';
const STATE = {
  selected: 'bg-lime font-bold text-ink',
  idle: 'bg-surface font-semibold text-ink shadow-card hover:bg-bamboo-soft',
} as const;

type ChipProps<T extends string> = {
  value: T;
  selected: boolean;
  onSelect: (value: T) => void;
  children: ReactNode;
};

/** A toggle pill for filters; aria-pressed tells screen readers its state. */
export function Chip<T extends string>({
  value,
  selected,
  onSelect,
  children,
}: ChipProps<T>) {
  function handleClick() {
    onSelect(value);
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={handleClick}
      className={cx(BASE, STATE[selected ? 'selected' : 'idle'])}
    >
      {children}
    </button>
  );
}
