/**
 * Handles unmatched API routes with a standardized 404 JSON payload.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      message: 'Resource not found',
      path: req.originalUrl,
    },
  });
}
