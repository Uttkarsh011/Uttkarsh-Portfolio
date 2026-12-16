const DEFAULT_TIMEOUT_MS = 10000;

function resolveApiBaseUrl() {
  const rawBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').trim();
  const withoutTrailingSlash = rawBase.replace(/\/+$/, '');
  return withoutTrailingSlash.endsWith('/api')
    ? withoutTrailingSlash
    : `${withoutTrailingSlash}/api`;
}

const API_BASE_URL = resolveApiBaseUrl();

function createApiError(message, { status = null, code = 'API_ERROR' } = {}) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

/**
 * Performs an HTTP JSON request against the Express API with a 10-second timeout
 * and standardized `{ success, data }` / `{ success: false, message }` error handling.
 */
export async function apiRequest(path, options = {}) {
  const { signal: externalSignal, timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...restOptions } =
    options;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const timeoutController = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    timeoutController.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      throw createApiError('Request cancelled', { code: 'ABORTED' });
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timerId = window.setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      headers: {
        Accept: 'application/json',
        ...headers,
      },
      signal: timeoutController.signal,
      ...restOptions,
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await response.json() : null;

    if (!response.ok) {
      const message =
        payload?.message ||
        payload?.error?.message ||
        `Request failed with status ${response.status}`;
      throw createApiError(message, { status: response.status, code: 'HTTP_ERROR' });
    }

    if (payload && payload.success === false) {
      throw createApiError(payload.message || 'API returned an error', {
        status: response.status,
        code: 'API_FAILURE',
      });
    }

    return payload;
  } catch (error) {
    if (error?.name === 'AbortError' || timeoutController.signal.aborted) {
      if (timedOut) {
        throw createApiError('The request timed out. Please try again.', {
          status: 408,
          code: 'TIMEOUT',
        });
      }
      throw createApiError('Request cancelled', { code: 'ABORTED' });
    }

    if (error?.code && error?.message) {
      throw error;
    }

    throw createApiError('Unable to reach the portfolio API server.', {
      code: 'NETWORK_ERROR',
    });
  } finally {
    window.clearTimeout(timerId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
