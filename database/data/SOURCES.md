# Dokumentasi Sumber Data Spasial Wilayah Kota Bandar Lampung

## 1. Sumber Resmi Data
- **Instansi Wali Data:** Badan Informasi Geospasial (BIG) Republik Indonesia
- **Portal / Layanan:** Geoservices BIG — ArcGIS REST Services (`https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/`)
- **Dataset yang Digunakan:**
  1. **Batas Kota Bandar Lampung (`BATAS_KABKOTA_AR`):**
     - Endpoint: `https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0`
     - Filter query: `UPPER(NAMOBJ) LIKE '%BANDAR LAMPUNG%'`
     - File lokal: `bandar_lampung_city_raw.geojson`
     - Jumlah fitur: 1 (`Kota Bandar Lampung`, Kode PUM `18.71`, Provinsi Lampung)
     - Metadata BIG: `TASWIL5000020260612KABKOTA` (Edisi Juni 2026)
  2. **Batas 20 Kecamatan Kota Bandar Lampung (`BATAS_KECAMATAN_AR`):**
     - Endpoint: `https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KECAMATAN_AR/MapServer/0`
     - Filter query: `UPPER(WADMKK) LIKE '%BANDAR LAMPUNG%'`
     - File lokal: `bandar_lampung_kecamatan_raw.geojson`
     - Jumlah fitur: 20 kecamatan (sesuai cakupan resmi Kota Bandar Lampung)
     - Metadata BIG: `TASWIL1000020260612KECAMATAN_AR` (Edisi Juni 2026)
  3. **Batas Kelurahan Kota Bandar Lampung (`BATAS_DESAKEL_AR`):**
     - Endpoint: `https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_DESAKEL_AR/MapServer/0`
     - Filter query: `UPPER(WADMKK) LIKE '%BANDAR LAMPUNG%'`
     - File lokal: `bandar_lampung_kelurahan_raw.geojson`
     - Jumlah fitur: 126 kelurahan
     - Metadata BIG: `TASWIL1000020260612DESAKEL_AR` (Edisi Juni 2026)

## 2. Sistem Koordinat & Validasi Geometri
- **Sistem Referensi Spasial:** WGS 84 / `EPSG:4326` (`outSR=4326`).
- **Tipe Geometri:** `Polygon` / `MultiPolygon` (dinormalisasi ke `MultiPolygon` via `ST_Multi` saat impor ke PostGIS).
- **Validasi Geometri:** Seluruh geometri divalidasi dengan `ST_IsValid` di PostGIS (dan dinormalisasi dengan `ST_MakeValid` jika terdapat self-intersection ringan sebelum dimasukkan ke tabel `administrative_areas` yang memiliki constraint `CHECK (ST_IsValid(geometry))`).

## 3. Lisensi & Status Batas Wilayah
- **Hak Cipta:** Badan Informasi Geospasial (BIG).
- **Status Batas Wilayah:** Berdasarkan metadata BIG pada atribut `REMARK` dan `Status`, sebagian segmen batas mengacu pada Berita Acara Kesepakatan dan Peraturan Daerah terkait (mis. `Perda 12 Tahun 2012`, `Hasil Kesepakatan | Verifikasi Teknis 2024`), sementara sebagian peta dasar nasional bersifat indikatif.
- **Aturan Aplikasi:** Tidak ada fallback lingkaran radius atau polygon buatan manual. Validasi lokasi menggunakan `Turf.js` (`booleanPointInPolygon` dengan `ignoreBoundary: false`) di frontend dan `PostGIS` (`ST_Covers`) di backend.

## 4. Daftar 20 Kecamatan (Terverifikasi dari Dataset BIG)
1. Bumi Waras
2. Enggal
3. Kedamaian
4. Kedaton
5. Kemiling
6. Labuhan Ratu
7. Langkapura
8. Panjang
9. Rajabasa
10. Sukabumi
11. Sukarame
12. Tanjung Senang
13. Tanjungkarang Barat
14. Tanjungkarang Pusat
15. Tanjungkarang Timur
16. Telukbetung Barat
17. Telukbetung Selatan
18. Telukbetung Timur
19. Telukbetung Utara
20. Way Halim
