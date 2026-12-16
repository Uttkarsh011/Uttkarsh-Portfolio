import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { createApiRouter } from './routes/index.js';

export function createApp({
  allowedOrigins = env.clientOrigins,
  adminVerifyMiddleware,
  apiLimiterOptions,
  adminRateLimiter,
  githubRateLimiter,
} = {}) {
  const app = express();

  // Trust first proxy when deployed behind Render / reverse proxy
  app.set('trust proxy', 1);

  app.use(helmet());

  app.use(
    cors({
      origin(requestOrigin, callback) {
        if (!requestOrigin) {
          return callback(null, false);
        }
        if (allowedOrigins.includes(requestOrigin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '10kb' }));

  const apiRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests, please try again later.',
    },
    ...apiLimiterOptions,
  });

  const apiRoutes = createApiRouter({
    adminVerifyMiddleware,
    adminRateLimiter,
    githubRateLimiter,
  });

  app.use('/api', apiRateLimiter, apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
