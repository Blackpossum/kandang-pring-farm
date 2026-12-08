import { cx } from '../../lib/cx';

export const BUTTON_VARIANT = {
  primary: 'bg-bamboo text-surface hover:bg-ink',
  secondary: 'bg-surface text-bamboo shadow-card hover:bg-bamboo-soft',
  accent: 'bg-lime text-ink hover:bg-yolk',
  ghost: 'bg-transparent text-ink hover:bg-surface',
  /** Bamboo pill with a soft shadow that floats over the page (cart). */
  floating: 'bg-bamboo text-surface shadow-chip hover:bg-ink',
  /** White with a 1.5px bamboo edge (Buka di Google Maps). */
  outline: 'border-[1.5px] border-bamboo bg-surface text-bamboo hover:bg-cream',
} as const;
export type ButtonVariant = keyof typeof BUTTON_VARIANT;

/** Both text sizes keep at least a 44px touch target (mobile first). */
const SIZE = {
  md: 'min-h-12 px-6 text-base',
  sm: 'min-h-11 px-5 text-sm',
} as const;
export type ButtonSize = keyof typeof SIZE;

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-pill font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

export type ButtonLook = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
};

/** Shared by Button and Link, so a link and a button look identical. */
export function buttonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
}: ButtonLook): string {
  return cx(BASE, BUTTON_VARIANT[variant], SIZE[size], fullWidth && 'w-full');
}

/** Round, icon-only: 44px (md) or 32px (sm, inside steppers on cards). */
const ICON_SIZE = { md: 'size-11', sm: 'size-8' } as const;
export type IconButtonSize = keyof typeof ICON_SIZE;

export function iconButtonClasses(
  variant: ButtonVariant,
  size: IconButtonSize,
): string {
  return cx(
    'relative inline-flex shrink-0 items-center justify-center rounded-pill transition-colors disabled:opacity-40',
    BUTTON_VARIANT[variant],
    ICON_SIZE[size],
  );
}
