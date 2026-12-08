export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost';
export type ButtonSize = 'md' | 'sm';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-pill font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-bamboo text-surface hover:bg-ink',
  secondary: 'bg-surface text-bamboo shadow-card hover:bg-bamboo-soft',
  accent: 'bg-lime text-ink hover:bg-yolk',
  ghost: 'bg-transparent text-ink hover:bg-surface',
};

/** Both sizes keep at least a 44px touch target (mobile first). */
const SIZES: Record<ButtonSize, string> = {
  md: 'min-h-12 px-6 text-base',
  sm: 'min-h-11 px-5 text-sm',
};

/** Shared by Button and ButtonLink so a link and a button look identical. */
export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra = '',
): string {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${extra}`.trim();
}
