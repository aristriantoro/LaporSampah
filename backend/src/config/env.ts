import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const rootEnv = path.resolve(__dirname, '../../../.env');
const backendEnv = path.resolve(__dirname, '../../.env');
if (fs.existsSync(rootEnv)) dotenv.config({ path: rootEnv });
else if (fs.existsSync(backendEnv)) dotenv.config({ path: backendEnv });

function intEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function requiredEnv(name: string, devFallback?: string): string {
  const val = process.env[name];
  if (val && val.trim().length > 0) return val.trim();
  if (process.env.NODE_ENV !== 'production' && devFallback) return devFallback;
  throw new Error(`Environment variable ${name} wajib diisi.`);
}

const normalizeOrigin = (val: string) => val.trim().replace(/\/+$/, '');

const allowedOrigins = new Set<string>(
  [
    process.env.FRONTEND_ORIGIN,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ]
    .filter((v): v is string => Boolean(v && v.trim().length > 0))
    .map(normalizeOrigin)
);

if (allowedOrigins.size === 0) {
  allowedOrigins.add('http://localhost:5173');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  isVercel: process.env.VERCEL === '1',
  port: intEnv('PORT', 4000),
  frontendOrigin:
    process.env.FRONTEND_ORIGIN
      ? normalizeOrigin(process.env.FRONTEND_ORIGIN)
      : process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : 'http://localhost:5173',
  allowedOrigins,
  trustProxy: process.env.TRUST_PROXY === 'true' || process.env.VERCEL === '1',
  databaseUrl: requiredEnv(
    'DATABASE_URL',
    'postgresql://laporsampah:laporsampah_dev_pw@localhost:5433/laporsampah'
  ),
  jwtSecret: requiredEnv('JWT_SECRET', 'dev_only_laporsampah_jwt_secret_minimum_32_chars_long'),
  sessionCookieName: process.env.SESSION_COOKIE_NAME || 'laporsampah_session',
  csrfCookieName: process.env.CSRF_COOKIE_NAME || 'laporsampah_csrf',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  cookieSameSite: (process.env.COOKIE_SAME_SITE as 'lax' | 'strict' | 'none') || 'lax',
  sessionTtlHours: intEnv('SESSION_TTL_HOURS', 24),
  rateLimit: {
    loginMax: intEnv('RATE_LIMIT_LOGIN_MAX', 5),
    loginWindowMin: intEnv('RATE_LIMIT_LOGIN_WINDOW_MIN', 15),
    registerMax: intEnv('RATE_LIMIT_REGISTER_MAX', 5),
    registerWindowMin: intEnv('RATE_LIMIT_REGISTER_WINDOW_MIN', 60),
    reportHourMax: intEnv('RATE_LIMIT_REPORT_HOUR_MAX', 5),
    reportDayMax: intEnv('RATE_LIMIT_REPORT_DAY_MAX', 20),
  },
  s3: {
    endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
    region: process.env.S3_REGION || 'us-east-1',
    bucket: process.env.S3_BUCKET || 'laporsampah-photos',
    accessKey: requiredEnv('S3_ACCESS_KEY', 'rustfsadmin'),
    secretKey: requiredEnv('S3_SECRET_KEY', 'rustfsadmin123'),
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== 'false',
    presignedExpiresSec: intEnv('S3_PRESIGNED_EXPIRES_SEC', 300),
  },
};
