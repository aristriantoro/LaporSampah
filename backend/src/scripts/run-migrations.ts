import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { Pool } from 'pg';

const rootEnv = path.resolve(__dirname, '../../../.env');
const backendEnv = path.resolve(__dirname, '../../.env');
if (fs.existsSync(rootEnv)) dotenv.config({ path: rootEnv });
else if (fs.existsSync(backendEnv)) dotenv.config({ path: backendEnv });

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL belum diatur di .env');
  }

  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const migrationsDir = path.resolve(__dirname, '../../../database/migrations');
    const files = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      console.log(`Menjalankan migrasi: ${file}...`);
      await pool.query(sql);
      console.log(`Selesai: ${file}`);
    }

    const res = await pool.query('SELECT PostGIS_Version() AS postgis_version');
    console.log('PostGIS aktif:', res.rows[0].postgis_version);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('Gagal menjalankan migrasi:', err);
  process.exit(1);
});
