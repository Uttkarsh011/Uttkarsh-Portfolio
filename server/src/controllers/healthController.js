import { getHealthStatus } from '../services/healthService.js';

/**
 * Handles GET /api/health requests.
 */
export function getHealth(_req, res, next) {
  try {
    const payload = getHealthStatus();
    res.status(200).json(payload);
  } catch (error) {
    next(error);
  }
}
