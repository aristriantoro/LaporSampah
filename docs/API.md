# Dokumentasi REST API — LaporSampah

Base URL lokal: `http://localhost:4000/api` (atau melalui Vite proxy `/api`).

Semua endpoint `POST`, `PATCH`, `DELETE` wajib menyertakan:
- Cookie sesi `httpOnly` (`laporsampah_session`) untuk endpoint terautentikasi
- Header `X-CSRF-Token` yang cocok dengan cookie `laporsampah_csrf` (diperoleh via `GET /api/auth/csrf` atau `GET /api/auth/me`)

---

## 1. Kesehatan Sistem
- **`GET /api/health`** (Publik)
  Mengembalikan status koneksi PostgreSQL, PostGIS, dan ketersediaan batas wilayah kota.

## 2. Autentikasi
- **`GET /api/auth/csrf`** (Publik) — Menerbitkan token CSRF.
- **`GET /api/auth/me`** (Publik/Sesi) — Mengembalikan profil pengguna aktif (`user: null` jika belum login).
- **`POST /api/auth/register`** (Publik, rate-limit: 5/jam/IP)
  Body: `{ name, email, password (min 8), confirmPassword, privacyAccepted: true }`.
  Membuat akun dengan `role: "user"` dan menerbitkan sesi cookie `httpOnly`.
- **`POST /api/auth/login`** (Publik, rate-limit: 5 gagal/15 menit/IP+email)
  Body: `{ email, password }`.
  Mengembalikan `"Email atau password salah."` (401) jika gagal.
- **`POST /api/auth/logout`** (Publik/Sesi) — Menghapus cookie sesi.

## 3. Wilayah Administratif
- **`GET /api/regions`** (Publik)
  Mengembalikan GeoJSON WGS84 (`EPSG:4326`) batas **Kota Bandar Lampung** (1 MultiPolygon) dan **20 Kecamatan** beserta metadata sumber BIG. Mengembalikan `503` jika data batas belum dimuat di database.

## 4. Laporan Masyarakat & Publik
- **`POST /api/reports`** (Wajib login; rate-limit: 5/jam dan 20/hari per user; mendukung `Idempotency-Key`)
  `multipart/form-data`: `photo` (JPG/JPEG/PNG/WEBP, maks. 5 MB), `latitude`, `longitude`, `description` (1–300 karakter).
  Server memvalidasi ulang signature file, menghapus metadata EXIF via Sharp, memvalidasi koordinat terhadap batas kota di PostGIS (`ST_Covers`), menentukan kecamatan & kelurahan, menyimpan foto ke bucket S3 privat, dan mencatat laporan dengan `status: "dilaporkan"` dan `verified_at: null`.
- **`GET /api/reports`** (Publik)
  Query: `page` (default `1`), `limit` (maks `12`), `forMap` (`true` untuk semua marker peta terverifikasi).
  Hanya mengembalikan laporan dengan `verified_at IS NOT NULL` dan `deleted_at IS NULL`. Koordinat dibulatkan ke 3 desimal; identitas pelapor tidak disertakan.
- **`GET /api/reports/:id`** (Publik untuk terverifikasi; Pemilik/Admin untuk belum terverifikasi)
  Mengembalikan `404` jika tidak ditemukan atau belum terverifikasi dan diakses pihak lain.
- **`GET /api/reports/:id/photo`** (Terverifikasi: publik; Belum terverifikasi: hanya pemilik/admin)
  Mengalirkan foto `.webp` bebas EXIF dari bucket S3 privat setelah validasi otorisasi.
- **`GET /api/me/reports`** (Wajib login)
  Mengembalikan laporan milik akun yang sedang login (termasuk yang belum diverifikasi) dengan pagination 12 per halaman.

## 5. Administrasi (Wajib Role `admin`)
- **`GET /api/admin/reports`**
  Query: `status` (`dilaporkan | diproses | selesai`), `verification` (`pending | verified`), `page`, `limit`, `forMap`.
  Mengembalikan daftar laporan beserta koordinat persis, nama & email pelapor, dan agregasi jumlah per status langsung dari PostgreSQL.
- **`GET /api/admin/reports/:id`**
  Detail lengkap laporan untuk admin (koordinat persis, identitas pelapor, verifikator).
- **`PATCH /api/admin/reports/:id/verify`**
  Body: `{ verified: boolean, expectedUpdatedAt?: string }`.
  Memverifikasi (`verified_at = NOW()`, `verified_by = admin.id`) atau mencabut verifikasi (hanya jika status `dilaporkan`). Mengembalikan `409 Conflict` bila `expectedUpdatedAt` sudah berubah oleh admin lain.
- **`PATCH /api/reports/:id/status`**
  Body: `{ status: "dilaporkan" | "diproses" | "selesai", expectedUpdatedAt?: string }`.
  Menerapkan aturan transisi berurutan satu langkah (maju atau koreksi 1 langkah mundur sesuai PRD OQ-04) dan mewajibkan laporan sudah terverifikasi untuk status `diproses`/`selesai`.
- **`DELETE /api/admin/reports/:id`**
  Soft-delete (`deleted_at = NOW()`) untuk laporan spam/tidak valid (PRD OQ-02).
