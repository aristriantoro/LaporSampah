import { NextFunction, Request, Response } from 'express';
import {
  clearSessionCookie,
  setSessionCookie,
  signSessionToken,
} from '../middleware/auth';
import { issueCsrfToken } from '../middleware/csrf';
import { getUserById, loginUser, registerUser } from '../services/authService';
import { loginSchema, registerSchema } from '../validators/authValidator';

export function getCsrf(req: Request, res: Response): void {
  const csrfToken = issueCsrfToken(req, res);
  res.json({ csrfToken });
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const csrfToken = issueCsrfToken(req, res);
    if (!req.user) {
      res.json({ user: null, csrfToken });
      return;
    }
    const freshUser = await getUserById(req.user.id);
    if (!freshUser) {
      clearSessionCookie(res);
      res.json({ user: null, csrfToken });
      return;
    }
    res.json({ user: freshUser, csrfToken });
  } catch (err) {
    next(err);
  }
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = registerSchema.parse(req.body);
    const user = await registerUser({
      name: parsed.name,
      email: parsed.email,
      password: parsed.password,
    });

    const token = signSessionToken(user);
    setSessionCookie(res, token);
    const csrfToken = issueCsrfToken(req, res);

    res.status(201).json({ user, csrfToken });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = loginSchema.parse(req.body);
    const user = await loginUser(parsed);

    const token = signSessionToken(user);
    setSessionCookie(res, token);
    const csrfToken = issueCsrfToken(req, res);

    res.json({ user, csrfToken });
  } catch (err) {
    next(err);
  }
}

export function logout(req: Request, res: Response): void {
  clearSessionCookie(res);
  const csrfToken = issueCsrfToken(req, res);
  res.json({ message: 'Berhasil keluar.', csrfToken });
}
