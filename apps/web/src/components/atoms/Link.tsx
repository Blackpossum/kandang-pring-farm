import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import {
  type ButtonLook,
  type IconButtonSize,
  buttonClasses,
  iconButtonClasses,
} from './button-styles';

const TEXT_LINK = {
  inline: 'font-bold underline underline-offset-2',
  subtle: 'font-semibold text-muted hover:text-bamboo',
  /** A section link in the main navigation (same look as NavItem). */
  nav: 'inline-flex min-h-12 items-center px-2 font-semibold text-ink hover:text-bamboo',
  /** Bold bamboo text with an arrow (Cek area, Semua produk). */
  action:
    'inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-bamboo hover:underline underline-offset-4',
  /** White bold text link on the bamboo hero (Untuk Peternak). */
  onDark:
    'inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-surface hover:underline underline-offset-4 lg:min-h-12 lg:text-base',
} as const;

export type LinkLook =
  | ({ appearance: 'button' } & ButtonLook)
  | { appearance: 'icon'; size?: IconButtonSize }
  | { appearance: keyof typeof TEXT_LINK };

type LinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'className' | 'href'
> & {
  look: LinkLook;
  /** A storefront route: client-side navigation. */
  to?: string;
  /** A full URL: same tab, or a new tab when external. */
  href?: string;
  external?: boolean;
  children: ReactNode;
};

function classesFor(look: LinkLook): string {
  switch (look.appearance) {
    case 'button':
      return buttonClasses(look);
    case 'icon':
      return iconButtonClasses('ghost', look.size ?? 'md');
    default:
      return TEXT_LINK[look.appearance];
  }
}

/**
 * Every link in the app. One atom decides how it looks (button, icon or
 * text) and how it navigates (router or full page load), so links to other
 * sites always open safely with rel="noreferrer".
 */
export function Link({ look, to, href, external = false, ...rest }: LinkProps) {
  const className = classesFor(look);
  if (to !== undefined) {
    return <RouterLink to={to} className={className} {...rest} />;
  }
  const newTab = external ? { target: '_blank', rel: 'noreferrer' } : {};
  return <a href={href} className={className} {...newTab} {...rest} />;
}
