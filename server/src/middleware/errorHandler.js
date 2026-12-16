/**
 * Centralized Express error handler returning standardized JSON errors
 * without leaking stack traces or internal details.
 */
export function errorHandler(err, _req, res, _next) {
  const statusCode =
    err?.statusCode && Number.isInteger(err.statusCode) && err.statusCode >= 400
      ? err.statusCode
      : 500;

  const message =
    statusCode >= 500
      ? 'Internal server error'
      : err?.message || 'Request failed';

  if (statusCode >= 500) {
    console.error('[server error]', err?.message || 'Unexpected error');
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
