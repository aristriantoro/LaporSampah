# LaporSampah — Sistem Pelaporan Titik Sampah di Kota Bandar Lampung

**Tagline:** *Temukan. Laporkan. Bersihkan.*

Aplikasi web full-stack mobile-first untuk pelaporan titik sampah di wilayah administratif Kota Bandar Lampung (20 kecamatan). Dibangun berdasarkan **PRD v0.2**, **SKILL Desain LaporSampah**, dan **DESAIN.md**.

> **Disclaimer:** Prototipe akademik. Bukan sistem resmi Pemerintah Kota Bandar Lampung atau Dinas Lingkungan Hidup.

---

## Arsitektur & Teknologi

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios, Leaflet & React Leaflet (OpenStreetMap), Turf.js (`@turf/boolean-point-in-polygon`)
- **Backend:** Node.js, Express.js, TypeScript, Argon2id (`argon2`), JWT `httpOnly` Cookie + CSRF double-submit protection, Multer + Sharp (validasi signature & penghapusan EXIF), Zod, Rate Limiting
- **Database:** PostgreSQL 16 + PostGIS (`ST_Covers`, `ST_MakeValid`, `ST_AsGeoJSON`, spatial index GiST)
- **Object Storage Foto:** S3-compatible private bucket (`@aws-sdk/client-s3`), diuji menggunakan RustFS lokal (juga kompatibel dengan MinIO, AWS S3, dan Cloudflare R2). Foto pengguna tidak disimpan di dalam repository.
- **Data Wilayah Resmi:** Badan Informasi Geospasial (BIG) — Geoservices RBI Batas Wilayah (`BATAS_KABKOTA_AR`, `BATAS_KECAMATAN_AR`, `BATAS_DESAKEL_AR` Edisi Juni 2026, WGS84 / `EPSG:4326`).

---

## Struktur Direktori

```
├── frontend/               # Aplikasi React + Vite + Tailwind + Leaflet + Turf.js
│   ├── public/logo.jpeg    # Logo resmi LaporSampah
│   └── src/
│       ├── assets/         # Logo asli LaporSampah
│       ├── components/     # LeafletMap, StatusBadge, Banner, ReportCard, dll.
│       ├── hooks/          # useAuth, useRegions
│       ├── layouts/        # PublicLayout (mobile bottom nav + desktop header), AdminLayout
│       ├── pages/          # Beranda, Masuk, Daftar, Laporkan, Peta, Daftar/Detail, Laporan Saya, Admin
│       ├── services/       # Axios client + CSRF interceptor
│       ├── types/          # Definisi tipe TypeScript
│       └── utils/          # Format WIB, Turf.js geospatial validator
├── backend/                # REST API Node.js + Express + TypeScript
│   ├── src/
│   │   ├── config/         # env, PostgreSQL pool, S3 client
│   │   ├── controllers/    # auth, region, report, admin
│   │   ├── middleware/     # auth JWT cookie, CSRF, rate limit, upload, error handler
│   │   ├── routes/         # Express routers
│   │   ├── services/       # Logika bisnis & transaksi PostGIS + S3
│   │   ├── utils/          # Validasi foto + hapus EXIF, transisi status, pembulatan koordinat
│   │   ├── validators/     # Skema validasi Zod
│   │   └── scripts/        # Runner migrasi, seed admin, impor spasial BIG
│   └── tests/              # Suite pengujian unit + integrasi API nyata
├── database/
│   ├── data/               # GeoJSON resmi BIG + SOURCES.md
│   ├── migrations/         # 001_init.sql (PostgreSQL + PostGIS)
│   └── seeds/              # Skrip seed & impor spasial
└── docs/                   # Dokumentasi API, Database, dan Catatan Teknis
```

---

## Prasyarat

1. **Node.js** v20+ (`node -v`)
2. **PostgreSQL** 14+ dengan ekstensi **PostGIS** dan **pgcrypto**
3. **Object Storage S3-compatible** (mis. RustFS, MinIO, AWS S3, atau Cloudflare R2)

---

## Cara Instalasi & Menjalankan Lokal

### 1. Konfigurasi Environment
Salin `.env.example` menjadi `.env`:
```powershell
Copy-Item .env.example .env
```
Pastikan `DATABASE_URL`, `JWT_SECRET`, `S3_*`, dan `ADMIN_SEED_*` sudah diisi dengan benar. Lihat [docs/DATABASE.md](docs/DATABASE.md) untuk panduan detail menyiapkan PostgreSQL + PostGIS dan bucket S3.

### 2. Instalasi Dependensi
```powershell
cd backend
npm install
cd ../frontend
npm install
```

### 3. Migrasi Database, Seed Admin, dan Impor Polygon BIG
Jalankan dari folder `backend`:
```powershell
npm run db:migrate
npm run db:seed-admin
npm run db:import-spatial
```

### 4. Menjalankan Aplikasi (Development)
Terminal 1 — Backend API (`http://localhost:4000`):
```powershell
cd backend
npm run dev
```

Terminal 2 — Frontend Vite (`http://localhost:5173`):
```powershell
cd frontend
npm run dev
```

### 5. Pengujian
```powershell
# Frontend unit & geo boundary tests
cd frontend
npm test

# Backend unit & full API + PostGIS + S3 integration tests
cd ../backend
npm test
```

---

## Dokumentasi Lanjutan

- [Dokumentasi Database & Spasial](docs/DATABASE.md)
- [Dokumentasi REST API](docs/API.md)
- [Catatan Teknis & Perbedaan Dokumen](docs/TECHNICAL_NOTES.md)
- [Sumber Data Spasial Resmi BIG](database/data/SOURCES.md)
