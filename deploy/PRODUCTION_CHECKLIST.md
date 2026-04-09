# Ekraf Lab Production Checklist

Checklist ini untuk deploy dan verifikasi stabilitas aplikasi `ekraf-lab` di server (PM2 + Nginx + Supabase).

## 1. Pre-Deploy (Server)

- Pastikan branch/kode terbaru sudah ada di server.
- Pastikan `.env.local` sudah mengarah ke project Supabase yang benar.
- Pastikan Nginx reverse proxy aktif untuk domain `lab.ekrafdibjn.id`.

### Environment Variables Wajib

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Cek cepat:

```bash
grep -E "NEXT_PUBLIC_SUPABASE_URL|NEXT_PUBLIC_SUPABASE_ANON_KEY|SUPABASE_SERVICE_ROLE_KEY" .env.local
```

## 2. Supabase (Project Baru / Database Baru)

### Migration yang harus sudah applied

Minimal pastikan migrasi berikut sudah jalan:

- `20260221_000001_init_schema.sql`
- `20260221_000002_seed_program_sessions.sql`
- `20260221_000003_profiles_on_signup.sql`
- `20260221_000005_material_quiz_attempts.sql`
- `20260221_000006_normalize_session_titles.sql`
- `20260222_000007_db_rate_limit.sql`
- `20260222_000008_assignment_rubric_config.sql`
- `20260222_000009_seed_day1_sample_assignment.sql`
- `20260222_000010_single_submission_per_assignment.sql`
- `20260222_000011_relink_grades_submission_id.sql`

### SQL Health Checks (Supabase SQL Editor)

1. Constraint submissions sudah single-submission:

```sql
select conname
from pg_constraint
where conrelid = 'public.submissions'::regclass
  and conname in (
    'submissions_assignment_id_participant_id_attempt_number_key',
    'submissions_assignment_participant_unique'
  );
```

Expected:
- `submissions_assignment_participant_unique` ada
- constraint lama tidak ada

2. RPC rate limit tersedia:

```sql
select proname
from pg_proc
where proname = 'check_rate_limit';
```

3. Bucket storage tugas tersedia:

```sql
select id, public
from storage.buckets
where id = 'assignment-submissions';
```

4. Cek relink grade -> submission (setelah migrasi `000011`):

```sql
select count(*) as grades_without_submission
from public.grades
where submission_id is null;
```

5. Cek seed jadwal sesi:

```sql
select count(*) as total_sessions
from public.program_sessions;
```

Expected: `16`

## 3. Supabase Auth (OTP)

Di dashboard Supabase Auth:

- `Site URL` = `https://lab.ekrafdibjn.id`
- Redirect URL mengandung:
  - `https://lab.ekrafdibjn.id/auth/callback`

Jika login OTP gagal padahal code app benar, cek ini dulu.

## 4. Nginx / CSP (Paling sering jadi blocker OTP)

File terkait:

- `/etc/nginx/snippets/security.conf`

Pastikan `Content-Security-Policy` pada `connect-src` memuat semua Supabase project yang masih dipakai, termasuk project aktif saat ini.

Contoh tambahan domain:

- `https://lmfqtuuniatnkwsgweed.supabase.co`
- `wss://lmfqtuuniatnkwsgweed.supabase.co`

Setelah edit:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Verifikasi header CSP:

```bash
curl -I https://lab.ekrafdibjn.id | grep -i content-security-policy
```

## 5. Build & Run (PM2)

### Build production

```bash
cd /home/deployer/apps/ekraf-lab
npm install
npm run build
```

### Start via PM2 (first time)

```bash
pm2 start npm --name ekraf-lab -- run start
pm2 save
```

### Restart after deploy

```bash
pm2 restart ekraf-lab --update-env
```

### Monitoring

```bash
pm2 list
pm2 logs ekraf-lab --lines 100 --nostream
```

## 6. Post-Deploy Smoke Test (Manual)

### Public / Auth

- Home page bisa diakses: `https://lab.ekrafdibjn.id`
- Tombol `Login` tampil saat logout
- OTP email bisa dikirim (cek console browser tidak ada CSP block)
- Magic link / OTP code login berhasil ke `/dashboard`
- Tombol `Logout` tampil setelah login

### Mentor Flow

- Buka `Dashboard Mentor`
- Buka `Manajemen Peserta`
- Tambah peserta baru (OTP login, tanpa password manual)
- Buka `Tugas Mentor`, buat tugas, publish
- Buka `Penilaian Mentor`, pilih submission dan simpan nilai

### Peserta Flow

- Buka `Materi Peserta`, pastikan hanya materi yang tanggalnya sudah rilis yang tampil
- Submit quiz materi (cek tidak ada error 500)
- Submit tugas (file/git) sekali
- Coba submit lagi untuk tugas yang sama -> harus ditolak dengan pesan jelas

## 7. Stability Checks (Target Issue yang Sudah Dipatch)

### Rate-limit RPC missing

Gejala lama:
- action/API error 500 tanpa pesan jelas

Status sekarang:
- action menampilkan pesan error terarah
- API quiz mengembalikan JSON error konsisten

Tetap wajib:
- pastikan migrasi `20260222_000007_db_rate_limit.sql` sudah applied

### Orphan file saat race submit

Gejala lama:
- upload file berhasil, insert submission gagal, file tertinggal di bucket

Status sekarang:
- ada rollback `storage.remove()` saat insert DB gagal

## 8. Quick Incident Triage

### OTP gagal login

Cek urutan:

1. CSP `connect-src` Nginx
2. Supabase Auth `Site URL` + Redirect URL
3. `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, anon key)
4. PM2 restart dengan `--update-env`

### Aksi submit/nilai/quiz tiba-tiba error

Cek:

1. `pm2 logs ekraf-lab --lines 100 --nostream`
2. Migrasi rate-limit RPC (`000007`)
3. Koneksi DB project Supabase baru

### Data dashboard kosong / aneh

Cek:

1. `program_sessions` ter-seed 16 baris
2. `profiles` user login ada dan role benar
3. RLS policy sesuai migrasi awal

## 9. Recommended Operational Routine

Setiap kali ganti project Supabase / database baru:

1. Update `.env.local`
2. Jalankan semua migrasi + seed
3. Verifikasi RPC `check_rate_limit`
4. Update CSP `connect-src` Nginx
5. Build ulang + `pm2 restart ... --update-env`
6. Smoke test OTP login + dashboard mentor/peserta
