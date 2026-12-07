---
name: laporsampah-design-system
description: Sistem desain LaporSampah, prototipe akademik aplikasi pelaporan titik sampah Kota Bandar Lampung (Tailwind CSS, Inter, Material Symbols, palet biru). Gunakan skill ini setiap kali membuat, mengedit, atau memperluas halaman, komponen, atau layar untuk LaporSampah, termasuk halaman publik mobile, versi desktop, dashboard admin, formulir laporan, peta GIS, daftar laporan, badge status, state kosong/memuat/error, dan dialog. Gunakan juga jika pengguna menyebut "LaporSampah", "lapor sampah", "Bandar Lampung", "titik sampah", "Dilaporkan/Diproses/Selesai", atau meminta UI yang "konsisten dengan desain sebelumnya", walaupun tidak menyebut nama skill ini.
---

# Skill Desain LaporSampah

Panduan ini merangkum sistem desain yang dipakai pada seluruh layar prototipe LaporSampah (Beranda, Masuk, Daftar, Laporkan, Peta Publik, Laporan Publik, Detail, Laporan Saya, Admin, state khusus, dan versi Desktop). Tujuan: setiap layar baru terlihat dan berperilaku sama dengan layar yang sudah ada.

Output selalu berupa **satu file HTML mandiri** per layar dengan Tailwind CDN. Bahasa antarmuka: **Bahasa Indonesia**.

---

## 1. Konteks Produk

- **Nama**: LaporSampah. Prototipe akademik, bukan sistem resmi Pemkot Bandar Lampung atau Dinas Lingkungan Hidup (wajib ada pada footer Beranda).
- **Fungsi**: warga melaporkan titik sampah dengan foto, lokasi, dan keterangan singkat. Admin memverifikasi lalu mengubah status.
- **Wilayah layanan**: hanya di dalam batas administratif Kota Bandar Lampung.
- **Peran**: Pengunjung (publik), Pengguna masuk (contoh: Rina Putri), Admin (contoh: Budi Santoso).

### Model status (dua dimensi terpisah)

| Dimensi | Nilai | Visibilitas |
|---|---|---|
| **Verifikasi** | Menunggu verifikasi, Terverifikasi | Admin dan pelapor |
| **Status laporan** | Dilaporkan, Diproses, Selesai | Publik hanya untuk laporan Terverifikasi |

Aturan bisnis yang harus tercermin di UI:
1. Laporan baru: **Dilaporkan** + **Menunggu verifikasi**.
2. Peta dan daftar publik hanya menampilkan laporan yang sudah diverifikasi.
3. Status hanya bisa berubah **satu langkah berurutan**: Dilaporkan → Diproses → Selesai.
4. Tombol Diproses/Selesai nonaktif sampai laporan diverifikasi, dengan teks bantu "Verifikasi laporan terlebih dahulu."
5. Publik hanya melihat **kecamatan/lokasi umum**. Koordinat persis, nama dan email pelapor hanya tampil di halaman admin.
6. Kirim laporan hanya aktif jika foto ada **dan** lokasi berada di dalam poligon kota.

---

## 2. Boilerplate Wajib Setiap Halaman

```html
<!DOCTYPE html><html lang="id"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nama Halaman — LaporSampah</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/* konfigurasi di bagian 3 */</script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display:inline-block; width:1em; height:1em; line-height:1 !important; box-sizing:content-box; overflow:hidden; white-space:nowrap; direction:ltr; vertical-align:middle; }</style>
</head>
<body class="bg-background text-on-surface font-body">
  <!-- kerangka halaman -->
</body></html>
```

Judul `<title>` mengikuti pola `Nama Halaman — LaporSampah` (admin: `… — Dashboard Admin LaporSampah`).

---

## 3. Design Token (Konfigurasi Tailwind)

Salin persis ke `<script id="tailwind-config">`:

```js
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: { extend: {
    colors: {
      'primary':'#1565C0','on-primary':'#FFFFFF','primary-dark':'#0D47A1',
      'primary-container':'#DCEBFA','on-primary-container':'#0D47A1',
      'success':'#2E7D32','on-success':'#FFFFFF',
      'success-container':'#DDF2DE','on-success-container':'#1B5E20',
      'error':'#C62828','on-error':'#FFFFFF',
      'error-container':'#FFE0DE','on-error-container':'#8E1B1B',
      'orange-accent':'#EF6C00',
      'warning-container':'#FFE8CC','on-warning-container':'#9A4A00',
      'background':'#F5F8FB','surface':'#FFFFFF',
      'on-surface':'#12263A','on-surface-variant':'#5B6B7B',
      'outline':'#6B7C8F','outline-variant':'#DBE4EE',
      'neutral-container':'#E6EAEF','on-neutral-container':'#3F4A56',
    },
    borderRadius: { 'sm':'8px','DEFAULT':'12px','md':'12px','lg':'16px','full':'9999px' },
    spacing: {
      'gutter-xs':'4px','gutter-sm':'8px','gutter-md':'12px','gutter-lg':'16px',
      'gutter-xl':'24px','section':'32px','page-margin':'16px',
    },
    fontFamily: {
      'headline':['"Inter"','sans-serif'],'title':['"Inter"','sans-serif'],
      'body':['"Inter"','sans-serif'],'label':['"Inter"','sans-serif'],
    },
    fontSize: {
      'headline-lg':['28px',{lineHeight:'36px',letterSpacing:'-0.25px',fontWeight:'700'}],
      'title-lg':['20px',{lineHeight:'28px',letterSpacing:'-0.15px',fontWeight:'600'}],
      'body-lg':['16px',{lineHeight:'24px',letterSpacing:'0px',fontWeight:'400'}],
      'body-md':['14px',{lineHeight:'20px',letterSpacing:'0px',fontWeight:'400'}],
      'label-md':['12px',{lineHeight:'16px',letterSpacing:'0.1px',fontWeight:'600'}],
    },
    transitionDuration: {'state-change':'120ms','surface-enter':'200ms','surface-exit':'150ms'},
    transitionDelay: {'state-change':'0ms','surface-enter':'0ms','surface-exit':'0ms'},
    transitionTimingFunction: {
      'state-change':'ease-out','surface-enter':'cubic-bezier(0.2,0,0,1)','surface-exit':'cubic-bezier(0.3,0,1,1)',
    },
  }},
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
```

### Aturan pemakaian token

- **Jangan** memakai warna hex mentah di class (kecuali di dalam SVG peta). Selalu pakai token (`bg-primary`, `text-on-surface-variant`, dst.).
- **Jangan** memakai ukuran font Tailwind bawaan (`text-lg`, `text-sm`). Pakai `text-headline-lg`, `text-title-lg`, `text-body-lg`, `text-body-md`, `text-label-md`.
- Jarak memakai skala `gutter-*`, `section`, `page-margin` (contoh: `p-gutter-lg`, `gap-gutter-md`, `px-page-margin`).
- Setiap elemen teks bertoken diberi atribut `data-design-text-token="body-md"` (nama token tanpa awalan `text-`).

### Peran warna

