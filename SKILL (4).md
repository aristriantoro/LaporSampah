---
name: laporsampah-design
description: Panduan desain UI/UX dan sistem desain untuk aplikasi web LaporSampah (sistem pelaporan titik sampah di Kota Bandar Lampung, prototype akademik/kompetisi) berdasarkan PRD v0.2. Gunakan skill ini setiap kali pengguna meminta membuat, merevisi, mereview, atau mengimplementasikan tampilan LaporSampah, termasuk Beranda, form laporan (foto, lokasi, deskripsi), validasi wilayah, peta publik, daftar dan detail laporan, Laporan Saya, login/daftar, dashboard admin, verifikasi, ubah status (Dilaporkan, Diproses, Selesai), komponen, warna, tipografi, copywriting antarmuka, state kosong/error/sukses, prototipe HTML/Tailwind/React, atau konversi desain Google Stitch menjadi kode, bahkan jika pengguna tidak menyebut kata "skill" atau "desain". Gunakan juga bila pengguna ingin tampilan senada dengan layar LaporSampah yang sudah ada atau aplikasi pelaporan warga berbahasa Indonesia bergaya sama. Jangan dipakai untuk fitur di luar pelaporan titik sampah.
---

# LaporSampah — Skill Desain

Aturan desain dan kode antarmuka LaporSampah yang konsisten dengan PRD v0.2. Isinya adalah aturan, bukan inspirasi bebas.

**Prinsip produk:** ONE PROBLEM — ONE PURPOSE — ONE CLEAR SOLUTION.
**Judul:** LaporSampah — Sistem Pelaporan Titik Sampah di Kota Bandar Lampung.
**Tagline:** Temukan. Laporkan. Bersihkan.
**Alur inti:** Login → Temukan → Foto → Lokasi → Validasi Wilayah → Laporkan → Admin menyetujui → Tampil di peta → Status penanganan.
**Gaya:** modern, bersih, sederhana, Smart City, lingkungan, profesional. Mobile-first (laporan dibuat di lokasi); dashboard admin desktop-first. Seluruh teks UI berbahasa Indonesia. Output: HTML tunggal (Tailwind CDN) atau komponen React + Tailwind.

## 0. Urutan sumber kebenaran

1. **Desain Google Stitch** = sumber visual utama (layout, tipografi, warna, spacing, card, button, navigasi, responsif). Bila file atau tangkapan layar tersedia, baca dulu dan ikuti.
2. **PRD v0.2** = perilaku, teks, aturan data, batas fitur.
3. **Bagian 2–3 dan 5–6 skill ini** = nilai bawaan **sementara** untuk hal yang belum ada di Stitch. Sebut sebagai "sementara (menunggu Stitch)", jangan disebut desain Stitch.

Bila Stitch bertentangan dengan PRD, jangan memilih diam-diam: tulis sebagai **OPEN QUESTION** dan tanyakan kepada pengguna. Elemen yang tidak ada di Stitch (Masuk/Daftar, Laporan Saya, dashboard admin) dirancang dengan komponen Stitch yang ada, lalu dicatat sebagai **deviasi**.

Sebelum mendesain dari Stitch, catat tabel token singkat: halaman, komponen, warna, tipografi, spacing, button, card, navigasi, perilaku responsif.

| Hal | Status |
|---|---|
| Teks baku (bagian 8), alur, aturan privasi, tiga status, polygon, batas fitur | **Tetap** (PRD) |
| Arah palet biru-hijau-putih; hijau=sukses, oranye=peringatan, merah=error/di luar wilayah; nav Beranda-Peta-Laporan-Laporkan | **Tetap** (PRD, masih DRAF tapi tidak bertentangan) |
| Nilai hex, skala huruf, radius, spacing, breakpoint, bentuk komponen | **Sementara** (usulan skill) |
| Headline Beranda, rujukan logo kampus | Berasal dari brief awal pengguna, **bukan dari PRD**; tetap pakai, tandai sumbernya |

