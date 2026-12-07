import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { PhotoValidationError } from '../utils/image';

export class HttpError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof PhotoValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'Ukuran foto maksimal 5 MB.' });
      return;
    }
    res.status(400).json({ error: 'Foto tidak dapat diproses. Gunakan JPG, PNG, atau WEBP.' });
    return;
  }

  if (err instanceof ZodError) {
    const first = err.errors[0];
    res.status(400).json({
      error: first?.message || 'Data yang dikirim tidak valid.',
      fieldErrors: err.flatten().fieldErrors,
    });
    return;
  }

  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Terjadi kesalahan. Silakan coba lagi.' });
}
