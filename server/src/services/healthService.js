/**
 * Builds the API health payload without exposing sensitive runtime details.
 */
export function getHealthStatus() {
  return {
    success: true,
    message: 'Server is running',
  };
}
