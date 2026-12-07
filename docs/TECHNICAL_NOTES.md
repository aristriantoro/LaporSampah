# Catatan Teknis & Sinkronisasi Dokumen

Sesuai aturan proyek untuk tidak mengambil keputusan secara diam-diam ketika terdapat perbedaan antar dokumen (`PRD v0.2`, `SKILL (4).md`, `DESAIN.md`, dan Master Prompt), berikut catatan teknis lengkap yang diterapkan:

## 1. Logo Aplikasi (`LOGO.jpeg`)
- **Perbedaan:** Master Prompt menyebut "logo PNG LaporSampah", sedangkan file yang tersedia di workspace adalah `LOGO.jpeg`.
- **Implementasi:** File asli `LOGO.jpeg` digunakan langsung apa adanya (`frontend/src/assets/logo.jpeg` dan `frontend/public/logo.jpeg`) tanpa menggambar ulang atau mengubah bentuk/teksnya.

## 2. Peta Interaktif vs SVG Statis (`DESAIN.md` vs Master Prompt & PRD)
- **Perbedaan:** `DESAIN.md` dirancang untuk prototipe HTML statis dengan peta SVG ilustratif, sedangkan Master Prompt dan PRD v0.2 Bagian 19 mewajibkan peta dinamis menggunakan **Leaflet**, **React Leaflet**, **OpenStreetMap**, **GeoJSON**, dan **Turf.js** + **PostGIS**.
- **Implementasi:** Aplikasi menggunakan Leaflet + React Leaflet + tile OpenStreetMap + GeoJSON batas resmi BIG, dengan warna, status badge, legenda, state error/loading/kosong, dan hierarki tipografi yang tetap mengikuti `DESAIN.md` dan `SKILL (4).md`.

## 3. Field Registrasi (`SKILL (4).md` vs Master Prompt)
- **Perbedaan:** `SKILL (4).md` mencantumkan persetujuan kebijakan privasi singkat (PRD OQ-15), sementara Master Prompt juga meminta field **Konfirmasi password**.
- **Implementasi:** Halaman Daftar (`/register`) menyertakan kedua syarat tersebut: `Nama Lengkap`, `Email`, `Password` (min. 8 karakter), `Konfirmasi Password`, dan checkbox persetujuan kebijakan privasi singkat (rujukan UU No. 27 Tahun 2022).

## 4. Transisi Status Laporan (`OQ-04`) & Soft Delete (`OQ-02`)
- **Perbedaan:** Master Prompt meringkas alur `Dilaporkan → Diproses → Selesai` tanpa melompat tahapan; PRD v0.2 (`OQ-04`) mengizinkan koreksi mundur 1 langkah (`Diproses → Dilaporkan`, `Selesai → Diproses`) namun melarang melompat (`Dilaporkan ↔ Selesai`). Untuk laporan tidak valid (`OQ-02`), skema Master Prompt menyertakan `deleted_at`.
- **Implementasi:** Backend (`validateStatusTransition`) dan UI admin mendukung transisi berurutan 1 langkah (maju maupun koreksi 1 langkah mundur) dengan dialog konfirmasi, melarang lompatan langsung, mewajibkan `verified_at IS NOT NULL` sebelum `Diproses`/`Selesai`, serta menyediakan soft-delete (`deleted_at`) di detail laporan admin.

## 5. Sumber Data Batas Wilayah Resmi (`OQ-09`)
- **Sumber yang digunakan:** Badan Informasi Geospasial (BIG) melalui layanan resmi `https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/` (`BATAS_KABKOTA_AR`, `BATAS_KECAMATAN_AR`, `BATAS_DESAKEL_AR`, Edisi Juni 2026, `EPSG:4326`).
- **Verifikasi:** Dataset resmi memuat tepat **1 Kota Bandar Lampung**, **20 Kecamatan**, dan **126 Kelurahan**, seluruhnya tervalidasi di PostGIS (`ST_IsValid`) dengan koordinat 2D WGS84 (`ST_Force2D`).

## 6. Penyimpanan Foto Privat Kompatibel S3 (`OQ-10`)
- **Implementasi:** Backend terintegrasi dengan protokol S3 resmi (`@aws-sdk/client-s3`) yang diuji secara lokal menggunakan server S3-compatible **RustFS** di luar folder repository, serta dapat langsung diarahkan ke AWS S3 / Cloudflare R2 / MinIO melalui environment variables (`S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`). Foto diakses melalui endpoint terkendali otorisasi `/api/reports/:id/photo` agar foto laporan yang belum diverifikasi tidak dapat diakses publik.

## 7. Desain Google Stitch (`OQ-11`)
- Aset Google Stitch belum disertakan di workspace, sehingga implementasi visual mengikuti token desain dan komponen yang tertulis pada `SKILL (4).md` dan `DESAIN.md` (palet `#1565C0`, `#F5F8FB`, `#FFFFFF`, `#2E7D32`, `#EF6C00`, `#C62828`, `#12263A`, font `Inter`, Material Symbols Outlined).
