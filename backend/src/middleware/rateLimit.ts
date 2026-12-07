import rateLimit from 'express-rate-limit';
import { Request } from 'express';
import { env } from '../config/env';

export const loginRateLimiter = rateLimit({
  windowMs: env.rateLimit.loginWindowMin * 60 * 1000,
  limit: env.rateLimit.loginMax,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return `${req.ip || 'unknown'}:${email}`;
  },
  message: {
    error: 'Terlalu banyak percobaan login gagal. Silakan coba lagi beberapa menit lagi.',
  },
});

export const registerRateLimiter = rateLimit({
  windowMs: env.rateLimit.registerWindowMin * 60 * 1000,
  limit: env.rateLimit.registerMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Terlalu banyak pendaftaran dari alamat ini. Silakan coba lagi nanti.',
  },
});

export const reportHourlyRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: env.rateLimit.reportHourMax,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => req.user?.id || req.ip || 'anonymous',
  message: {
    error: 'Batas pengiriman laporan per jam tercapai. Silakan coba lagi nanti.',
  },
});

export const reportDailyRateLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: env.rateLimit.reportDayMax,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => req.user?.id || req.ip || 'anonymous',
  message: {
    error: 'Batas pengiriman laporan harian tercapai. Silakan coba lagi besok.',
  },
});
