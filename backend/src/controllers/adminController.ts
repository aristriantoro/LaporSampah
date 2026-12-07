import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../middleware/errorHandler';
import {
  getAdminReportById,
  listAdminReports,
  softDeleteAdminReport,
  updateAdminReportStatus,
  verifyAdminReport,
} from '../services/reportService';
import { updateStatusSchema, verifyReportSchema } from '../validators/reportValidator';

function parsePositiveInt(raw: unknown, fallback: number, max: number): number {
  const n = Number.parseInt(String(raw ?? ''), 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(n, max);
}

function parseReportId(rawId: string): number {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isFinite(id) || id < 1 || String(id) !== rawId) {
    throw new HttpError(404, 'Laporan tidak ditemukan.');
  }
  return id;
}

export async function getAdminReports(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parsePositiveInt(req.query.page, 1, 10000);
    const limit = parsePositiveInt(req.query.limit, 12, 50);
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const verification =
      typeof req.query.verification === 'string' ? req.query.verification : undefined;
    const forMap = req.query.forMap === 'true';

    const data = await listAdminReports({ status, verification, page, limit, forMap });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getAdminReportDetail(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const reportId = parseReportId(String(req.params.id));
    const report = await getAdminReportById(reportId);
    res.json({ report });
  } catch (err) {
    next(err);
  }
}

export async function verifyReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Silakan masuk untuk melanjutkan.');
    }
    const reportId = parseReportId(String(req.params.id));
    const parsed = verifyReportSchema.parse(req.body ?? {});

    const report = await verifyAdminReport({
      reportId,
      adminId: req.user.id,
      verified: parsed.verified,
      expectedUpdatedAt: parsed.expectedUpdatedAt,
    });
    res.json({ report });
  } catch (err) {
    next(err);
  }
}

export async function updateReportStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const reportId = parseReportId(String(req.params.id));
    const parsed = updateStatusSchema.parse(req.body);

    const report = await updateAdminReportStatus({
      reportId,
      status: parsed.status,
      expectedUpdatedAt: parsed.expectedUpdatedAt,
    });
    res.json({ report });
  } catch (err) {
    next(err);
  }
}

export async function deleteReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const reportId = parseReportId(String(req.params.id));
    await softDeleteAdminReport(reportId);
    res.json({ message: 'Laporan berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}
