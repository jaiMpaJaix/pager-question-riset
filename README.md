# PAGER Web Survei Interaktif & Admin Dashboard

Platform survei riset pasar mandiri untuk **PAGER (Price Aggregator berbasis Agen AI)** dengan gaya antarmuka Retro-Pixel Neo-Brutalism.

## Fitur Utama

- **Halaman Pembuka (`/`)**: Profil riset PAGER, estimasi waktu, maskot piksel PAGER Bot, dan Kartu Persetujuan Anonim wajib (Bagian 0, Q1).
- **Mesin Survei 19 Pertanyaan (`/survey`)**: Satu pertanyaan per layar, bilah progres piksel 19 blok, layar pengantar visual Agen AI sebelum Q11, validasi ketat (maksimal 3 pilihan pada Q8 dan Q11, opsi "Lainnya" dinamis pada Q4, Q8, Q9), shortcut tombol `Enter`, dan auto-save di `localStorage`.
- **Halaman Selesai (`/thank-you`)**: Selebrasi konfeti piksel, badge Smart Shopper Contributor, dan tombol salin tautan survei.
- **Dashboard Admin Terproteksi (`/admin`)**:
  - Akses langsung lewat URL `/admin` (tanpa tombol publik) dengan autentikasi HTTP-only signed session cookie (`/admin/login`) dan pembatasan percobaan gagal.
  - Ringkasan 4 KPI real-time, edit target total responden, daftar satu kolom nama/inisial pengisi, rata-rata skala linier (Q6, Q10, Q18), dan grafik Recharts otomatis (`/admin`).
  - Tabel responden responsif dengan filter segmen Q4, pencarian kata kunci, modal detail 19 jawaban, salin kolom nama, dan hapus data uji coba (`/admin/responses`).
  - Kartu kutipan kualitatif Q19 siap salin untuk Proposal Bisnis (`/admin/feedback`).
  - Editor pesan halaman utama & target responden (`/admin/settings`) serta editor 19 soal & kartu pengantar AI (`/admin/questions`).
  - Ekspor data ke **CSV (`.csv`)** dan **Excel (`.xlsx`)**.

## Menghubungkan Supabase (PostgreSQL)

1. Jalankan [supabase/schema.sql](./supabase/schema.sql) di Supabase SQL Editor untuk membuat tabel `public.survey_responses` dan `public.survey_settings`.
2. Salin `.env.example` menjadi `.env.local` dan lengkapi nilainya:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
ADMIN_EMAIL=admin@domain-anda.com
ADMIN_PASSWORD=ganti-password-kuat
ADMIN_SESSION_SECRET=ganti-secret-minimal-32-karakter
TARGET_RESPONDENTS=50
USE_LOCAL_DEV_DB=false
```

3. Jalankan aplikasi:

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` untuk halaman survei dan `http://localhost:3000/admin` untuk dashboard admin.