## 1. Batas fitur

**Dilarang ada di antarmuka (Non-Goal):** bank sampah, jual beli, penjemputan/jadwal pickup, chatbot, forum, komentar, like, share, reward, poin, leaderboard, donasi, edukasi sebagai fitur utama, prediksi AI, IoT, smart bin, pelacakan kendaraan/petugas, pembayaran, **kategori jenis sampah**, laporan anonim, status selain tiga yang ditetapkan, wilayah di luar Kota Bandar Lampung.

**Ditunda ke V2 (jangan dibuat di MVP):** filter status di peta publik, posisi pengguna di peta publik, jumlah laporan dan preview peta di Beranda (kecuali Stitch memuatnya), notifikasi email, reset password mandiri, riwayat perubahan status.

Bila elemen tidak membantu alur Temukan → Foto → Lokasi → Validasi Wilayah → Laporkan → Tampil di Peta, jangan dibuat. Lebih baik sedikit elemen rapi daripada banyak menu, dashboard, atau grafik. Bila pengguna memintanya, jelaskan singkat bahwa itu di luar scope PRD dan tawarkan versi yang selaras.

## 2. Token visual (sementara, menunggu Stitch)

Palet utama biru, hijau, putih. Semua pasangan teks di bawah sudah dihitung ≥ 4,5:1 (WCAG 2.1 AA).

| Token | Nilai | Penggunaan | Kontras |
|---|---|---|---|
| biru | `#1565C0` | CTA, tautan, elemen utama | 5,75 di putih |
| biru-teks / biru-muda | `#0D47A1` / `#DCEBFA` | pill Diproses, banner info | 7,11 |
| hijau | `#2E7D32` | keberhasilan, ikon sukses | 5,13 di putih |
| hijau-teks / hijau-muda | `#1B5E20` / `#DDF2DE` | pill Selesai, banner sukses | 6,68 |
| oranye-teks / oranye-muda | `#9A4A00` / `#FFE8CC` | pill Dilaporkan, banner peringatan | 5,27 |
| oranye-aksen | `#EF6C00` | **hanya grafis non-teks** ≥ 24 px (marker peta, garis, ikon besar) | 3,08 (cukup untuk grafis, **gagal untuk teks**) |
| merah | `#C62828` | error, lokasi di luar wilayah, tombol bahaya | 5,62 di putih |
| merah-teks / merah-muda | `#8E1B1B` / `#FFE0DE` | banner error | 7,31 |
| latar | `#F5F8FB` | latar halaman | |
| permukaan | `#FFFFFF` | card, panel | |
| teks | `#12263A` | teks utama | 14,44 di latar |
| teks sekunder | `#5B6B7B` | keterangan | 5,14 di latar |
| garis | `#DBE4EE` | border dekoratif card/divider | |
| garis-input | `#6B7C8F` | border input dan kontrol (butuh ≥ 3:1) | 4,28 |
| netral / netral-teks | `#E6EAEF` / `#3F4A56` | label "Menunggu verifikasi" | 7,47 |

**Aturan warna:**
- Jangan menambah warna di luar tabel; untuk varian pakai opasitas.
- **Teks oranye selalu memakai `oranye-teks` (`#9A4A00`)**, bukan `#EF6C00`. Teks putih di atas latar oranye `#EF6C00` dilarang (3,08:1).
- Warna bukan satu-satunya pembeda: status selalu ikon + teks; marker peta dibedakan juga oleh bentuk atau ikon.

### Konfigurasi Tailwind (salin utuh)

