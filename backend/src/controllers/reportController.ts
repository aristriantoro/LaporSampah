import { NextFunction, Request, Response } from 'express';
import { getPrivatePhotoStream } from '../config/s3';
import { HttpError } from '../middleware/errorHandler';
import {
  createReport,
  getReportByIdForViewer,
  getReportPhotoAccess,
  listMyReports,
  listPublicReports,
} from '../services/reportService';
import { createReportSchema } from '../validators/reportValidator';

function parsePositiveInt(raw: unknown, fallback: number, max: number): number {
  const n = Number.parseInt(String(raw ?? ''), 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(n, max);
}

function parseReportId(rawId: string): number {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isFinite(id) || id < 1 || String(id) !== rawId) {
    throw new HttpError(404, 'Halaman tidak ditemukan.');
  }
  return id;
}

export async function submitReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Silakan masuk untuk melanjutkan.');
    }
    if (!req.file) {
      throw new HttpError(400, 'Silakan unggah foto sampah.');
    }

    const parsed = createReportSchema.parse(req.body);
    const idempotencyKey =
      typeof req.headers['idempotency-key'] === 'string'
        ? req.headers['idempotency-key']
        : undefined;

    const report = await createReport({
      userId: req.user.id,
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      description: parsed.description,
      file: req.file,
      idempotencyKey,
    });

    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
}

export async function getPublicReports(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parsePositiveInt(req.query.page, 1, 10000);
    const limit = parsePositiveInt(req.query.limit, 12, 12);
    const forMap = req.query.forMap === 'true';

    const data = await listPublicReports({ page, limit, forMap });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getPublicReportDetail(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const reportId = parseReportId(String(req.params.id));
    const report = await getReportByIdForViewer(reportId, req.user);
    res.json({ report });
  } catch (err) {
    next(err);
  }
}

export async function getMyReports(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Silakan masuk untuk melanjutkan.');
    }
    const page = parsePositiveInt(req.query.page, 1, 10000);
    const limit = parsePositiveInt(req.query.limit, 12, 50);

    const data = await listMyReports(req.user.id, page, limit);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function streamReportPhoto(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const reportId = parseReportId(String(req.params.id));
    const access = await getReportPhotoAccess(reportId, req.user);
    const obj = await getPrivatePhotoStream(access.photoKey);

    res.setHeader('Content-Type', obj.contentType);
    if (obj.contentLength) {
      res.setHeader('Content-Length', String(obj.contentLength));
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Cache-Control',
      access.isVerified ? 'public, max-age=300' : 'private, no-store'
    );

    obj.stream.pipe(res);
  } catch (err) {
    next(err);
  }
}
