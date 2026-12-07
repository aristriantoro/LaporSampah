import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signSessionToken(user: AuthUser): string {
  return jwt.sign(
    {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: `${env.sessionTtlHours}h` }
  );
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(env.sessionCookieName, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: env.sessionTtlHours * 60 * 60 * 1000,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(env.sessionCookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
}

function parseTokenFromRequest(req: Request): AuthUser | undefined {
  const token = req.cookies?.[env.sessionCookieName];
  if (!token || typeof token !== 'string') return undefined;

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as {
      sub: string;
      name: string;
      email: string;
      role: 'user' | 'admin';
    };
    if (!decoded?.sub || !decoded?.role) return undefined;
    return {
      id: decoded.sub,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
    };
  } catch {
    return undefined;
  }
}

export function authenticateOptional(req: Request, _res: Response, next: NextFunction): void {
  req.user = parseTokenFromRequest(req);
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const user = parseTokenFromRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan masuk untuk melanjutkan.' });
    return;
  }
  req.user = user;
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const user = parseTokenFromRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan masuk untuk melanjutkan.' });
    return;
  }
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'Anda tidak memiliki akses ke halaman ini.' });
    return;
  }
  req.user = user;
  next();
}
