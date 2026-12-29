import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import apiRouter from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

function isOriginAllowed(origin, allowedOrigins) {
  const normalizedOrigin = origin.replace(/\/+$/, '');
  return allowedOrigins.some((pattern) => {
    const normalizedPattern = pattern.replace(/\/+$/, '');
    if (normalizedPattern === '*' || normalizedPattern === normalizedOrigin) {
      return true;
    }
    if (normalizedPattern.includes('*')) {
      const escaped = normalizedPattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*');
      return new RegExp(`^${escaped}$`).test(normalizedOrigin);
    }
    return false;
  });
}

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (isOriginAllowed(origin, env.corsOrigins)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS blocked for origin: ${origin}`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.status(200).json({
      service: 'krikbuzz-live-api',
      status: 'ok',
      health: '/api/health',
      matches: '/api/matches',
    });
  });

  app.use('/api', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
