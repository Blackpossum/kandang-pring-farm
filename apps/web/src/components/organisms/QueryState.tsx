import type { ReactNode } from 'react';
import { Button } from '../atoms/Button';
import { Illustration } from '../atoms/Illustration';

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
      <div
        role="status"
        className="flex flex-col items-center gap-3 py-16 text-muted"
      >
        <Illustration name="freshHarvest" className="w-40 animate-pulse" />
        <p className="font-semibold">Memuat dari kandang...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 py-16 text-center"
      >
        <Illustration name="outOfStock" className="w-40" />
        <p className="font-semibold text-ink">{error.message}</p>
        <Button variant="secondary" onClick={onRetry}>
          Coba lagi
        </Button>
      </div>
    );
  }
  return <>{children}</>;
}