```js
tailwind.config = { theme: { extend: {
  colors: {
    "primary":"#1565C0","on-primary":"#FFFFFF","primary-container":"#DCEBFA","on-primary-container":"#0D47A1",
    "secondary":"#2E7D32","on-secondary":"#FFFFFF","secondary-container":"#DDF2DE","on-secondary-container":"#1B5E20",
    "warning":"#EF6C00","warning-container":"#FFE8CC","on-warning-container":"#9A4A00",
    "error":"#C62828","on-error":"#FFFFFF","error-container":"#FFE0DE","on-error-container":"#8E1B1B",
    "background":"#F5F8FB","surface":"#FFFFFF","on-surface":"#12263A","on-surface-variant":"#5B6B7B",
    "outline":"#6B7C8F","outline-variant":"#DBE4EE",
    "neutral-container":"#E6EAEF","on-neutral-container":"#3F4A56",
    "inverse-surface":"#12263A","inverse-on-surface":"#F5F8FB"
  },
  borderRadius:{"DEFAULT":"0.5rem","lg":"0.75rem","xl":"1rem","full":"9999px"},
  fontFamily:{ sans:["Inter","system-ui","sans-serif"], mono:["ui-monospace","SFMono-Regular","Menlo","monospace"] },
  fontSize:{
    "title":["28px",{lineHeight:"36px",letterSpacing:"-0.01em",fontWeight:"700"}],
    "heading":["20px",{lineHeight:"28px",fontWeight:"600"}],
    "body":["16px",{lineHeight:"24px",fontWeight:"400"}],
    "caption":["14px",{lineHeight:"20px",fontWeight:"400"}],
    "label":["12px",{lineHeight:"16px",letterSpacing:"0.02em",fontWeight:"600"}]
  }
}}};
```

Peringatan: `warning` (`#EF6C00`) hanya untuk fill/garis grafis. Teks dan ikon kecil oranye memakai `text-on-warning-container`.

## 3. Tipografi, spacing, radius

- Font ikut Stitch. Bawaan sementara: **Inter** dengan cadangan `system-ui`. Badan teks **minimal 16 px**; isian form 16 px agar iOS tidak memperbesar layar.
- Hierarki: tiga ukuran utama per halaman (`title`, `heading`, `body`); `caption` dan `label` hanya untuk keterangan, badge, penghitung.
- Spacing kelipatan 4 px (4, 8, 12, 16, 24, 32). Radius card 12–16 px (`rounded-xl`), tombol 12 px (`rounded-lg`), badge `rounded-full`.
- Bayangan lembut (`shadow-sm`); gradien hanya pada hero Beranda (`from-primary to-[#0D47A1]`).
- Interaksi: `active:scale-[0.98]`, `transition-colors`; hormati `prefers-reduced-motion`.

## 4. Logo dan identitas

- Tulis **"LaporSampah"** persis (satu kata, dua huruf kapital).
- Logo sederhana: pin lokasi dengan simbol tempat sampah atau tanda centang.
- Bila logo Universitas Teknokrat Indonesia atau instansi diberikan, taruh proporsional di footer atau Beranda; bila tidak, pakai placeholder berlabel jelas. **Jangan membuat lambang resmi pemerintah.**
- Prototype akademik/kompetisi: jangan mengklaim sistem resmi Pemkot atau Dinas Lingkungan Hidup. Admin adalah peran simulasi.
- **Footer setiap layar publik:** "Prototipe akademik. Bukan sistem resmi Pemerintah Kota Bandar Lampung atau Dinas Lingkungan Hidup."

## 5. Setup teknis dan layout (shell)

### Head standar

```html
<html lang="id">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet"/>
<script src="https://cdn.tailwindcss.com"></script>
<style>
  .pb-safe{padding-bottom:env(safe-area-inset-bottom,0px);}
  .pt-safe{padding-top:env(safe-area-inset-top,0px);}
  :focus-visible{outline:3px solid #1565C0;outline-offset:2px;border-radius:4px;}
  @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;}}
</style>
```

Jangan memakai `user-scalable=no` atau `maximum-scale=1` (menghalangi zoom). Ikon: **Material Symbols Outlined**; ikon terisi `style="font-variation-settings:'FILL' 1;"`; tombol ikon wajib `aria-label`.

