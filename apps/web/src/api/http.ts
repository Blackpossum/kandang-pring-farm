import type { ApiErrorBody } from '@kandang-pring/shared';

/** The only file allowed to call fetch (enforced by ESLint). */
const API_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000'
).replace(/\/$/, '');

/** An API failure with the server's { code, message } body. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK',
      'Tidak bisa terhubung ke server. Periksa koneksi internet.',
    );
  }
  if (!response.ok) {
    const body = (await response
      .json()
      .catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      body?.code ?? 'HTTP_ERROR',
      body?.message ?? 'Terjadi kesalahan, silakan coba lagi.',
    );
  }
  return (await response.json()) as T;
}
