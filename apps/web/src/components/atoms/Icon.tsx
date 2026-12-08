import type { ReactNode } from 'react';

/** Line icons on a 24px grid, drawn with currentColor. */
const PATHS = {
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  arrowRight: <path d="M5 12h14m-6-6 6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12 5 5 9-10" />,
  tag: (
    <>
      <path d="M3 12V4h8l9 9-8 8z" />
      <circle cx="7.5" cy="8.5" r="1" />
    </>
  ),
  scooter: (
    <>
      <circle cx="6" cy="17" r="2.5" />
      <circle cx="18" cy="17" r="2.5" />
      <path d="M8.5 17h7M14 6h2.5l2.5 8.5M4 13h7l2-5" />
    </>
  ),
  bank: <path d="M3 10 12 4l9 6M5 10v8m5-8v8m4-8v8m5-8v8M3 20h18" />,
  qris: (
    <path d="M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h2m2 0h2v2m-6 2h2v2m2-2v2h2" />
  ),
  wallet: (
    <path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1zm0 0 11-3v3m1 6.5h.01" />
  ),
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
