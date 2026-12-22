import type { ReactNode } from 'react';

/** The small uppercase bamboo label above a section heading. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-bold tracking-wider text-bamboo uppercase">
      {children}
    </p>
  );
}
