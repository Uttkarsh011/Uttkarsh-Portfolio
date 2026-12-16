/**
 * Centralized Express error handler returning standardized JSON errors
 * without leaking stack traces or internal details.
 */
export function errorHandler(err, _req, res, _next) {
  const rawStatus = err?.statusCode ?? err?.status;
  const statusCode =
    Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;

  const message =
    statusCode >= 500
      ? 'Internal server error'
      : err?.message || 'Request failed';

  if (statusCode >= 500) {
    console.error('[server error]', err?.message || 'Unexpected error');
  }

  res.set('Cache-Control', 'no-store');
  res.status(statusCode).json({
    success: false,
    message,
  });
}
