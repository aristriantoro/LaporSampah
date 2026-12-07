import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import { createApp } from '../src/app';
import { pool } from '../src/config/database';
import { deletePrivatePhoto, ensureBucketExists } from '../src/config/s3';
import { validateAndStripExif } from '../src/utils/image';
import { validateStatusTransition } from '../src/utils/status';

const app = createApp();

function mergeCookies(existingJar: string, setCookieHeader: string[] | string | undefined): string {
  const map = new Map<string, string>();
  for (const part of existingJar.split(';').map((s) => s.trim()).filter(Boolean)) {
    const eq = part.indexOf('=');
    if (eq > 0) map.set(part.slice(0, eq), part.slice(eq + 1));
  }
  if (setCookieHeader) {
    const list = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
    for (const c of list) {
      const kv = c.split(';')[0].trim();
      const eq = kv.indexOf('=');
      if (eq > 0) {
        const key = kv.slice(0, eq);
        const val = kv.slice(eq + 1);
        if (!val) map.delete(key);
        else map.set(key, val);
      }
    }
  }
  return Array.from(map.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

function getCookieValue(cookieJar: string, name: string): string {
  const match = cookieJar.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? match[1] : '';
}

describe('Unit Tests: Status Rules & Photo Validation', () => {
  it('enforces sequential status rules and verification requirement', () => {
    expect(validateStatusTransition('dilaporkan', 'diproses', false).valid).toBe(false);
    expect(validateStatusTransition('dilaporkan', 'diproses', true).valid).toBe(true);
    expect(validateStatusTransition('dilaporkan', 'selesai', true).valid).toBe(false);
    expect(validateStatusTransition('diproses', 'selesai', true).valid).toBe(true);
    expect(validateStatusTransition('selesai', 'diproses', true).valid).toBe(true);
    expect(validateStatusTransition('selesai', 'dilaporkan', true).valid).toBe(false);
  });

  it('rejects fake image files and strips EXIF metadata from valid JPEG uploads', async () => {
    await expect(
      validateAndStripExif({
        originalname: 'fake.jpg',
        mimetype: 'image/jpeg',
        size: 12,
        buffer: Buffer.from('not-an-image'),
      })
    ).rejects.toThrow();

    // Buat JPEG asli dengan metadata EXIF lalu verifikasi metadata EXIF hilang
    const jpegWithExif = await sharp({
      create: { width: 120, height: 90, channels: 3, background: { r: 30, g: 120, b: 200 } },
    })
      .jpeg()
      .withMetadata({
        exif: {
          IFD0: { Make: 'TestCamera', Copyright: 'SecretUser' },
        },
      })
      .toBuffer();

    const sanitized = await validateAndStripExif({
      originalname: 'sampah.jpg',
      mimetype: 'image/jpeg',
      size: jpegWithExif.length,
      buffer: jpegWithExif,
    });

    expect(sanitized.contentType).toBe('image/webp');
    expect(sanitized.key).toMatch(/^reports\/.*\.webp$/);
    const outMeta = await sharp(sanitized.buffer).metadata();
    expect(outMeta.exif).toBeUndefined();
    expect(outMeta.format).toBe('webp');
  });
});

describe('Integration & E2E API Tests (PostgreSQL + PostGIS + S3)', () => {
  const testCitizenEmail = `warga.test.${Date.now()}@laporsampah.local`;
  const testPassword = 'PasswordAman123!';
  let createdReportId: number | null = null;
  let createdPhotoKey: string | null = null;
  let createdUserId: string | null = null;
  let insideLat = -5.4292;
  let insideLng = 105.261;

  beforeAll(async () => {
    await ensureBucketExists();
    // Ambil titik pasti di dalam Kecamatan Kedaton langsung dari PostGIS
    const ptRes = await pool.query<{ lat: number; lng: number }>(
      `SELECT ST_Y(ST_PointOnSurface(geometry)) AS lat,
              ST_X(ST_PointOnSurface(geometry)) AS lng
       FROM administrative_areas
       WHERE type = 'kecamatan' AND name = 'Kedaton'
       LIMIT 1`
    );
    if (ptRes.rows[0]) {
      insideLat = Number(ptRes.rows[0].lat);
      insideLng = Number(ptRes.rows[0].lng);
    }
  });

  afterAll(async () => {
    if (createdReportId) {
      await pool.query('DELETE FROM reports WHERE id = $1', [createdReportId]);
    }
    if (createdUserId) {
      await pool.query('DELETE FROM users WHERE id = $1', [createdUserId]);
    }
    await pool.query("DELETE FROM users WHERE email LIKE 'warga.test.%@laporsampah.local'");
    if (createdPhotoKey) {
      await deletePrivatePhoto(createdPhotoKey).catch(() => {});
    }
    await pool.end();
  });

  it('completes the full core flow: health, regions, register, login, boundary checks, report, privacy, admin verify & status', async () => {
    // 1. Health & Regions
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.database).toMatchObject({
      connected: true,
      postgis: true,
      hasCityBoundary: true,
    });

    const regionsRes = await request(app).get('/api/regions');
    expect(regionsRes.status).toBe(200);
    expect(regionsRes.body.city.features).toHaveLength(1);
    expect(regionsRes.body.kecamatan.features).toHaveLength(20);

    // 2. CSRF token
    const csrfRes = await request(app).get('/api/auth/csrf');
    expect(csrfRes.status).toBe(200);
    let cookieJar = mergeCookies('', csrfRes.headers['set-cookie']);
    const csrfToken = getCookieValue(cookieJar, 'laporsampah_csrf') || csrfRes.body.csrfToken;

    // 3. Register citizen
    const regRes = await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookieJar)
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Warga Penguji',
        email: testCitizenEmail,
        password: testPassword,
        confirmPassword: testPassword,
        privacyAccepted: true,
      });
    expect(regRes.status).toBe(201);
    expect(regRes.body.user.role).toBe('user');
    createdUserId = regRes.body.user.id;
    cookieJar = mergeCookies(cookieJar, regRes.headers['set-cookie']);

    // Duplicate email rejected
    const dupRes = await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookieJar)
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Duplikat',
        email: testCitizenEmail,
        password: testPassword,
        confirmPassword: testPassword,
        privacyAccepted: true,
      });
    expect(dupRes.status).toBe(409);

    // 4. Logout & wrong login generic error
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', cookieJar)
      .set('X-CSRF-Token', csrfToken);
    cookieJar = mergeCookies(cookieJar, logoutRes.headers['set-cookie']);

    const badLogin = await request(app)
      .post('/api/auth/login')
      .set('Cookie', cookieJar)
      .set('X-CSRF-Token', csrfToken)
      .send({ email: testCitizenEmail, password: 'WrongPassword123' });
    expect(badLogin.status).toBe(401);
    expect(badLogin.body.error).toBe('Email atau password salah.');

    // Unauthenticated report rejected
    const unauthReport = await request(app)
      .post('/api/reports')
      .set('Cookie', cookieJar)
      .set('X-CSRF-Token', csrfToken)
      .field('latitude', String(insideLat))
      .field('longitude', String(insideLng))
      .field('description', 'Tumpukan sampah');
    expect(unauthReport.status).toBe(401);

    // 5. Login as citizen
    const loginRes = await request(app)
      .post('/api/auth/login')
      .set('Cookie', cookieJar)
      .set('X-CSRF-Token', csrfToken)
      .send({ email: testCitizenEmail, password: testPassword });
    expect(loginRes.status).toBe(200);
    const citizenCookie = mergeCookies(cookieJar, loginRes.headers['set-cookie']);

    // Citizen cannot access admin endpoints
    const forbiddenAdmin = await request(app)
      .get('/api/admin/reports')
      .set('Cookie', citizenCookie);
    expect(forbiddenAdmin.status).toBe(403);

    // 6. Outside boundary rejected
    const sampleJpeg = await sharp({
      create: { width: 100, height: 100, channels: 3, background: { r: 20, g: 100, b: 50 } },
    })
      .jpeg()
      .toBuffer();

    const outsideRes = await request(app)
      .post('/api/reports')
      .set('Cookie', citizenCookie)
      .set('X-CSRF-Token', csrfToken)
      .field('latitude', '-6.200000')
      .field('longitude', '106.816666')
      .field('description', 'Laporan di luar Bandar Lampung')
      .attach('photo', sampleJpeg, { filename: 'foto.jpg', contentType: 'image/jpeg' });
    expect(outsideRes.status).toBe(400);
    expect(outsideRes.body.error).toContain('di luar wilayah Kota Bandar Lampung');

    // 7. Inside boundary accepted + idempotency
    const idemKey = `test-idem-${Date.now()}`;
    const createRes = await request(app)
      .post('/api/reports')
      .set('Cookie', citizenCookie)
      .set('X-CSRF-Token', csrfToken)
      .set('Idempotency-Key', idemKey)
      .field('latitude', String(insideLat))
      .field('longitude', String(insideLng))
      .field('description', 'Tumpukan sampah plastik di pinggir jalan')
      .attach('photo', sampleJpeg, { filename: 'foto.jpg', contentType: 'image/jpeg' });
    expect(createRes.status).toBe(201);
    createdReportId = createRes.body.report.id;
    expect(createRes.body.report.status).toBe('dilaporkan');
    expect(createRes.body.report.isVerified).toBe(false);
    expect(createRes.body.report.kecamatan).toBe('Kedaton');

    const dbKeyRes = await pool.query<{ photo_url: string }>(
      'SELECT photo_url FROM reports WHERE id = $1',
      [createdReportId]
    );
    createdPhotoKey = dbKeyRes.rows[0].photo_url;

    // Double submit with same Idempotency-Key returns same report ID
    const doubleRes = await request(app)
      .post('/api/reports')
      .set('Cookie', citizenCookie)
      .set('X-CSRF-Token', csrfToken)
      .set('Idempotency-Key', idemKey)
      .field('latitude', String(insideLat))
      .field('longitude', String(insideLng))
      .field('description', 'Tumpukan sampah plastik di pinggir jalan')
      .attach('photo', sampleJpeg, { filename: 'foto.jpg', contentType: 'image/jpeg' });
    expect(doubleRes.status).toBe(201);
    expect(doubleRes.body.report.id).toBe(createdReportId);

    // 8. Unverified report hidden from public & photo blocked to public
    const publicListBefore = await request(app).get('/api/reports');
    expect(publicListBefore.status).toBe(200);
    expect(publicListBefore.body.items.some((r: { id: number }) => r.id === createdReportId)).toBe(
      false
    );

    const publicDetailBefore = await request(app).get(`/api/reports/${createdReportId}`);
    expect(publicDetailBefore.status).toBe(404);

    const publicPhotoBefore = await request(app).get(`/api/reports/${createdReportId}/photo`);
    expect(publicPhotoBefore.status).toBe(404);

    // Owner sees their own unverified report in /api/me/reports
    const myReportsRes = await request(app)
      .get('/api/me/reports')
      .set('Cookie', citizenCookie);
    expect(myReportsRes.status).toBe(200);
    expect(myReportsRes.body.items[0].id).toBe(createdReportId);
    expect(myReportsRes.body.items[0].isVerified).toBe(false);

    // 9. Admin login + verify + sequential status change
    const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@laporsampah.local';
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'GantiPasswordAdminYangKuat123!';
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .set('Cookie', cookieJar)
      .set('X-CSRF-Token', csrfToken)
      .send({ email: adminEmail, password: adminPassword });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('admin');
    const adminCookie = mergeCookies(cookieJar, adminLogin.headers['set-cookie']);

    // Admin sees exact coordinates & reporter identity
    const adminDetailRes = await request(app)
      .get(`/api/admin/reports/${createdReportId}`)
      .set('Cookie', adminCookie);
    expect(adminDetailRes.status).toBe(200);
    expect(adminDetailRes.body.report.reporter.email).toBe(testCitizenEmail);
    expect(adminDetailRes.body.report.exactLatitude).toBeCloseTo(insideLat, 4);

    // Cannot move to diproses before verify
    const statusBeforeVerify = await request(app)
      .patch(`/api/reports/${createdReportId}/status`)
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', csrfToken)
      .send({ status: 'diproses' });
    expect(statusBeforeVerify.status).toBe(400);

    // Verify report
    const verifyRes = await request(app)
      .patch(`/api/admin/reports/${createdReportId}/verify`)
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        verified: true,
        expectedUpdatedAt: adminDetailRes.body.report.updatedAt,
      });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.report.isVerified).toBe(true);

    // Stale expectedUpdatedAt returns 409 conflict
    const staleStatusRes = await request(app)
      .patch(`/api/reports/${createdReportId}/status`)
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        status: 'diproses',
        expectedUpdatedAt: adminDetailRes.body.report.updatedAt,
      });
    expect(staleStatusRes.status).toBe(409);

    // Jumping dilaporkan -> selesai rejected
    const jumpStatusRes = await request(app)
      .patch(`/api/reports/${createdReportId}/status`)
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        status: 'selesai',
        expectedUpdatedAt: verifyRes.body.report.updatedAt,
      });
    expect(jumpStatusRes.status).toBe(400);

    // Sequential dilaporkan -> diproses -> selesai
    const diprosesRes = await request(app)
      .patch(`/api/reports/${createdReportId}/status`)
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        status: 'diproses',
        expectedUpdatedAt: verifyRes.body.report.updatedAt,
      });
    expect(diprosesRes.status).toBe(200);
    expect(diprosesRes.body.report.status).toBe('diproses');

    const selesaiRes = await request(app)
      .patch(`/api/reports/${createdReportId}/status`)
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        status: 'selesai',
        expectedUpdatedAt: diprosesRes.body.report.updatedAt,
      });
    expect(selesaiRes.status).toBe(200);
    expect(selesaiRes.body.report.status).toBe('selesai');

    // 10. Verified report now visible publicly with rounded coordinates & NO personal data
    const publicDetailAfter = await request(app).get(`/api/reports/${createdReportId}`);
    expect(publicDetailAfter.status).toBe(200);
    expect(publicDetailAfter.body.report.status).toBe('selesai');
    expect(publicDetailAfter.body.report.reporter).toBeUndefined();
    expect(publicDetailAfter.body.report.exactLatitude).toBeUndefined();
    expect(publicDetailAfter.body.report.latitude).toBe(Math.round(insideLat * 1000) / 1000);
    expect(publicDetailAfter.body.report.longitude).toBe(Math.round(insideLng * 1000) / 1000);

    const publicPhotoAfter = await request(app).get(`/api/reports/${createdReportId}/photo`);
    expect(publicPhotoAfter.status).toBe(200);
    expect(publicPhotoAfter.headers['content-type']).toBe('image/webp');
  });
});
