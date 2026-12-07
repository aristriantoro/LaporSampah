import { z } from 'zod';
import { REPORT_STATUSES } from '../utils/status';

export const createReportSchema = z.object({
  latitude: z.coerce
    .number({ invalid_type_error: 'Koordinat lintang tidak valid.' })
    .refine((v) => Number.isFinite(v) && v >= -90 && v <= 90, 'Koordinat lintang tidak valid.'),
  longitude: z.coerce
    .number({ invalid_type_error: 'Koordinat bujur tidak valid.' })
    .refine((v) => Number.isFinite(v) && v >= -180 && v <= 180, 'Koordinat bujur tidak valid.'),
  description: z
    .string({ required_error: 'Deskripsi laporan belum diisi.' })
    .trim()
    .min(1, 'Deskripsi laporan belum diisi.')
    .max(300, 'Deskripsi maksimal 300 karakter.'),
});

export const verifyReportSchema = z.object({
  verified: z.boolean().default(true),
  expectedUpdatedAt: z.string().datetime().optional(),
});

export const updateStatusSchema = z.object({
  status: z.enum(REPORT_STATUSES, {
    errorMap: () => ({ message: 'Status laporan harus Dilaporkan, Diproses, atau Selesai.' }),
  }),
  expectedUpdatedAt: z.string().datetime().optional(),
});
