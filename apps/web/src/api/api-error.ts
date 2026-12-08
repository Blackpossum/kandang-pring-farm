import { type ApiErrorBody, ClientErrorCode } from '@kandang-pring/shared';

const FALLBACK_MESSAGE = 'Terjadi kesalahan, silakan coba lagi.';
const NETWORK_MESSAGE =
  'Tidak bisa terhubung ke server. Periksa koneksi internet.';

/**
 * Every failed API call ends up as one ApiError, so pages handle a single
 * type. `status` is null when no HTTP response came back at all (offline,
 * DNS, CORS): there is no status code to report, and inventing one (such as
 * 0) would look like a real HTTP answer.
 */
export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorBody['code'],
    message: string,
    readonly status: number | null,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** The request never reached the server or never got an answer. */
  static network(): ApiError {
    return new ApiError(ClientErrorCode.Network, NETWORK_MESSAGE, null);
  }

  /** A non-2xx answer: use the API's { code, message } body when it has one. */
  static async fromResponse(response: Response): Promise<ApiError> {
    const body = await readErrorBody(response);
    return new ApiError(
      body?.code ?? ClientErrorCode.UnexpectedResponse,
      body?.message ?? FALLBACK_MESSAGE,
      response.status,
    );
  }
}

async function readErrorBody(response: Response): Promise<ApiErrorBody | null> {
  try {
    const body: unknown = await response.json();
    return isErrorBody(body) ? body : null;
  } catch {
    return null; // Not JSON, e.g. an HTML page from a proxy.
  }
}

function isErrorBody(value: unknown): value is ApiErrorBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as ApiErrorBody).code === 'string' &&
    typeof (value as ApiErrorBody).message === 'string'
  );
}
