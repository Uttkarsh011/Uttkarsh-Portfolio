import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { verifyAdmin } from '../middleware/verifyAdmin.js';
import adminRoutes from './adminRoutes.js';
import githubRoutes from './githubRoutes.js';
import healthRoutes from './healthRoutes.js';
import portfolioRoutes from './portfolioRoutes.js';

export function createApiRouter({
  adminVerifyMiddleware = verifyAdmin,
  adminRateLimiter,
  githubRateLimiter,
} = {}) {
  const router = Router();

  const defaultAdminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many admin requests, please try again later.',
    },
  });

  const defaultGithubLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many GitHub requests, please try again later.',
    },
  });

  router.use('/health', healthRoutes);
  router.use('/github', githubRateLimiter || defaultGithubLimiter, githubRoutes);
  router.use('/admin', adminRateLimiter || defaultAdminLimiter, adminVerifyMiddleware, adminRoutes);
  router.use('/', portfolioRoutes);

  return router;
}

export default createApiRouter();
