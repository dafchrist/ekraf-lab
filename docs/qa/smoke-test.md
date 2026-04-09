# Smoke Test Operasional

Tanggal update: 2026-02-21

## Prasyarat

- `.env.local` berisi:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
- Migrasi yang aktif:
  - `20260221_000001_init_schema.sql`
  - `20260221_000002_seed_program_sessions.sql`
  - `20260221_000003_profiles_on_signup.sql`

## Langkah Uji Cepat

1. Jalankan `npm run lint`.
2. Jalankan `npm run build`.
3. Login sebagai mentor, cek halaman:
   - `/dashboard/mentor`
   - `/dashboard/mentor/peserta`
   - `/dashboard/mentor/absensi`
   - `/dashboard/mentor/materi`
   - `/dashboard/mentor/tugas`
   - `/dashboard/mentor/nilai`
   - `/dashboard/mentor/laporan`
4. Buat 1 akun peserta dari halaman mentor.
5. Login sebagai peserta, cek halaman:
   - `/dashboard/peserta`
   - `/dashboard/peserta/absensi`
   - `/dashboard/peserta/materi`
   - `/dashboard/peserta/tugas`
   - `/dashboard/peserta/nilai`
6. Lakukan 1 submit tugas file dan 1 submit git/live.
7. Kembali ke mentor, cek submission masuk dan nilai dapat disimpan.
8. Uji export:
   - `/dashboard/mentor/laporan/export/absensi`
   - `/dashboard/mentor/laporan/export/submission`
   - `/dashboard/mentor/laporan/export/nilai`

## Kriteria Lulus

- Tidak ada error server di route utama.
- Semua redirect role berjalan benar (mentor tidak masuk halaman peserta dan sebaliknya).
- Submission tersimpan dan bisa dinilai.
- File CSV terunduh dengan data yang valid.