### Jenis layout

Setiap layar mendeklarasikan `<meta name="shell-type" content="...">`.

| shell-type | Halaman | Struktur |
|---|---|---|
| `public` | `/`, `/map`, `/reports`, `/reports/:id`, `/my-reports` | Header `h-16` (logo, nama, Masuk/Daftar atau avatar) + bottom nav 4 item di mobile; bar atas di tablet/desktop |
| `auth` | Masuk, Daftar | Kartu tengah `max-w-md`, tanpa bottom nav |
| `report_flow` | `/report`, halaman sukses | Header dengan tombol kembali, tanpa bottom nav, **bar aksi lengket bawah** berisi "Kirim Laporan" (+ `pb-safe`) |
| `admin` | `/admin` dan detailnya | Sidebar `w-64` + header `h-16`; di mobile sidebar jadi drawer; tabel jadi card |

## 6. Navigasi

- Menu utama (urutan tetap): **Beranda `home`, Peta `map`, Laporan `list_alt`, Laporkan `add_a_photo`**. Item Laporkan tampil menonjol (pil biru).
- **Laporkan Sampah** = CTA utama (tombol biru penuh, satu per layar).
- Karena login wajib: **Masuk/Daftar** (belum login) atau **Laporan Saya** dan **Keluar** (sudah login, di menu avatar). Admin juga melihat **Admin**.
- Desktop dan tablet: bar atas. Mobile: bar bawah 4 item, mudah dijangkau ibu jari, dengan padding bawah agar konten tidak tertutup. Aktif: `font-semibold text-primary` + `aria-current="page"`.
- Pengguna belum login yang menekan "Laporkan Sampah" diarahkan ke login lalu kembali ke form.
- Sidebar admin hanya: Laporan Masuk, Peta Sebaran, Keluar.

Rute: `/` Beranda, `/report` Laporkan, `/map` Peta, `/reports` Daftar, `/reports/:id` Detail, `/my-reports` Laporan Saya, `/admin` Admin, serta halaman login dan daftar.

## 7. Komponen

**Tombol.** Tinggi minimal 48 px (area sentuh ≥ 44 px). Tiga varian: utama (biru penuh), sekunder (garis biru), bahaya (merah; hanya aksi destruktif admin). Tombol nonaktif tampak jelas (`disabled` + `aria-disabled`) dan alasannya terbaca di dekatnya.

**Card laporan.** Urutan isi: foto (rasio 16:10, `alt` = deskripsi laporan), deskripsi singkat (maks. 2 baris), lokasi ("Kedaton, Bandar Lampung"), tanggal ("2 Desember 2026"), pill status, tombol "Lihat Detail". Tanpa elemen sosial. Grid 1 kolom mobile, 2 tablet, 3 desktop; **12 per halaman**.

**Pill status (tepat tiga).** Format: `inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-label` + ikon 16 px + teks.

| Status | Gaya | Ikon |
|---|---|---|
| Dilaporkan | `bg-warning-container text-on-warning-container` (oranye) | `flag` |
| Diproses | `bg-primary-container text-on-primary-container` (biru) | `autorenew` |
| Selesai | `bg-secondary-container text-on-secondary-container` (hijau) | `check_circle` terisi |

**Label "Menunggu verifikasi":** `bg-neutral-container text-on-neutral-container` + ikon `schedule`, tampil **berdampingan** dengan pill status bagi pemilik laporan (Laporan Saya) dan admin. Ini label atas `verified_at = null`, **bukan status baru**, dan tidak tampil di tampilan publik.

**Banner validasi.** Sukses: hijau + ikon `check_circle` (`role="status"`). Gagal: merah + ikon `error` (`role="alert"`). Peringatan: oranye. Selalu ikon + teks.

