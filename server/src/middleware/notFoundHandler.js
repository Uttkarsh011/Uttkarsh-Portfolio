/**
 * Handles unmatched API routes with a standardized 404 JSON payload.
 */
export function notFoundHandler(_req, res) {
  res.status(404).json({
    success: false,
    message: 'Resource not found',
  });
}
