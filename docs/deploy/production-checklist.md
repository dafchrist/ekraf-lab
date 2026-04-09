# Production Deployment Checklist

Tanggal update: 2026-02-21

## 1. Environment

- [ ] Set environment production:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Pastikan callback auth mengarah ke domain produksi.
- [ ] Pastikan bucket `assignment-submissions` tersedia dan policy aktif.

## 2. Build & Start

- [ ] Install deps: `npm install`
- [ ] Build: `npm run build`
- [ ] Start app: `npm run start`
- [ ] Reverse proxy (nginx) diarahkan ke `127.0.0.1:6914`

## 3. Supabase

- [ ] Pastikan migrasi yang aktif hanya:
  - `20260221_000001_init_schema.sql`
  - `20260221_000002_seed_program_sessions.sql`
  - `20260221_000003_profiles_on_signup.sql`
- [ ] Pastikan migrasi `000004` tidak digunakan.
- [ ] Verifikasi akun mentor utama tersedia.

## 4. Verifikasi Pasca Deploy

- [ ] Login mentor berhasil.
- [ ] Login peserta berhasil.
- [ ] Upload submission file berhasil.
- [ ] Submit repo/live URL berhasil.
- [ ] Penilaian mentor tersimpan.
- [ ] Export CSV absensi/submission/nilai dapat diunduh.

## 5. Operasional Harian Mentor

- [ ] Input absensi setiap sesi.
- [ ] Publikasi tugas sesuai jadwal.
- [ ] Review submission dan isi feedback.
- [ ] Cek dashboard laporan mingguan.
- [ ] Backup data export CSV di akhir batch.