**Form.** Label di atas input (bukan hanya placeholder). Pesan error di bawah field, dihubungkan dengan `aria-describedby`, input `aria-invalid="true"`. Border input memakai `outline` (`#6B7C8F`). Pelaporan hanya tiga bagian: foto, lokasi, deskripsi. `autocomplete` benar pada login (`email`, `current-password`, `new-password`).

**Toast.** `bg-inverse-surface text-inverse-on-surface rounded-xl`, di atas bottom nav, `role="status"`, hilang ±3 detik. Galat penting memakai banner di tempat.

**Loading / kosong / error.** Loading: skeleton kartu + "Memuat data…". Kosong: ikon `inbox` + teks baku. Error: ikon `error` + teks baku + tombol "Coba Lagi".

## 8. Teks antarmuka baku (gunakan persis)

| State | Teks |
|---|---|
| Memuat | Memuat data… |
| Kosong | Belum ada laporan sampah. |
| Error umum | Terjadi kesalahan. Silakan coba lagi. |
| GPS gagal | Lokasi tidak dapat diperoleh. Pastikan izin lokasi telah diberikan. |
| Di dalam wilayah | ✓ Lokasi berada di wilayah Kota Bandar Lampung. |
| Di luar wilayah (banner) | ✕ Lokasi berada di luar wilayah Kota Bandar Lampung. |
| Di luar wilayah (lengkap) | Lokasi berada di luar wilayah Kota Bandar Lampung. Laporan hanya dapat dibuat di dalam wilayah Kota Bandar Lampung. |
| Upload error | Foto tidak dapat diproses. Gunakan JPG, PNG, atau WEBP. |
| Foto belum ada | Silakan unggah foto sampah. |
| Lokasi belum ada | Silakan tentukan lokasi. |
| Deskripsi kosong | Deskripsi laporan belum diisi. |
| Sukses | Laporan berhasil dikirim. |
| CTA utama | Laporkan Sampah |
| Login gagal | Email atau password salah. |

Teks untuk "perlu login", "tidak berhak", dan 404 menyesuaikan Stitch. Bila Stitch belum ada, pakai usulan sederhana dan tandai sebagai usulan: "Silakan masuk untuk melanjutkan.", "Anda tidak memiliki akses ke halaman ini.", "Halaman tidak ditemukan."

**Nada:** singkat, ramah, tidak menyalahkan, bahasa Indonesia baku. Hindari istilah teknis ("polygon", "geocoding", "point-in-polygon") di antarmuka.

## 9. Layar

### Beranda (`/`)
Logo, nama, tagline, headline **"Temukan Sampah? Laporkan Lokasinya."**, subheadline **"Bantu mencatat titik sampah di Kota Bandar Lampung melalui foto dan lokasi yang jelas."**, tombol "Laporkan Sampah", penanda **"Wilayah Layanan: Kota Bandar Lampung"** (ikon `location_city`, tampil tanpa login). Hero memakai gradien biru. Jumlah laporan dan preview peta hanya bila Stitch memuatnya; bila dimuat, hitung hanya laporan terverifikasi.

### Laporkan Sampah (`/report`)
Satu halaman, tiga bagian berurutan:
1. **Foto.** Tombol "Ambil Foto" (`<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment">`) dan "Unggah dari Perangkat"; preview sebelum kirim, tombol "Ganti Foto"; JPG, JPEG, PNG, WEBP; maks. 5 MB; satu foto.
2. **Lokasi.** Tombol "Gunakan Lokasi Saya" (`my_location`) dan peta untuk klik lokasi; marker dapat digeser; lingkaran akurasi GPS; peringatan oranye bila akurasi > 100 m (tidak memblokir); chip kecamatan terdeteksi bila ada; banner validasi wilayah.
3. **Deskripsi.** Textarea, placeholder "Jelaskan kondisi sampah secara singkat.", 1–300 karakter, penghitung `0/300` (`aria-live="polite"`).

