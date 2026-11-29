import express from 'express';
import { apiRouter } from './routes/api.ts';

/**
 * Shared Express API app used by both the persistent Node server (`server.ts`)
 * and Vercel Serverless Functions (`api/index.ts`).
 */
export function createApiApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Basic defensive headers (keeping iframe preview compatible by avoiding X-Frame-Options)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Mount full backend API
  app.use('/api', apiRouter);

  // Return JSON 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}
