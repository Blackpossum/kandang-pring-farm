import type { ReactNode } from 'react';

/** Line icons on a 24px grid, drawn with currentColor. */
const PATHS = {
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  arrowRight: <path d="M5 12h14m-6-6 6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  cart: (
    <>
      <path d="M3 4h2l2.4 10.2a1.5 1.5 0 0 0 1.5 1.1h8.4a1.5 1.5 0 0 0 1.5-1.1L21 7H6.2" />
      <circle cx="9.5" cy="19.5" r="1" />
      <circle cx="17" cy="19.5" r="1" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

const SIZE = { sm: 16, md: 20, lg: 24 } as const;

/** Decorative: the control around it carries the accessible name. */
export function Icon({
  name,
  size = 'md',
}: {
  name: IconName;
  size?: keyof typeof SIZE;
}) {
  return (
    <svg
      width={SIZE[size]}
      height={SIZE[size]}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {PATHS[name]}
    </svg>
  );
}