Tombol **Kirim Laporan** nonaktif sampai foto, lokasi, wilayah, dan deskripsi valid. Satu baris alasan yang kurang tampil di bawah tombol (mis. "Silakan tentukan lokasi."). Saat mengirim: "Mengirim…", tidak bisa diklik lagi (cegah kirim ganda); input tidak hilang bila gagal.

**Layar sukses:** ikon centang hijau besar, **"Laporan berhasil dikirim."**, nomor laporan (`font-mono`), lokasi (kecamatan), tanggal WIB, status Dilaporkan + label Menunggu verifikasi, catatan "Laporan menunggu pemeriksaan admin sebelum tampil di peta publik.", tombol "Lihat Laporan" (utama) dan "Kembali ke Beranda".

### Peta (`/map`)
- Peta Kota Bandar Lampung dengan **polygon batas administratif** (garis biru, isi biru transparan ±8%), selalu tampil. **Dilarang** memakai lingkaran radius sebagai pengganti batas.
- Marker hanya untuk laporan terverifikasi; warna **dan** ikon/bentuk sesuai status (marker memakai `oranye-aksen` untuk Dilaporkan). Posisi marker publik digeneralisasi (koordinat dibulatkan 3 desimal, OQ-03); jangan menampilkan angka koordinat.
- Popup: foto, deskripsi singkat, kecamatan, tanggal, status, tautan "Lihat Detail". Dapat ditutup dengan tombol dan Esc; marker tidak menutupi popup.
- Legenda status kecil. Atribusi peta tampil. Filter status dan posisi pengguna: V2.
- Kosong: "Belum ada laporan sampah."

### Daftar dan Detail (`/reports`, `/reports/:id`)
Daftar: grid card (bagian 7). Detail: foto, deskripsi, lokasi, kecamatan, peta kecil (presisi publik), tanggal, status. **Tanpa koordinat persis** untuk masyarakat. Laporan belum terverifikasi hanya dapat dibuka pemilik dan admin; selain itu tampilkan 404.

### Laporan Saya (`/my-reports`)
Card milik pengguna, termasuk yang belum diverifikasi (label "Menunggu verifikasi"). Pemilik juga hanya melihat lokasi berpresisi publik.

### Masuk / Daftar
Masuk: email, password (+ tombol tampilkan/sembunyikan). Daftar: nama, email, password (min. 8 karakter), persetujuan dengan tautan kebijakan privasi singkat. **Tanpa nomor telepon, tanpa login sosial.** Pesan gagal umum, tidak menyebut mana yang salah. "Lupa password?" mengarah ke catatan "Hubungi pengembang untuk reset" (reset mandiri tidak ada di MVP).

### Admin (`/admin`)
Fungsi sederhana, bukan sistem manajemen sampah:
- Chip filter: **Semua, Dilaporkan, Diproses, Selesai**; tambahan penyaring "Belum diverifikasi".
- Daftar (tabel di desktop, card di mobile, terbaru dahulu): foto kecil, deskripsi, kecamatan, tanggal, akun pelapor, pill status, penanda verifikasi.
- Detail: foto besar, **koordinat persis** (hanya admin, `font-mono`), kecamatan, deskripsi, akun pelapor (nama + email), peta.
- Aksi: **Setujui (verifikasi)**, **Cabut verifikasi**, **Ubah status** (tiga nilai; opsi tidak sah nonaktif). Hapus laporan spam (soft delete) hanya bila OQ-02 dikonfirmasi, dengan dialog konfirmasi.
- Konflik dua admin: banner "Laporan telah diubah oleh admin lain. Muat ulang untuk melihat perubahan." + tombol "Muat Ulang".
- Peta admin menampilkan semua laporan (terverifikasi: marker solid; belum: marker outline + ikon `schedule`).
- Tanpa grafik, statistik, atau dashboard tambahan.

## 10. Aturan status dan verifikasi