| Warna | Dipakai untuk |
|---|---|
| `primary` (#1565C0) | Aksi utama, tautan, navigasi aktif, status **Diproses**, batas wilayah kota |
| `primary-container` | Latar chip/badge Diproses, ikon bulat, item nav aktif |
| `orange-accent` (#EF6C00) | Status **Dilaporkan** pada marker peta dan pin lokasi (elemen grafis non-teks saja) |
| `warning-container` / `on-warning-container` | Badge **Dilaporkan**, peringatan (GPS gagal/akurasi rendah) |
| `success` / `success-container` | Status **Selesai**, banner lokasi valid, **Terverifikasi** |
| `error` / `error-container` | Kesalahan, lokasi di luar wilayah, tombol Keluar, border bagian bermasalah |
| `neutral-container` / `on-neutral-container` | **Menunggu verifikasi**, tombol nonaktif, placeholder gambar, skeleton |
| `background` | Latar halaman dan area dalam kartu (info) |
| `surface` | Kartu, header, bottom nav, sidebar |
| `outline` | Border input; `outline-variant` untuk border kartu dan pemisah |

Teks di atas `orange-accent` tidak dipakai (kontras rendah); orange hanya untuk ikon/marker dengan ikon putih di dalamnya.

---

## 4. Tipografi

| Token | Ukuran/Berat | Pemakaian |
|---|---|---|
| `headline-lg` | 28/36, 700 | Judul halaman (`h1`), `font-headline` |
| `title-lg` | 20/28, 600 | Nama brand, judul bagian/header, `font-title` |
| `body-lg` | 16/24, 400 | Isi utama, label tombol, judul kartu kecil (dengan `font-semibold`) |
| `body-md` | 14/20, 400 | Teks pendukung, metadata, bantuan, isi tabel |
| `label-md` | 12/16, 600 | Label field, badge, chip, label nav bawah |

Tips: `text-balance` untuk judul besar, `text-pretty` untuk paragraf, `tabular-nums` untuk angka (nomor laporan, tanggal, koordinat, penghitung karakter), `line-clamp-2` untuk ringkasan di kartu.

---

## 5. Layout dan Kerangka Halaman

### 5.1 Mobile (publik dan pengguna), lebar maks 430 px

```html
<div class="min-h-[884px] flex flex-col max-w-[430px] mx-auto bg-background pb-[88px]">
  <header class="sticky top-0 z-20 bg-surface border-b border-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">…</header>
  <main class="flex-1 px-page-margin pt-gutter-xl flex flex-col gap-gutter-lg">…</main>
  <nav class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 …">…</nav>
</div>
```

- `pb` pada pembungkus mengimbangi elemen `fixed` di bawah: `88px` (bottom nav), `96px` (bar kirim), `128px` (bar kirim + teks bantu), `80px` (peta).
- Jarak antar bagian: `gap-gutter-xl` (beranda/formulir) atau `gap-gutter-lg` (daftar).

### 5.2 Desktop publik, lebar maks 1280 px

- Header sticky `h-20` dengan isi `max-w-[1280px] mx-auto px-gutter-xl`.
- Kiri: logo + nav teks (`Beranda`, `Peta`, `Laporan`). Kanan: tombol primer "Laporkan Sampah" + avatar inisial (`w-11 h-11 rounded-full`).
- `main` : `max-w-[1280px] w-full mx-auto px-gutter-xl py-section`.
- Grid 12 kolom: `grid grid-cols-1 lg:grid-cols-12 gap-section` (hero 6/6; formulir kiri foto+keterangan, kanan peta+validasi+kirim).
- Footer: `border-t bg-surface py-gutter-xl`, teks tengah.

### 5.3 Admin (desktop dengan sidebar)

- Bingkai `min-h-[1024px] flex`. Sidebar `w-64 shrink-0 bg-surface border-r` berisi logo, menu (**Laporan Masuk**, **Peta Sebaran**), dan **Keluar** di bawah (`text-error`).
- Item menu aktif: `bg-primary-container text-on-primary-container` + ikon `FILL 1` + `aria-current="page"`. Tidak aktif: `text-on-surface-variant hover:bg-background`.
- Header atas: judul "Dashboard Admin" + avatar inisial (BS) + nama.
- Konten: `max-w-[1184px] p-gutter-xl`. Halaman detail memakai grid `lg:grid-cols-12` (7 kolom foto, keterangan, peta; 5 kolom metadata + aksi).

### 5.4 Layar tanpa navigasi

- **Auth** (Masuk/Daftar): header kontekstual (tombol kembali 44 px, nama brand kecil di tengah, spacer 44 px), tanpa bottom nav.
- **Sukses** dan **404**: konten dipusatkan vertikal, ikon bulat besar, headline, kartu ringkasan/aksi.
- **Formulir laporan**: header dengan tombol kembali + judul "Laporkan Titik Sampah", dan bar kirim sticky di bawah (bukan bottom nav).

---

## 6. Komponen

Ukuran sentuh minimum **44 px**, tombol utama **48 px**.

### 6.1 Tombol

```html
<!-- Primer -->
<a class="inline-flex items-center justify-center gap-gutter-sm w-full h-[48px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-body-lg font-semibold transition-colors duration-state-change ease-state-change hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/30">

<!-- Sekunder -->
<a class="… h-[48px] px-gutter-xl rounded-md border border-primary bg-surface text-primary … hover:bg-primary-container …">

<!-- Netral/Hapus -->
<button class="… h-[44px] rounded-md border border-outline bg-surface text-on-surface hover:bg-background">

<!-- Nonaktif -->
<button disabled class="… h-[48px] rounded-md bg-neutral-container text-on-neutral-container cursor-not-allowed opacity-80">
```

- Tombol ikon: `w-[44px] h-[44px] rounded-md border border-outline-variant bg-surface` (mis. kembali).
- Ikon di tombol: Material Symbols `text-[20px]` (tombol 44 px: `text-[18px]`), `aria-hidden="true"`.
- Fokus selalu `focus-visible:ring-[3px] focus-visible:ring-primary/30`.
- Atribut komponen yang dipakai: `data-component-id="button-primary|button-secondary|button-primary-disabled"`, `data-component-type="button"`, `data-component-variant`.

### 6.2 Kartu

```html
<section class="bg-surface border border-outline-variant rounded-lg p-gutter-lg shadow-[0_2px_8px_rgba(18,38,58,0.04)] flex flex-col gap-gutter-md">
```

- Padding `p-gutter-lg` (mobile), `p-gutter-xl` (desktop/auth).
- Kartu bermasalah: ganti `border-outline-variant` menjadi `border-error`.
- Kartu laporan publik (`card-elevated`): foto `aspect-[16/10]` dengan badge status di kiri atas (`absolute top-gutter-md left-gutter-md`, `shadow-sm`), isi `p-gutter-lg`, ringkasan `line-clamp-2`, baris bawah `border-t` berisi `ikon lokasi • kecamatan • tanggal` dan tautan "Lihat Detail".
- Kartu "Laporan Saya": horizontal, foto `96×96 rounded-md`, isi: nomor `#1042` + tanggal, kecamatan, lalu badge.

### 6.3 Input

```html
<label class="flex flex-col gap-gutter-xs">
  <span class="font-label text-label-md text-on-surface">Email</span>
  <input class="w-full h-[48px] px-gutter-lg rounded-md border border-outline bg-surface text-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/30 transition-colors duration-state-change">
</label>
```

- Password: bungkus `relative flex items-center`, input `pr-[52px]`, tombol mata `absolute right-[4px] w-[44px] h-[44px]` (ikon `visibility`/`visibility_off`, skrip kecil untuk toggle `type`).
- Textarea: `rows="3"`, `maxlength="300"`, `p-gutter-lg resize-none`, penghitung `86/300` (`tabular-nums`) di kanan label dan diperbarui lewat JS.
- Checkbox: `w-[20px] h-[20px] rounded-sm border-outline text-primary`, area klik `min-h-[44px]`.
- Teks bantu di bawah input: `body-md text-on-surface-variant` (contoh: "Minimal 8 karakter").
- Field kosong tervalidasi: baris `role="alert"` dengan ikon `error` 16 px, `text-error`.

### 6.4 Badge dan Chip (selalu ikon + teks, tidak hanya warna)

Pola: `inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full` + ikon `text-[16px]` + `font-label text-label-md`. Di kartu padat: `px-gutter-sm`, ikon `14px`.

| Badge | Kelas warna | Ikon |
|---|---|---|
| Dilaporkan | `bg-warning-container text-on-warning-container` | `flag` |
| Diproses | `bg-primary-container text-on-primary-container` | `autorenew` |
| Selesai | `bg-success-container text-on-success-container` | `check_circle` |
| Terverifikasi | `bg-success-container text-on-success-container` | `check_circle` |
| Menunggu verifikasi | `bg-neutral-container text-on-neutral-container` | `schedule` |
| Kecamatan (chip) | `bg-primary-container text-on-primary-container` | `pin_drop` |

Badge status memakai `role="status"` dan `data-component-id="badge-status-<nama>"`.

### 6.5 Banner

`flex items-center gap-gutter-md p-gutter-md rounded-md` + ikon 20 px + teks `body-md font-semibold`.

| Jenis | Warna | Ikon | Role |
|---|---|---|---|
| Sukses | `bg-success-container text-on-success-container` | `check_circle` | `status` |
| Error | `bg-error-container text-on-error-container` | `error` | `alert` |
| Peringatan | `bg-warning-container text-on-warning-container` | `warning` | `alert`/`status` |

Banner error auth memakai `p-gutter-lg`.

### 6.6 Navigasi bawah (mobile, 4 item)

Urutan tetap: **Beranda**, **Peta**, **Laporan**, **Laporkan** (aksi, pill biru).

```html
<nav aria-label="Navigasi utama" class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-surface border-t border-outline-variant px-gutter-sm py-gutter-sm">
  <ul class="grid grid-cols-4 items-center gap-gutter-xs">
```

- Item: kolom ikon `22px` + label `label-md`, `min-h-[48px]`.
- Aktif: `text-primary`, ikon `font-variation-settings: 'FILL' 1`, `aria-current="page"`. Tidak aktif: `text-on-surface-variant hover:text-primary`.
- "Laporkan": `rounded-full bg-primary text-on-primary shadow-sm`, ikon `add_circle` 18 px.
- Halaman Laporan Saya memakai item **Laporan** sebagai aktif.

### 6.7 Header mobile

- Belum masuk: logo + "LaporSampah" di kiri, tombol sekunder "Masuk / Daftar" di kanan.
- Sudah masuk: kanan berupa menu avatar (`rounded-full`, inisial `RP` di lingkaran `bg-primary`, ikon `expand_more`), dropdown `w-44` berisi "Laporan Saya" dan "Keluar" (`text-error`). Dropdown memakai `aria-expanded` dan `aria-controls`.
- Logo: kotak `36×36 rounded-md bg-primary-container` berisi SVG pin lokasi biru dengan tanda centang putih (path pin `M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z`, centang `M9.5 9.2L11.2 10.9L14.8 7.3`).

### 6.8 Tabel admin

- Pembungkus kartu `overflow-hidden`, tabel dalam `overflow-x-auto`.
- Header `bg-background`, sel `py-gutter-md px-gutter-md`, header `label-md text-on-surface-variant`.
- Kolom: Nomor laporan, Foto (`w-16 h-10 rounded-sm`), Pelapor, Kecamatan, Tanggal, Verifikasi, Status, Aksi (rata kanan, tombol sekunder "Lihat Detail" 44 px).
- Baris `divide-y divide-outline-variant hover:bg-background/60`.
- Atas tabel: chip filter pil (`min-h-[44px] rounded-full`; aktif `bg-primary text-on-primary`, lainnya `bg-surface border`), dengan jumlah, misalnya "Semua (24)". Tambahkan chip netral "Belum diverifikasi (5)".
- Bawah tabel: "Menampilkan 1–5 dari 24 laporan" + paginasi (Sebelumnya nonaktif, "Halaman 1 dari 5", Berikutnya).

### 6.9 Dialog konfirmasi

```html
<div class="fixed inset-0 z-40 bg-on-surface/50 flex items-center justify-center p-gutter-xl" role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <div class="bg-surface border border-outline-variant rounded-lg p-gutter-xl max-w-md w-full shadow-xl flex flex-col gap-gutter-lg">
```

Isi: ikon bulat 44 px + judul berupa pertanyaan ("Ubah status laporan?") + kalimat dampak + kotak catatan aturan; tombol kanan bawah: sekunder "Batal", primer "Ya, Ubah Status". Latar belakang dialog diberi `aria-hidden="true"`.

### 6.10 Paginasi publik

`nav aria-label="Paginasi daftar laporan"`: tombol Sebelumnya (nonaktif di halaman 1), "Halaman 1 dari 3", tombol Berikutnya (sekunder). Tinggi minimal 44 px.

---

## 7. Peta GIS (SVG)

Peta dibuat sebagai SVG statis dengan marker HTML di atasnya (`absolute`).

Lapisan dasar:
1. `rect` latar `#EEF3F8`.
2. Grid jalan: `path` garis `#DBE4EE` `stroke-width 2`.
3. Jalan utama: `path` putih `#FFFFFF`, `stroke-width 5–8`, `fill="none"`.
4. **Poligon batas kota**: `fill="#1565C0" fill-opacity="0.08" stroke="#1565C0" stroke-width="2.5" stroke-linejoin="round"`.
5. Label `KOTA BANDAR LAMPUNG` (Inter 600, fill `#1565C0`, font-size 10–14 menurut skala).

Ukuran: form mobile `h-[220px]` (viewBox 360×220), detail publik `h-[180px]`, peta penuh mobile `min-h-[680px]`, desktop `min-h-[820px]`, form desktop `h-[320px]`. Selalu beri `role="img"` dan `aria-label` deskriptif.

### Marker status (peta publik/admin)

Bulat `w-[36px] h-[36px]` (aktif `40px` + `ring-[3px] ring-primary/30` + `z-10`), `border-2 border-surface shadow-md`, ikon putih 18 px.

| Status | Latar | Ikon |
|---|---|---|
| Dilaporkan | `bg-orange-accent` | `flag` |
| Diproses | `bg-primary` | `autorenew` |
| Selesai | `bg-success` | `check` |
| Menunggu verifikasi (admin saja) | `bg-surface border-2 border-dashed border-outline` | `schedule` |

Setiap marker adalah `<button>` dengan `aria-label` seperti "Titik laporan Diproses di Rajabasa".

### Pin lokasi di formulir/detail

Ikon `location_on` (FILL 1) 34–38 px, `-translate-x-1/2 -translate-y-full`, warna `text-orange-accent` (form/admin), `text-primary` (detail publik), `text-error` (di luar wilayah). Bisa digeser (`cursor-grab`, `role="button"`, `tabindex="0"`, pointer events) dengan halo akurasi GPS biru (`r=24`, opacity 0.14).

### Elemen peta lain

- Legenda: kartu kecil kiri atas (`bg-surface/95 border rounded-md`), titik 8 px + label `label-md`. Admin: "Legenda Marker" dengan penjelasan solid vs putus-putus.
- Pop-up laporan: kartu `bg-surface rounded-lg shadow-md` berisi foto, badge, tanggal, ringkasan 2 baris, kecamatan, "Lihat Detail". Mobile: di bawah peta; desktop: di samping marker (`w-80`). Admin: panel `w-80` kanan atas dengan tombol "Buka Detail".
- Atribusi: kanan bawah `Peta GIS Bandar Lampung • © OpenStreetMap` (`label-md`, `bg-surface/90`).
- Akurasi GPS rendah (>100 m): lingkaran oranye putus-putus (`stroke-dasharray="4 3"`, fill opacity 0.14) di sekitar pin.

---

## 8. Pola Halaman Kunci

### Beranda
Hero (foto 16:9 `rounded-lg`) → headline "Temukan Sampah? Laporkan Lokasinya." → deskripsi → CTA primer "Laporkan Sampah" (ikon `add_location_alt`) dan sekunder "Lihat Peta" (ikon `map`) → kartu info "Wilayah Layanan: Kota Bandar Lampung" → footer disclaimer akademik.

### Formulir Laporan (3 bagian bernomor)
1. **Foto Sampah**: pratinjau 16:9, tombol "Ganti Foto" dan "Hapus", keterangan "JPG, PNG, atau WEBP. Maks. 5 MB. Satu foto.", opsi "Ambil Foto" / "Pilih dari Galeri".
2. **Lokasi Sampah**: tombol "Gunakan Lokasi Saya" (`my_location`), peta dengan poligon dan marker bisa digeser, chip "Kecamatan: …", banner validasi wilayah.
3. **Keterangan**: textarea dengan penghitung `n/300`.
- Bar bawah sticky: tombol "Kirim Laporan". Jika lokasi di luar wilayah: tampil teks bantu "Pilih lokasi di dalam wilayah untuk melanjutkan." di atas tombol nonaktif, kartu lokasi ber-`border-error`, marker `text-error`, banner error.

### Laporan Berhasil
Ikon `check_circle` 72 px (`bg-success-container text-success`) → "Laporan berhasil dikirim." → kartu ringkasan (Nomor laporan `#1042`, Lokasi, Tanggal dengan "WIB", badge Dilaporkan + Menunggu verifikasi, catatan "Laporan sedang diperiksa admin sebelum ditampilkan pada peta publik.") → tombol "Lihat Laporan" dan "Kembali ke Beranda".

### Detail Laporan Publik
Foto besar 16:10 → kartu (badge status, tanggal, deskripsi, `Kecamatan X`, "Lokasi umum: X, Bandar Lampung") → kartu "Lokasi pada Peta" dengan satu marker. **Tidak ada** koordinat persis atau data pelapor.

### Detail Laporan Admin
Kolom kiri: foto, "Keterangan Pelapor", peta. Kolom kanan: badge verifikasi + status, daftar `dl` (nomor, kecamatan, koordinat persis, tanggal, nama dan email pelapor dengan pemisah), tombol "Verifikasi" (primer) dan "Cabut Verifikasi" (sekunder), kontrol "Ubah Status" 3 segmen (Dilaporkan/Diproses/Selesai; yang tidak berlaku `disabled`).

---

## 9. State Khusus

| State | Pola |
|---|---|
| **Memuat** | `aria-busy="true"` pada `main`; spinner `w-6 h-6 border-[3px] border-primary border-t-transparent animate-spin` + "Memuat data…"; kartu skeleton meniru kartu laporan dengan kelas `.skeleton-shimmer` (gradient `#E6EAEF → #F5F8FB → #E6EAEF`, animasi 1.6 s) dan hormati `prefers-reduced-motion`. |
| **Kosong** | Kartu tengah, ikon `inbox` 32 px di bulatan `bg-neutral-container`, judul "Belum ada laporan sampah.", penjelasan singkat. |
| **Error umum** | Kartu `border-error`, ikon `error`, "Terjadi kesalahan. Silakan coba lagi.", tombol primer "Coba Lagi" (ikon `refresh`). |
| **404** | Ikon `wrong_location`, "Halaman tidak ditemukan.", tombol "Kembali" ke Beranda. |
| **GPS gagal** | Banner peringatan "Lokasi tidak dapat diperoleh. Pastikan izin lokasi telah diberikan." + tombol "Atur Lokasi di Peta" (`edit_location_alt`). |
| **Akurasi GPS rendah** | Lingkaran akurasi besar + banner "Akurasi GPS rendah. Geser marker bila perlu."; tombol kirim tetap aktif. |
| **Batas wilayah gagal dimuat** | Banner error + "Coba Lagi"; tombol kirim nonaktif. |
| **Foto gagal** | Area putus-putus merah `border-dashed border-error bg-error-container/30` dengan ikon `broken_image`, "Foto tidak dapat diproses. Gunakan JPG, PNG, atau WEBP.", tombol "Pilih Foto Lain", pesan validasi "Silakan unggah foto sampah." |
| **Lokasi kosong** | "Silakan tentukan lokasi." berikon `error` merah. |
| **Login gagal** | Banner error "Email atau password salah." |

---

## 10. Salinan Teks (Copy)

- Bahasa Indonesia formal-ramah, kalimat pendek, kalimat penuh diakhiri titik pada pesan sistem.
- Pesan kesalahan menjelaskan solusi: "Terjadi kesalahan. Silakan coba lagi."
- Tombol berupa kata kerja: Laporkan, Kirim Laporan, Lihat Detail, Verifikasi, Batal, Coba Lagi, Masuk, Daftar, Keluar.
- Istilah tetap: **Dilaporkan, Diproses, Selesai, Terverifikasi, Menunggu verifikasi, Kecamatan, Laporan Saya, Peta Sebaran, Laporan Masuk**.
- Tanggal: `2 Des 2026`; dengan jam: `2 Des 2026, 14:32 WIB`. Bulan singkat: Jan, Feb, Mar, Apr, Mei, Jun, Jul, Agu, Sep, Okt, Nov, Des.
- Nomor laporan: `#1042`. Koordinat: `-5.38142, 105.25874`.
- Kecamatan contoh: Kedaton, Rajabasa, Sukarame, Way Halim, Tanjung Karang Pusat, Teluk Betung, Panjang.
- Placeholder: "nama@email.com", "Contoh: Rina Putri", "Jelaskan kondisi sampah secara singkat…".
- Data contoh pelapor: Rina Putri (rina.putri@lampung.ac.id), Ahmad Fauzi, Dewi Lestari, Hendra Wijaya, Siti Aminah. Admin: Budi Santoso.

---

## 11. Aksesibilitas (wajib)

- Satu `h1` per halaman, urutan heading logis.
- Tombol ikon punya `aria-label`; ikon dekoratif `aria-hidden="true"`.
- Status tidak hanya dengan warna: selalu ikon + teks.
- Area sentuh minimal 44 px; fokus terlihat (`ring-[3px] ring-primary/30`).
- `role="alert"` untuk error, `role="status"` untuk info/sukses; `aria-current="page"` untuk navigasi aktif.
- Peta SVG: `role="img"` + `aria-label`; marker adalah tombol berlabel.
- Gambar bermakna punya `alt` deskriptif (sebutkan kecamatan); gambar dekoratif `alt=""`.
- Input memakai `label` terhubung (`for`/pembungkus), `autocomplete`, `inputmode`, `required`.
- Kontras: teks pada `orange-accent` dihindari; teks sekunder memakai `on-surface-variant`.
- Animasi singkat (120–200 ms) dan dimatikan untuk `prefers-reduced-motion`.

---

## 12. Struktur Berkas dan Tautan

Setiap layar disimpan sebagai `nama-halaman/NamaHalaman.html`, dan tautan antar halaman memakai jalur relatif:

```
beranda/Beranda.html            masuk/Masuk.html              daftar/Daftar.html
laporkan-valid/LaporkanValid.html
laporkan-luar-wilayah/LaporkanLuarWilayah.html
laporan-berhasil/LaporanBerhasil.html
peta-publik/PetaPublik.html     laporan-publik/LaporanPublik.html
detail-laporan/DetailLaporan.html   laporan-saya/LaporanSaya.html
admin-laporan-masuk/AdminLaporanMasuk.html
admin-detail-laporan/AdminDetailLaporan.html
admin-dialog-status/AdminDialogStatus.html
admin-peta-sebaran/AdminPetaSebaran.html
desktop-beranda/DesktopBeranda.html
desktop-peta-publik/DesktopPetaPublik.html
desktop-laporkan/DesktopLaporkan.html
```

Contoh: dari `beranda/` ke masuk → `../masuk/Masuk.html`. Tautan ke halaman yang sama memakai nama berkas saja.

---

## 13. Alur Kerja Saat Membuat Layar Baru

1. Tentukan konteks: mobile publik, desktop publik, atau admin → pilih kerangka (bagian 5).
2. Salin boilerplate dan konfigurasi token (bagian 2–3). Jangan ubah nilai token.
3. Susun halaman dari komponen yang ada (bagian 6); jangan membuat variasi gaya baru.
4. Jika halaman menampilkan lokasi/laporan, terapkan aturan status dan privasi (bagian 1) serta pola peta (bagian 7).
5. Tambahkan state yang relevan (memuat, kosong, error) dari bagian 9.
6. Gunakan salinan teks dan format data dari bagian 10.
7. Periksa daftar berikut sebelum selesai.

### Daftar periksa akhir

- [ ] `lang="id"`, judul `… — LaporSampah`, font Inter + Material Symbols dimuat.
- [ ] Hanya token warna/ukuran/jarak dari sistem ini; tidak ada hex mentah di class.
- [ ] Teks bertoken punya `data-design-text-token`.
- [ ] Tombol utama 48 px, target sentuh ≥ 44 px, fokus terlihat.
- [ ] Badge status = ikon + teks + warna yang benar.
- [ ] Bottom nav 4 item dengan item aktif benar dan `pb` pembungkus sesuai.
- [ ] Data privat (koordinat, pelapor) hanya di halaman admin.
- [ ] Kirim laporan nonaktif bila foto/lokasi belum valid.
- [ ] Tautan relatif antar halaman benar.
- [ ] `alt`, `aria-label`, `role` terpasang pada gambar, ikon tombol, peta, banner.
