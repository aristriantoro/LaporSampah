# Dokumentasi Database PostgreSQL + PostGIS — LaporSampah

## 1. Entitas Database

Sesuai **PRD v0.2 Bagian 13**, skema hanya memiliki **tiga entitas utama** (`database/migrations/001_init.sql`):

1. **`users`**
   - `id` (`UUID`, PK, `gen_random_uuid()`)
   - `name` (`VARCHAR(120)`, NOT NULL)
   - `email` (`VARCHAR(255)`, UNIQUE, NOT NULL)
   - `password_hash` (`TEXT`, Argon2id hash, NOT NULL)
   - `role` (`user_role` enum: `'user' | 'admin'`, default `'user'`)
   - `created_at`, `updated_at` (`TIMESTAMPTZ`)

2. **`administrative_areas`**
   - `id` (`UUID`, PK)
   - `name` (`VARCHAR(150)`, NOT NULL)
   - `type` (`admin_area_type` enum: `'city' | 'kecamatan' | 'kelurahan'`)
   - `geometry` (`geometry(MultiPolygon, 4326)`, NOT NULL, `CHECK (ST_IsValid(geometry))`)
   - `parent_id` (`UUID`, nullable FK ke `administrative_areas(id)`)
   - **Index spasial:** `CREATE INDEX idx_administrative_areas_geom ON administrative_areas USING GIST (geometry);`

3. **`reports`**
   - `id` (`INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 1001)`, PK — dipakai langsung sebagai nomor laporan `#1001`)
   - `user_id` (`UUID`, FK ke `users(id)`)
   - `photo_url` (`TEXT`, storage key privat di S3)
   - `latitude`, `longitude` (`NUMERIC(9,6)`, WGS84)
   - `location_name` (`VARCHAR(255)`, disusun dari kelurahan/kecamatan hasil poligon BIG)
   - `kecamatan` (`VARCHAR(120)`, NOT NULL)
   - `kelurahan` (`VARCHAR(120)`, nullable)
   - `description` (`VARCHAR(300)`, NOT NULL)
   - `status` (`report_status` enum: `'dilaporkan' | 'diproses' | 'selesai'`, default `'dilaporkan'`)
   - `verified_at` (`TIMESTAMPTZ`, nullable)
   - `verified_by` (`UUID`, nullable FK ke `users(id)`)
   - `created_at`, `updated_at`, `deleted_at` (`TIMESTAMPTZ`)
   - **Invariant constraint:** `CHECK (status = 'dilaporkan' OR verified_at IS NOT NULL)`

---

## 2. Cara Membuat Database & Mengaktifkan PostGIS

```sql
CREATE USER laporsampah WITH PASSWORD 'ganti_password_kuat';
CREATE DATABASE laporsampah OWNER laporsampah;
\c laporsampah
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
```

Lalu atur `DATABASE_URL` pada file `.env`:
```env
DATABASE_URL=postgresql://laporsampah:ganti_password_kuat@localhost:5433/laporsampah
```

---

## 3. Menjalankan Migrasi, Seed Admin, dan Impor Spasial

Dari direktori `backend/`:

```powershell
# 1. Jalankan migrasi tabel, enum, foreign key, constraint, dan index GiST
npm run db:migrate

# 2. Buat akun admin simulasi (kredensial diambil dari env ADMIN_SEED_*)
npm run db:seed-admin

# 3. Impor batas resmi Kota Bandar Lampung (1 kota, 20 kecamatan, 126 kelurahan) dari GeoJSON BIG
npm run db:import-spatial
```

> **Catatan:** Data laporan tidak pernah diisi data dummy oleh seed script. Saat pertama kali dijalankan, daftar laporan publik menampilkan kondisi kosong `"Belum ada laporan sampah."` hingga pengguna mendaftar dan mengirim laporan nyata.
