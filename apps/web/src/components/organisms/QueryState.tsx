import type { ReactNode } from 'react';
import { Button } from '../atoms/Button';
import { EmptyState } from '../molecules/EmptyState';

type QueryStateProps = {
  isPending: boolean;
  error: Error | null;
  onRetry: () => void;
  children: ReactNode;
};

/** Loading and error states shared by every page that reads the API. */
export function QueryState({
  isPending,
  error,
  onRetry,
  children,
}: QueryStateProps) {
  if (isPending) {
    return (
      <EmptyState
        role="status"
        illustration="freshHarvest"
        pulsing
        message="Memuat dari kandang..."
      />
    );
  }
  if (error) {
    return (
      <EmptyState
        role="alert"
        illustration="outOfStock"
        message={error.message}
        action={
          <Button variant="secondary" onClick={onRetry}>
            Coba lagi
          </Button>
        }
      />
    );
  }
  return <>{children}</>;
}