- Urutan status: **Dilaporkan → Diproses → Selesai.** Dilarang menambah ("Ditolak", "Positif", "Negatif", "Dibatalkan", dll.) tanpa keputusan baru.
- **Verifikasi** (admin) menentukan laporan boleh tampil publik; tidak mengubah status; dapat dicabut.
- **Diproses** dan **Selesai** hanya untuk laporan terverifikasi.
- Transisi satu langkah maju; mundur satu langkah hanya untuk koreksi; tidak boleh melompat (OQ-04). UI menonaktifkan opsi yang tidak sah.
- Laporan tidak valid: tidak diverifikasi dan tidak publik; tanpa status baru.

## 11. Peta dan data lokasi

- Validasi wilayah tampil segera setelah lokasi dipilih atau digeser, bukan hanya saat kirim.
- Data batas gagal dimuat: nonaktifkan pengiriman, tampilkan pesan; **tanpa fallback radius**.
- Peta gagal: state error di area peta + "Coba Lagi"; sisa halaman tetap berfungsi.
- Leaflet + tile OpenStreetMap dengan atribusi "© OpenStreetMap contributors". Jangan mengunci desain pada satu penyedia tile.
- Bila lingkungan memblokir CDN atau jaringan (mis. halaman terpublikasi dengan CSP ketat), jangan menggagalkan layar: gambar **peta skematis SVG** dengan siluet kota ilustratif, marker, dan label "Ilustrasi peta".
- **Jangan mengarang koordinat polygon asli.** Marker demo boleh perkiraan dan harus tampak di dalam siluet.
- Posisi marker publik dibulatkan; koordinat persis tidak pernah dikirim ke klien non-admin.

## 12. Responsif (mobile-first)

Titik henti sementara: ±360 px (mobile), 768 px (tablet), 1024 px (desktop); sesuaikan dengan Stitch.
- Tombol dan input mudah ditekan, jarak antar area sentuh cukup.
- Peta tidak terpotong; tinggi minimal 280 px di form mobile, `60dvh` di halaman peta.
- Teks panjang dipotong jelas (`line-clamp`); card tidak berantakan.
- Bottom nav tidak menutupi konten dan menghormati area aman perangkat.
- Tabel admin di mobile berubah menjadi card.

## 13. Aksesibilitas (WCAG 2.1 AA, usulan PRD)

- Kontras ≥ 4,5:1 untuk teks; kontrol dan border input ≥ 3:1. Gunakan hanya pasangan token bagian 2.
- Status dan validasi: ikon + teks, bukan warna saja.
- Semua input berlabel; pesan error terhubung ke field dan terbaca pembaca layar. Pesan dinamis: `aria-live` / `role="status"` / `role="alert"`.
- Seluruh alur selain pemilihan titik di peta dapat dipakai dengan keyboard; fokus selalu terlihat.
- Foto laporan punya teks alternatif (deskripsi laporan); foto dekoratif `alt=""`. Kontainer peta berlabel `aria-label`.
- Memilih titik di peta sulit bagi pengguna keyboard/pembaca layar; "Gunakan Lokasi Saya" menjadi alternatif. Alternatif non-visual: TBD.
- Hormati `prefers-reduced-motion`; hindari animasi tak perlu.

## 14. Privasi dan keamanan yang memengaruhi desain

- Jangan menampilkan koordinat persis kepada non-admin (UI, popup, atribut halaman, URL).
- Jangan menampilkan nama atau email pelapor di tampilan publik.
- Foto publik tanpa metadata lokasi: EXIF dihapus **di server**, jangan mengandalkan klien.
- Unggahan: batasi tipe dan ukuran di UI, validasi final tetap di server.
- Jangan menyimpan token atau data sensitif di `localStorage`/`sessionStorage`. Prototipe HTML menyimpan state di memori (variabel JS). Teks isian form dipertahankan bila sesi berakhir.
- Tindakan yang tidak diizinkan peran tertentu tidak dirender (bukan sekadar disembunyikan CSS).

## 15. Data contoh dan konvensi

