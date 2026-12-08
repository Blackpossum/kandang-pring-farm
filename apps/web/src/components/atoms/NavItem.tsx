import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { cx } from '../../lib/cx';

const BASE = 'inline-flex min-h-12 items-center px-2 font-semibold';
const STATE = {
  active: 'text-bamboo',
  idle: 'text-ink hover:text-bamboo',
} as const;

function navClasses({ isActive }: { isActive: boolean }): string {
  return cx(BASE, STATE[isActive ? 'active' : 'idle']);
}

/** A main-navigation link that highlights itself on its own page. */
export function NavItem({ to, children }: { to: string; children: ReactNode }) {
  return (
    <NavLink to={to} className={navClasses}>
      {children}
    </NavLink>
  );
}
