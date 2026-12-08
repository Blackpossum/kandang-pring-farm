import type { ReactNode } from 'react';
import { Text } from './Text';

/** Term and value pairs in two columns (order details). */
export function DescriptionList({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-2 gap-x-4 gap-y-2">{children}</dl>;
}

function DescriptionItem({
  term,
  children,
}: {
  term: string;
  children: ReactNode;
}) {
  return (
    <>
      <Text as="dt" size="sm" tone="muted">
        {term}
      </Text>
      <Text as="dd" size="sm" weight="semibold" numeric>
        {children}
      </Text>
    </>
  );
}

DescriptionList.Item = DescriptionItem;
