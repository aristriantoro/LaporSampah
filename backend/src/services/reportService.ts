import { query, withTransaction } from '../config/database';
import { deletePrivatePhoto, uploadPrivatePhoto } from '../config/s3';
import { HttpError } from '../middleware/errorHandler';
import { roundPublicCoordinate } from '../utils/geo';
import { validateAndStripExif } from '../utils/image';
import { sanitizePlainText } from '../utils/sanitize';
import { ReportStatus, validateStatusTransition } from '../utils/status';
import { validatePointInBandarLampung } from './regionService';

interface ReportRow {
  id: number;
  user_id: string;
  photo_url: string;
  latitude: string;
  longitude: string;
  location_name: string;
  kecamatan: string;
  kelurahan: string | null;
  description: string;
  status: ReportStatus;
  verified_at: Date | null;
  verified_by: string | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
  reporter_name?: string;
  reporter_email?: string;
  verified_by_name?: string | null;
}

export interface PublicReportDTO {
  id: number;
  photoUrl: string;
  latitude: number;
  longitude: number;
  locationName: string;
  kecamatan: string;
  kelurahan: string | null;
  description: string;
  status: ReportStatus;
  isVerified: boolean;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminReportDTO extends PublicReportDTO {
  exactLatitude: number;
  exactLongitude: number;
  reporter: {
    id: string;
    name: string;
    email: string;
  };
  verifiedByName: string | null;
}

function toPublicDTO(row: ReportRow): PublicReportDTO {
  return {
    id: row.id,
    photoUrl: `/api/reports/${row.id}/photo`,
    latitude: roundPublicCoordinate(Number(row.latitude)),
    longitude: roundPublicCoordinate(Number(row.longitude)),
    locationName: row.location_name,
    kecamatan: row.kecamatan,
    kelurahan: row.kelurahan,
    description: row.description,
    status: row.status,
    isVerified: Boolean(row.verified_at),
    verifiedAt: row.verified_at ? row.verified_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function toAdminDTO(row: ReportRow): AdminReportDTO {
  return {
    ...toPublicDTO(row),
    exactLatitude: Number(row.latitude),
    exactLongitude: Number(row.longitude),
    reporter: {
      id: row.user_id,
      name: row.reporter_name || '-',
      email: row.reporter_email || '-',
    },
    verifiedByName: row.verified_by_name || null,
  };
}

// Idempotency cache in-memory untuk mencegah double submit klik ganda dalam 60 detik
const recentSubmissions = new Map<string, { report: PublicReportDTO; expiresAt: number }>();

export async function createReport(input: {
  userId: string;
  latitude: number;
  longitude: number;
  description: string;
  file: Express.Multer.File;
  idempotencyKey?: string;
}): Promise<PublicReportDTO> {
  const now = Date.now();
  for (const [k, v] of recentSubmissions.entries()) {
    if (v.expiresAt < now) recentSubmissions.delete(k);
  }

  const idemCacheKey = input.idempotencyKey
    ? `${input.userId}:${input.idempotencyKey}`
    : null;
  if (idemCacheKey && recentSubmissions.has(idemCacheKey)) {
    return recentSubmissions.get(idemCacheKey)!.report;
  }

  const cleanDesc = sanitizePlainText(input.description);
  if (cleanDesc.length < 1 || cleanDesc.length > 300) {
    throw new HttpError(400, 'Deskripsi laporan belum diisi.');
  }

  // 1. Validasi wilayah di server sebelum upload S3
  const geoCheck = await validatePointInBandarLampung(input.latitude, input.longitude);
  if (!geoCheck.inside || !geoCheck.kecamatan || !geoCheck.locationName) {
    throw new HttpError(
      400,
      'Lokasi berada di luar wilayah Kota Bandar Lampung. Laporan hanya dapat dibuat di dalam wilayah Kota Bandar Lampung.'
    );
  }

  // 2. Validasi file foto + hapus EXIF metadata di server
  const processedPhoto = await validateAndStripExif(input.file);

  // 3. Upload foto ke private S3 storage
  await uploadPrivatePhoto(processedPhoto.key, processedPhoto.buffer, processedPhoto.contentType);

  try {
    // 4. Simpan ke database dalam transaction + validasi ulang batas wilayah
    const saved = await withTransaction(async (client) => {
      const recheck = await validatePointInBandarLampung(
        input.latitude,
        input.longitude,
        client
      );
      if (!recheck.inside || !recheck.kecamatan || !recheck.locationName) {
        throw new HttpError(
          400,
          'Lokasi berada di luar wilayah Kota Bandar Lampung. Laporan hanya dapat dibuat di dalam wilayah Kota Bandar Lampung.'
        );
      }

      const res = await client.query<ReportRow>(
        `INSERT INTO reports (
           user_id, photo_url, latitude, longitude,
           location_name, kecamatan, kelurahan, description,
           status, verified_at, verified_by
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'dilaporkan', NULL, NULL)
         RETURNING *`,
        [
          input.userId,
          processedPhoto.key,
          input.latitude.toFixed(6),
          input.longitude.toFixed(6),
          recheck.locationName,
          recheck.kecamatan,
          recheck.kelurahan,
          cleanDesc,
        ]
      );
      return res.rows[0];
    });

    const dto = toPublicDTO(saved);
    if (idemCacheKey) {
      recentSubmissions.set(idemCacheKey, { report: dto, expiresAt: now + 60_000 });
    }
    return dto;
  } catch (err) {
    // Rollback storage jika database gagal menyimpan laporan
    await deletePrivatePhoto(processedPhoto.key).catch((delErr) =>
      console.error('Gagal membersihkan foto S3 setelah DB rollback:', delErr)
    );
    throw err;
  }
}

export async function listPublicReports(params: {
  page: number;
  limit: number;
  forMap?: boolean;
}): Promise<{
  items: PublicReportDTO[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  const countRes = await query<{ total: string }>(
    `SELECT COUNT(*)::text AS total
     FROM reports
     WHERE deleted_at IS NULL AND verified_at IS NOT NULL`
  );
  const total = Number(countRes.rows[0]?.total || '0');

  if (params.forMap) {
    const mapRes = await query<ReportRow>(
      `SELECT *
       FROM reports
       WHERE deleted_at IS NULL AND verified_at IS NOT NULL
       ORDER BY created_at DESC
       LIMIT 500`
    );
    return {
      items: mapRes.rows.map(toPublicDTO),
      pagination: {
        page: 1,
        limit: mapRes.rows.length || params.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    };
  }

  const offset = (params.page - 1) * params.limit;
  const rowsRes = await query<ReportRow>(
    `SELECT *
     FROM reports
     WHERE deleted_at IS NULL AND verified_at IS NOT NULL
     ORDER BY created_at DESC
     LIMIT $1 OFFSET $2`,
    [params.limit, offset]
  );

  return {
    items: rowsRes.rows.map(toPublicDTO),
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
  };
}

export async function getReportByIdForViewer(
  reportId: number,
  viewer?: { id: string; role: 'user' | 'admin' }
): Promise<PublicReportDTO> {
  const res = await query<ReportRow>(
    `SELECT *
     FROM reports
     WHERE id = $1 AND deleted_at IS NULL
     LIMIT 1`,
    [reportId]
  );
  const row = res.rows[0];
  if (!row) {
    throw new HttpError(404, 'Halaman tidak ditemukan.');
  }

  // Laporan belum diverifikasi hanya boleh dilihat oleh pemilik atau admin
  if (!row.verified_at) {
    const isOwner = viewer?.id === row.user_id;
    const isAdmin = viewer?.role === 'admin';
    if (!isOwner && !isAdmin) {
      throw new HttpError(404, 'Halaman tidak ditemukan.');
    }
  }

  return toPublicDTO(row);
}

export async function listMyReports(
  userId: string,
  page: number,
  limit: number
): Promise<{
  items: PublicReportDTO[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  const countRes = await query<{ total: string }>(
    `SELECT COUNT(*)::text AS total
     FROM reports
     WHERE user_id = $1 AND deleted_at IS NULL`,
    [userId]
  );
  const total = Number(countRes.rows[0]?.total || '0');
  const offset = (page - 1) * limit;

  const rowsRes = await query<ReportRow>(
    `SELECT *
     FROM reports
     WHERE user_id = $1 AND deleted_at IS NULL
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return {
    items: rowsRes.rows.map(toPublicDTO),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getReportPhotoAccess(
  reportId: number,
  viewer?: { id: string; role: 'user' | 'admin' }
): Promise<{ photoKey: string; isVerified: boolean }> {
  const res = await query<ReportRow>(
    `SELECT id, user_id, photo_url, verified_at
     FROM reports
     WHERE id = $1 AND deleted_at IS NULL
     LIMIT 1`,
    [reportId]
  );
  const row = res.rows[0];
  if (!row) {
    throw new HttpError(404, 'Foto tidak ditemukan.');
  }

  if (!row.verified_at) {
    const isOwner = viewer?.id === row.user_id;
    const isAdmin = viewer?.role === 'admin';
    if (!isOwner && !isAdmin) {
      throw new HttpError(404, 'Foto tidak ditemukan.');
    }
  }

  return {
    photoKey: row.photo_url,
    isVerified: Boolean(row.verified_at),
  };
}

export async function listAdminReports(params: {
  status?: string;
  verification?: string;
  page: number;
  limit: number;
  forMap?: boolean;
}): Promise<{
  items: AdminReportDTO[];
  counts: {
    all: number;
    dilaporkan: number;
    diproses: number;
    selesai: number;
    unverified: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  const conditions: string[] = ['r.deleted_at IS NULL'];
  const values: unknown[] = [];

  if (
    params.status &&
    ['dilaporkan', 'diproses', 'selesai'].includes(params.status)
  ) {
    values.push(params.status);
    conditions.push(`r.status = $${values.length}`);
  }

  if (params.verification === 'pending') {
    conditions.push('r.verified_at IS NULL');
  } else if (params.verification === 'verified') {
    conditions.push('r.verified_at IS NOT NULL');
  }

  const whereSql = conditions.join(' AND ');

  const countsRes = await query<{
    total_all: string;
    total_dilaporkan: string;
    total_diproses: string;
    total_selesai: string;
    total_unverified: string;
  }>(
    `SELECT
       COUNT(*)::text AS total_all,
       COUNT(*) FILTER (WHERE status = 'dilaporkan')::text AS total_dilaporkan,
       COUNT(*) FILTER (WHERE status = 'diproses')::text AS total_diproses,
       COUNT(*) FILTER (WHERE status = 'selesai')::text AS total_selesai,
       COUNT(*) FILTER (WHERE verified_at IS NULL)::text AS total_unverified
     FROM reports
     WHERE deleted_at IS NULL`
  );
  const c = countsRes.rows[0];
  const counts = {
    all: Number(c?.total_all || '0'),
    dilaporkan: Number(c?.total_dilaporkan || '0'),
    diproses: Number(c?.total_diproses || '0'),
    selesai: Number(c?.total_selesai || '0'),
    unverified: Number(c?.total_unverified || '0'),
  };

  const filteredCountRes = await query<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM reports r WHERE ${whereSql}`,
    values
  );
  const total = Number(filteredCountRes.rows[0]?.total || '0');

  if (params.forMap) {
    const mapRes = await query<ReportRow>(
      `SELECT r.*, u.name AS reporter_name, u.email AS reporter_email, v.name AS verified_by_name
       FROM reports r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN users v ON v.id = r.verified_by
       WHERE ${whereSql}
       ORDER BY r.created_at DESC
       LIMIT 500`,
      values
    );
    return {
      items: mapRes.rows.map(toAdminDTO),
      counts,
      pagination: {
        page: 1,
        limit: mapRes.rows.length || params.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    };
  }

  const offset = (params.page - 1) * params.limit;
  const pagedValues = [...values, params.limit, offset];
  const rowsRes = await query<ReportRow>(
    `SELECT r.*, u.name AS reporter_name, u.email AS reporter_email, v.name AS verified_by_name
     FROM reports r
     JOIN users u ON u.id = r.user_id
     LEFT JOIN users v ON v.id = r.verified_by
     WHERE ${whereSql}
     ORDER BY r.created_at DESC
     LIMIT $${pagedValues.length - 1} OFFSET $${pagedValues.length}`,
    pagedValues
  );

  return {
    items: rowsRes.rows.map(toAdminDTO),
    counts,
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
  };
}

export async function getAdminReportById(reportId: number): Promise<AdminReportDTO> {
  const res = await query<ReportRow>(
    `SELECT r.*, u.name AS reporter_name, u.email AS reporter_email, v.name AS verified_by_name
     FROM reports r
     JOIN users u ON u.id = r.user_id
     LEFT JOIN users v ON v.id = r.verified_by
     WHERE r.id = $1 AND r.deleted_at IS NULL
     LIMIT 1`,
    [reportId]
  );
  const row = res.rows[0];
  if (!row) {
    throw new HttpError(404, 'Laporan tidak ditemukan.');
  }
  return toAdminDTO(row);
}

export async function verifyAdminReport(input: {
  reportId: number;
  adminId: string;
  verified: boolean;
  expectedUpdatedAt?: string;
}): Promise<AdminReportDTO> {
  return withTransaction(async (client) => {
    const res = await client.query<ReportRow>(
      'SELECT * FROM reports WHERE id = $1 AND deleted_at IS NULL FOR UPDATE',
      [input.reportId]
    );
    const current = res.rows[0];
    if (!current) {
      throw new HttpError(404, 'Laporan tidak ditemukan.');
    }

    if (
      input.expectedUpdatedAt &&
      new Date(input.expectedUpdatedAt).getTime() !== current.updated_at.getTime()
    ) {
      throw new HttpError(
        409,
        'Laporan telah diubah oleh admin lain. Muat ulang untuk melihat perubahan.'
      );
    }

    if (!input.verified && current.status !== 'dilaporkan') {
      throw new HttpError(
        400,
        'Kembalikan status laporan ke Dilaporkan terlebih dahulu sebelum mencabut verifikasi.'
      );
    }

    if (input.verified) {
      await client.query(
        `UPDATE reports
         SET verified_at = COALESCE(verified_at, NOW()),
             verified_by = $2
         WHERE id = $1`,
        [input.reportId, input.adminId]
      );
    } else {
      await client.query(
        `UPDATE reports
         SET verified_at = NULL,
             verified_by = NULL
         WHERE id = $1`,
        [input.reportId]
      );
    }

    const updatedRes = await client.query<ReportRow>(
      `SELECT r.*, u.name AS reporter_name, u.email AS reporter_email, v.name AS verified_by_name
       FROM reports r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN users v ON v.id = r.verified_by
       WHERE r.id = $1`,
      [input.reportId]
    );
    return toAdminDTO(updatedRes.rows[0]);
  });
}

export async function updateAdminReportStatus(input: {
  reportId: number;
  status: ReportStatus;
  expectedUpdatedAt?: string;
}): Promise<AdminReportDTO> {
  return withTransaction(async (client) => {
    const res = await client.query<ReportRow>(
      'SELECT * FROM reports WHERE id = $1 AND deleted_at IS NULL FOR UPDATE',
      [input.reportId]
    );
    const current = res.rows[0];
    if (!current) {
      throw new HttpError(404, 'Laporan tidak ditemukan.');
    }

    if (
      input.expectedUpdatedAt &&
      new Date(input.expectedUpdatedAt).getTime() !== current.updated_at.getTime()
    ) {
      throw new HttpError(
        409,
        'Laporan telah diubah oleh admin lain. Muat ulang untuk melihat perubahan.'
      );
    }

    const check = validateStatusTransition(
      current.status,
      input.status,
      Boolean(current.verified_at)
    );
    if (!check.valid) {
      throw new HttpError(400, check.reason || 'Perubahan status tidak diizinkan.');
    }

    await client.query('UPDATE reports SET status = $2 WHERE id = $1', [
      input.reportId,
      input.status,
    ]);

    const updatedRes = await client.query<ReportRow>(
      `SELECT r.*, u.name AS reporter_name, u.email AS reporter_email, v.name AS verified_by_name
       FROM reports r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN users v ON v.id = r.verified_by
       WHERE r.id = $1`,
      [input.reportId]
    );
    return toAdminDTO(updatedRes.rows[0]);
  });
}

export async function softDeleteAdminReport(reportId: number): Promise<void> {
  const res = await query<{ id: number }>(
    `UPDATE reports
     SET deleted_at = NOW()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id`,
    [reportId]
  );
  if (res.rows.length === 0) {
    throw new HttpError(404, 'Laporan tidak ditemukan.');
  }
}
