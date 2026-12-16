/**
 * Creates an Error instance annotated with an HTTP status code.
 */
export function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}
