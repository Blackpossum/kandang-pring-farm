/**
 * When a failed request is worth asking again. Client side React Query
 * settings, so they stay in the web app rather than in the shared package.
 */
export const RetryPolicy = {
  /** Extra attempts after the first failure. */
  MaxRetries: 2,
  /** Statuses from here up are server faults that may pass on their own. */
  ServerErrorFrom: 500,
} as const;
