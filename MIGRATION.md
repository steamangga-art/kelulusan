# Panduan Migrasi Database Supabase

Dokumen ini berisi langkah-langkah untuk menyiapkan database Supabase Anda agar sesuai dengan aplikasi **Web Pengumuman Kelulusan**.

## Langkah 1: Setup Tabel dan Keamanan (RLS)

1. Buka [Supabase Dashboard](https://supabase.com/dashboard).
2. Pilih proyek Anda.
3. Klik menu **SQL Editor** di bilah sisi kiri.
4. Klik **+ New Query**.
5. Salin dan tempel kode SQL berikut:

```sql
-- ==========================================
-- 1. TABEL PENGATURAN (SETTINGS)
-- ==========================================
create table if not exists settings (
  id uuid default gen_random_uuid() primary key,
  school_name text not null default 'Nama Sekolah',
  school_logo_url text,
  academic_year text not null default '2023/2024',
  announcement_date timestamp with time zone not null default now(),
  created_at timestamp with time zone default now()
);

-- Aktifkan Row Level Security (RLS)
alter table settings enable row level security;

-- Kebijakan RLS untuk Settings
create policy "Public read settings" on settings for select to public using (true);
create policy "Admin manage settings" on settings for all to authenticated using (true) with check (true);

-- ==========================================
-- 2. TABEL DATA SISWA (GRADUATES)
-- ==========================================
create table if not exists graduates (
  id uuid default gen_random_uuid() primary key,
  nama text not null,
  nis text unique not null,
  nisn text unique not null,
  konsentrasi text not null,
  status text not null,
  created_at timestamp with time zone default now()
);

-- Aktifkan Row Level Security (RLS)
alter table graduates enable row level security;

-- Kebijakan RLS untuk Graduates
create policy "Public read graduates" on graduates for select to public using (true);
create policy "Admin CRUD graduates" on graduates for all to authenticated using (true) with check (true);

-- ==========================================
-- 3. MEMBUAT USER ADMIN
-- ==========================================
-- Username: admin
-- Email alias: admin@admin.com
-- Password: Kelulusan@1234
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@admin.com') THEN
        INSERT INTO auth.users (
            instance_id, 
            id, 
            aud, 
            role, 
            email, 
            encrypted_password, 
            email_confirmed_at, 
            raw_app_meta_data, 
            raw_user_meta_data, 
            created_at, 
            updated_at,
            confirmation_token,
            email_change,
            email_change_token_new,
            recovery_token
        )
        VALUES (
            '00000000-0000-0000-0000-000000000000',
            gen_random_uuid(),
            'authenticated',
            'authenticated',
            'admin@admin.com',
            crypt('Kelulusan@1234', gen_salt('bf')),
            now(),
            '{"provider":"email","providers":["email"]}',
            '{"username":"admin"}',
            now(),
            now(),
            '',
            '',
            '',
            ''
        );
    END IF;
END $$;
```

6. Klik tombol **Run** untuk mengeksekusi perintah.

## Langkah 2: Konfigurasi Autentikasi

Untuk memastikan keamanan, sebaiknya matikan fitur pendaftaran publik agar tidak ada orang asing yang bisa membuat akun admin:

1. Di Dashboard Supabase, buka menu **Authentication** > **Settings**.
2. Gulir ke bagian **User Sign Up**.
3. Matikan (Disable) opsi **Allow new users to sign up**.
4. Klik **Save**.

## Langkah 3: Verifikasi di Aplikasi

1. Jalankan aplikasi secara lokal: `npm run dev`.
2. Buka `http://localhost:3000/login`.
3. Masukkan username `admin` dan password `Kelulusan@1234`.
4. Jika berhasil masuk ke Dashboard Admin, berarti migrasi telah sukses.

---
**Catatan Penting:**
- Pastikan file `.env.local` Anda sudah berisi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` yang benar.
- Jika Anda mengubah password admin di SQL, pastikan untuk menggunakan fungsi `crypt()` agar password tersimpan dengan aman (terenkripsi).
