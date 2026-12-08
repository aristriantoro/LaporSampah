import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function issueCsrfToken(req: Request, res: Response): string {
  const existing = req.cookies?.[env.csrfCookieName];
  if (existing && typeof existing === 'string' && existing.length >= 32) {
    return existing;
  }
  const token = crypto.randomBytes(32).toString('hex');
  res.cookie(env.csrfCookieName, token, {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: env.sessionTtlHours * 60 * 60 * 1000,
  });
  return token;
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  // Periksa Origin header bila tersedia
  const origin = req.headers.origin;
  const host = req.headers.host;
  const isSameHost = Boolean(origin && host && origin === `https://${host}`);
  if (origin && !isSameHost && !env.allowedOrigins.has(origin)) {
    res.status(403).json({ error: 'Permintaan lintas origin tidak diizinkan.' });
    return;
  }

  const cookieToken = req.cookies?.[env.csrfCookieName];
  const headerToken = req.headers['x-csrf-token'];

  if (
    !cookieToken ||
    typeof cookieToken !== 'string' ||
    !headerToken ||
    typeof headerToken !== 'string'
  ) {
    res.status(403).json({ error: 'Token keamanan CSRF tidak valid. Muat ulang halaman dan coba lagi.' });
    return;
  }

  const bufA = Buffer.from(cookieToken);
  const bufB = Buffer.from(headerToken);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    res.status(403).json({ error: 'Token keamanan CSRF tidak valid. Muat ulang halaman dan coba lagi.' });
    return;
  }

  next();
}
