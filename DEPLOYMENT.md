# Panduan Deploy ke Vercel (Free Tier)

Ikuti langkah-langkah berikut untuk mengonlinekan aplikasi **Web Pengumuman Kelulusan** Anda menggunakan Vercel.

## Prasyarat
1. Akun [GitHub](https://github.com).
2. Akun [Vercel](https://vercel.com) (hubungkan dengan GitHub).
3. Proyek Supabase yang sudah dijalankan migrasinya (lihat `MIGRATION.md`).

---

## Langkah 1: Push Proyek ke GitHub

1. Buat repository baru di GitHub (misal: `web-kelulusan`).
2. Jalankan perintah berikut di terminal komputer lokal Anda:
   ```bash
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME_ANDA/web-kelulusan.git
   git push -u origin main
   ```

---

## Langkah 2: Import Proyek di Vercel

1. Buka [Vercel Dashboard](https://vercel.com/dashboard).
2. Klik tombol **+ New Project**.
3. Cari repository `web-kelulusan` yang baru saja Anda push, lalu klik **Import**.

---

## Langkah 3: Konfigurasi Environment Variables (PENTING)

Sebelum klik Deploy, Anda harus memasukkan kredensial Supabase:

1. Di halaman konfigurasi Vercel, cari bagian **Environment Variables**.
2. Masukkan dua variabel berikut (ambil nilainya dari file `.env.local` Anda):
   - **Key**: `NEXT_PUBLIC_SUPABASE_URL`
   - **Key**: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Pastikan nilainya sama persis dengan yang ada di lokal.

---

## Langkah 4: Deploy

1. Klik tombol **Deploy**.
2. Tunggu proses build selesai (sekitar 1-2 menit).
3. Setelah selesai, Anda akan mendapatkan URL publik (misal: `web-kelulusan.vercel.app`).

---

## Langkah 5: Update Redirect URL di Supabase (Opsional tapi Disarankan)

Agar sistem Login/Logout berjalan sempurna di domain baru:

1. Buka [Supabase Dashboard](https://supabase.com/dashboard).
2. Pergi ke **Authentication** > **URL Configuration**.
3. Di bagian **Site URL**, ganti `http://localhost:3000` menjadi URL Vercel Anda (misal: `https://web-kelulusan.vercel.app`).
4. Di bagian **Redirect URLs**, tambahkan URL Vercel Anda tersebut.

---

## Troubleshooting Jika Error Saat Deploy:
- **Build Error**: Pastikan Anda tidak menghapus file `package-lock.json`.
- **Environment Error**: Periksa kembali apakah ada typo pada nama variabel di Vercel (harus persis `NEXT_PUBLIC_...`).
- **Database Error**: Pastikan Anda sudah menjalankan SQL Migration di Supabase sesuai panduan `MIGRATION.md`.

---
Selamat! Aplikasi Anda sekarang sudah online dan bisa diakses oleh siswa.
