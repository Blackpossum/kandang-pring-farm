import { HttpMethod } from '@kandang-pring/shared';
import { ApiError } from './api-error';

/** The only file allowed to call fetch (enforced by ESLint). */
const API_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000'
).replace(/\/$/, '');

type ApiRequest = {
  /** A path built with buildPath(ApiRoute.X, ...) from the shared package. */
  path: string;
  method?: HttpMethod;
  body?: unknown;
};

export async function apiRequest<T>({
  path,
  method = HttpMethod.Get,
  body,
}: ApiRequest): Promise<T> {
  const response = await send(`${API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    throw await ApiError.fromResponse(response);
  }
  return (await response.json()) as T;
}

/** fetch rejects only when no response arrived; turn that into ApiError too. */
async function send(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw ApiError.network();
  }
}
