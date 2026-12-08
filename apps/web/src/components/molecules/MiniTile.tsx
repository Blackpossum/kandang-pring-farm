import type { ReactNode } from 'react';
import { Card } from '../atoms/Card';

/** A 150px tile for the sideways swipe row under the phone hero. */
export function MiniTile({ children }: { children: ReactNode }) {
  return (
    <Card padding="sm" width="mini" layout="spread" gap="sm">
      {children}
    </Card>
  );
}
