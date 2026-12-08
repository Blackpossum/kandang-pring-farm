import type { ValueOf } from './enum.js';

export const HttpMethod = {
  Get: 'GET',
  Post: 'POST',
  Patch: 'PATCH',
} as const;
export type HttpMethod = ValueOf<typeof HttpMethod>;
