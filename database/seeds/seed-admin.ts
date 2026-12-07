import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import argon2 from 'argon2';

const rootEnv = path.resolve(__dirname, '../../.env');
const backendEnv = path.resolve(__dirname, '../../backend/.env');
if (fs.existsSync(rootEnv)) dotenv.config({ path: rootEnv });
else if (fs.existsSync(backendEnv)) dotenv.config({ path: backendEnv });

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const adminName = process.env.ADMIN_SEED_NAME || 'Bagus Pratama';
  const adminEmail = process.env.ADMIN_SEED_EMAIL;
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL belum diatur di .env');
  }
  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    throw new Error(
      'ADMIN_SEED_EMAIL dan ADMIN_SEED_PASSWORD (minimal 8 karakter) wajib diatur di environment variable'
    );
  }

  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const passwordHash = await argon2.hash(adminPassword, {
      type: argon2.argon2id,
    });

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, LOWER($2), $3, 'admin')
       ON CONFLICT (email) DO UPDATE
         SET name = EXCLUDED.name,
             password_hash = EXCLUDED.password_hash,
             role = 'admin',
             updated_at = NOW()
       RETURNING id, name, email, role, created_at`,
      [adminName.trim(), adminEmail.trim(), passwordHash]
    );

    console.log('Akun admin berhasil disiapkan:', result.rows[0]);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('Gagal seed admin:', err);
  process.exit(1);
});