- Semua data adalah simulasi. Kecamatan nyata Bandar Lampung (20): Bumi Waras, Enggal, Kedamaian, Kedaton, Kemiling, Labuhan Ratu, Langkapura, Panjang, Rajabasa, Sukabumi, Sukarame, Tanjung Karang Barat, Tanjung Karang Pusat, Tanjung Karang Timur, Tanjung Senang, Teluk Betung Barat, Teluk Betung Selatan, Teluk Betung Timur, Teluk Betung Utara, Way Halim.
- Nama jalan nyata (Raden Intan, Kartini, Teuku Umar, Imam Bonjol) hanya boleh muncul di teks deskripsi contoh. **Lokasi** laporan selalu berupa kelurahan/kecamatan hasil polygon, tanpa nama jalan (PRD: tanpa reverse geocoding, OQ-12). Nama pengguna generik (Rina Anggraini, Bagus Pratama).
- Waktu disimpan UTC, tampil **WIB**: `2 Des 2026, 14:32 WIB`.
- Nomor laporan = `id` laporan, tampil `font-mono`. Format penomoran belum ditetapkan PRD: jangan mengarang pola baru kecuali diminta.

## 16. Cara memakai skill ini

1. Konfirmasi apakah Stitch tersedia. Jika tidak, nyatakan bahwa token bagian 2 bersifat sementara.
2. Tentukan layar/komponen; ambil spesifikasi dari bagian 9 dan pilih `shell-type` (bagian 5).
3. Periksa batas fitur (bagian 1) sebelum menambah elemen.
4. Tulis desain/kode dengan teks baku bagian 8 persis; sediakan **semua state** (memuat, kosong, error, GPS error, di luar wilayah, upload error, sukses, 404).
5. Jalankan daftar periksa dan laporkan hasilnya jujur, termasuk yang tidak bisa diuji.

### Daftar periksa

- [ ] Hanya fitur yang ada di PRD; tidak ada Non-Goal maupun fitur V2
- [ ] Nama, tagline, wilayah layanan konsisten; disclaimer prototipe ada
- [ ] Tiga status saja: Dilaporkan (oranye), Diproses (biru), Selesai (hijau); "Menunggu verifikasi" hanya label
- [ ] Teks oranye memakai `#9A4A00`, bukan `#EF6C00`
- [ ] CTA "Laporkan Sampah" jelas dan tunggal per layar
- [ ] Form: foto, lokasi, deskripsi; tombol kirim nonaktif sampai valid; alasan terlihat
- [ ] Validasi wilayah tampil segera; teks baku persis
- [ ] Boundary polygon tampil di peta; tidak ada lingkaran radius
- [ ] Laporan belum terverifikasi tidak tampil publik
- [ ] Tidak ada koordinat persis, nama pelapor, atau email di tampilan publik
- [ ] State memuat, kosong, error, GPS, upload, sukses, 404 tersedia
- [ ] Responsif mobile/tablet/desktop; area sentuh ≥ 44 px; `aria-label` pada tombol ikon
- [ ] Kontras, keyboard, alt text; `lang="id"`; viewport tanpa `user-scalable=no`
- [ ] Deviasi dari Stitch dicatat; konflik PRD-Stitch ditandai OPEN QUESTION

## 17. Hal yang masih terbuka (jangan diputuskan sendiri)

- **OQ-11:** desain Stitch belum diterima; token bagian 2-3 sementara.
- **OQ-02:** penanganan laporan tidak valid (usulan soft delete) belum dikonfirmasi; jangan menambah status.
- **OQ-09:** file polygon resmi belum tersedia; desain harus mendukung state "batas wilayah belum dimuat".
- **OQ-15:** kebijakan data pribadi menunggu konfirmasi.
- Alternatif input lokasi non-visual, format nomor laporan, dan teks "perlu login/tidak berhak/404": belum ditetapkan.
- Penyedia tile peta, storage foto, dan hosting: belum final.
