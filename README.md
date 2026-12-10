# Here Come The Bun — Katalog Produk UMKM Bakery & Coffee

Aplikasi web katalog produk UMKM **"Here Come The Bun"** dibangun menggunakan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, dan **PostgreSQL (Neon via Vercel Marketplace)**.

> **Dibuat oleh Daffa Listiyanto, NIM 241011700418**

## Fitur Utama

- **Katalog Produk Rustic Modern**: Tampilan bertema café & bakery dengan palet cokelat espresso gelap, latar krem/oat hangat, serta tipografi serif (`Playfair Display` / `Cormorant Garamond`) dan sans-serif (`Plus Jakarta Sans`).
- **Auto-Init & Seeding Postgres**: Saat diakses pertama kali, `ensureDatabaseInitialized()` otomatis membuat tabel `products` (`CREATE TABLE IF NOT EXISTS products`) dan mengisi 5 contoh menu awal beserta gambar `.jpg` lokal di `public/images/` jika tabel masih kosong.
- **Formulir Tambah Produk + Upload JPG Persisten**:
  - Input Nama Produk, Harga dalam Rupiah (terformat otomatis seperti `Rp18.000`), dan Deskripsi Singkat.
  - Upload gambar khusus format `.jpg` / `.jpeg` dengan validasi ekstensi, MIME type (`image/jpeg`), batas ukuran maksimal 2 MB, serta pratinjau langsung sebelum disubmit.
  - Gambar baru dikonversi menjadi Data URL (`data:image/jpeg;base64,...`) dan disimpan langsung di kolom Postgres agar tetap persisten di lingkungan serverless Vercel.
- **Endpoint Health Check (`/health`)**: Menguji koneksi aktif ke database Postgres (`SELECT 1`) dan mengembalikan HTTP `200` saat terhubung atau HTTP `500` saat gagal.

## Menjalankan Secara Lokal

1. Salin `.env.example` menjadi `.env.local` dan isi `DATABASE_URL` (atau `POSTGRES_URL`) dengan connection string Postgres/Neon Anda:
   ```bash
   cp .env.example .env.local
   ```
2. Install dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
3. Buka `http://localhost:3000` di browser, dan cek status database di `http://localhost:3000/health`.

## Deployment di Vercel + Neon

1. Push repositori ini ke GitHub (`.env*` sudah masuk di `.gitignore`).
2. Import repositori di **Vercel**, lalu hubungkan database **Neon Postgres** melalui **Vercel Marketplace** sehingga `DATABASE_URL` / `POSTGRES_URL` terisi otomatis.
3. Deploy — tabel `products` dan menu awal akan terbuat otomatis saat halaman pertama kali dibuka.

Catatan: Uji coba branch preview/update-deskripsi untuk deployment preview Vercel.