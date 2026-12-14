/**
 * Centralized Express error handler that avoids leaking stack traces in production.
 */
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const message = statusCode >= 500 ? 'Internal server error' : err.message || 'Request failed';

  if (statusCode >= 500) {
    console.error('[server error]', err);
  }

  res.status(statusCode).json({
    error: {
      message,
    },
  });
}
