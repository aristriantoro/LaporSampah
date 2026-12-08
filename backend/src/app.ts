import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { checkDatabaseHealth } from './config/database';
import { csrfProtection } from './middleware/csrf';
import { errorHandler } from './middleware/errorHandler';
import { requireAuth } from './middleware/auth';
import { getMyReports } from './controllers/reportController';
import authRoutes from './routes/authRoutes';
import regionRoutes from './routes/regionRoutes';
import reportRoutes from './routes/reportRoutes';
import adminRoutes from './routes/adminRoutes';

export function createApp() {
  const app = express();

  if (env.trustProxy) {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'same-site' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.allowedOrigins.has(origin) || env.isVercel) {
          callback(null, true);
          return;
        }
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token', 'Idempotency-Key'],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(csrfProtection);

  app.get('/api/health', async (_req, res) => {
    try {
      const db = await checkDatabaseHealth();
      res.json({ status: 'ok', database: db });
    } catch {
      res.status(503).json({ status: 'error', database: { connected: false } });
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/regions', regionRoutes);
  app.use('/api/reports', reportRoutes);
  app.get('/api/me/reports', requireAuth, getMyReports);
  app.use('/api/admin', adminRoutes);

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
  });

  app.use(errorHandler);

  return app;
}

export default createApp();
