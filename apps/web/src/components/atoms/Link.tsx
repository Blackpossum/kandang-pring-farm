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
