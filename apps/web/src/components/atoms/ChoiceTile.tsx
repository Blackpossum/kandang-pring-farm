import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const BASE =
  'flex cursor-pointer items-center gap-3 rounded-card border-2 bg-surface p-3 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-bamboo';
const STATE = {
  checked: 'border-bamboo',
  idle: 'border-transparent shadow-card',
} as const;

type ChoiceTileProps = {
  name: string;
  value: string;
  checked: boolean;
  onSelect: (value: string) => void;
  children: ReactNode;
};

/** A whole card that acts as one radio button (the real input is visually hidden). */
export function ChoiceTile({
  name,
  value,
  checked,
  onSelect,
  children,
}: ChoiceTileProps) {
  function handleChange() {
    onSelect(value);
  }
  return (
    <label className={cx(BASE, STATE[checked ? 'checked' : 'idle'])}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={handleChange}
        className="sr-only"
      />
      {children}
    </label>
  );
}
