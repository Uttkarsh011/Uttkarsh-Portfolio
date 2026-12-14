import { apiRequest } from './apiClient';

/**
 * Fetches backend health status from GET /api/health.
 */
export function fetchServerHealth(signal) {
  return apiRequest('/health', { method: 'GET', signal });
}
