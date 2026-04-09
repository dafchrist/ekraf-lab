# TODO Implementasi Web App Ekraf Lab

Status legend:
- [ ] Belum mulai
- [~] Sedang dikerjakan
- [x] Selesai

## Stage 0 - Discovery & Sinkronisasi

- [x] Sinkronisasi jadwal resmi dari `docs/02.png`
- [x] Mapping 16 modul ke Day 1-16
- [x] Menetapkan keputusan produk awal (role, kelas, mode submit file/git)
- [x] Membuat source-of-truth jadwal di `src/lib/programSchedule.ts`
- [x] Menampilkan timeline jadwal resmi di landing page

## Stage 1 - Fondasi Proyek

- [x] Setup environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)
- [x] Install dependency Supabase client dan helper server/client
- [x] Struktur folder feature-first untuk auth, dashboard, absensi, materi, tugas, nilai
- [x] Komponen UI dasar (layout dashboard, nav, table, form, badge, empty-state)
- [x] Error boundary + loading state dasar

Kriteria selesai Stage 1:
- Aplikasi bisa boot dengan konfigurasi Supabase tanpa error runtime.

## Stage 2 - Database & Security (Supabase)

- [x] Buat skema tabel utama:
- [x] `profiles` (role: `admin_mentor` / `peserta`)
- [x] `program_sessions` (Day 1-16)
- [x] `attendance_records`
- [x] `materials` (legacy, tidak dipakai di v1 materi statis)
- [x] `assignments`
- [x] `submissions`
- [x] `grades`
- [x] `grade_components`
- [x] `activity_logs`
- [x] Seed data sesi berdasarkan `programSchedule`
- [x] RLS policy untuk semua tabel (mentor vs peserta)
- [x] Storage bucket untuk upload tugas (`assignment-submissions`)
- [x] Policy upload/download file submission
- [x] Trigger auto-provision `profiles` saat user signup

Kriteria selesai Stage 2:
- Query CRUD inti berjalan dan akses data sudah terbatasi role dengan benar.

## Stage 3 - Auth & Role Access

- [x] Implement Supabase Auth (email/password)
- [x] Halaman login/logout
- [x] Middleware proteksi route privat
- [x] Redirect by role (`admin_mentor` ke dashboard mentor, `peserta` ke dashboard peserta)
- [x] Halaman manajemen peserta (max 20 peserta)

Kriteria selesai Stage 3:
- User bisa login, session persisten, dan hanya melihat halaman sesuai role.

## Stage 4 - Modul Absensi

- [x] Mentor: input absensi per Day (hadir/izin/alpa)
- [x] Peserta: lihat riwayat absensi pribadi
- [x] Rekap persentase kehadiran per peserta
- [x] Rule kelulusan kehadiran minimal 80% (13/16)
- [ ] Lock absensi setelah batas waktu (opsional v1.1)

Kriteria selesai Stage 4:
- Data absensi valid, rekap otomatis, dan status minimum kehadiran terlihat.

## Stage 5 - Modul Materi

- [x] Materi statis Day 1-16 (diketik ulang dari modul) tanpa database
- [x] Peserta: akses materi berdasarkan day/sesi
- [x] Penandaan materi assessment (`Day 4`, `Day 8`, `Day 12`, `Day 16`)
- [x] Fitur pencarian/filter materi

Kriteria selesai Stage 5:
- Semua materi Day 1-16 bisa diakses peserta sesuai sesi.

## Stage 6 - Modul Tugas & Submission

- [x] Mentor: buat tugas + deadline per sesi
- [x] Peserta: upload file tugas (Day 1-12)
- [x] Peserta: submit `repo_url` + `live_url` (Day 13-16)
- [x] Versi/submission history
- [x] Status submission: on-time / late / missing
- [x] Aturan penalti telat otomatis sementara (`-5/hari`, cap `-30`)

Kriteria selesai Stage 6:
- Submission end-to-end berjalan untuk mode file dan mode git.

## Stage 7 - Penilaian

- [x] Konfigurasi bobot nilai global
- [x] Penilaian otomatis dasar:
- [x] kelengkapan submission
- [x] validasi format file/link
- [x] status keterlambatan
- [x] Penilaian manual mentor + feedback
- [x] Rubrik final project (Minggu 16) baseline v1
- [x] Nilai akhir otomatis + status lulus/gagal (berbasis skor final)

Kriteria selesai Stage 7:
- Nilai peserta terhitung otomatis dan bisa di-review mentor.

## Stage 8 - Dashboard & Laporan

- [x] Dashboard mentor (overview kehadiran, submission, nilai)
- [x] Dashboard peserta (progres pribadi)
- [x] Laporan kelulusan batch (rekap metrik kelas)
- [x] Export CSV (absensi, nilai, submission)

Kriteria selesai Stage 8:
- Mentor bisa memonitor kelas dan mengunduh laporan utama.

## Stage 9 - Hardening & QA

- [x] Validasi server-side semua form penting
- [x] Rate limit endpoint sensitif
- [x] Audit RLS ulang + negative testing
- [x] Uji alur lengkap mentor dan peserta
- [x] Perbaikan bug dan polish UX mobile

Kriteria selesai Stage 9:
- Alur inti stabil, aman, dan siap dipakai operasional.

## Stage 10 - Deployment

- [x] Setup environment production
- [x] Deploy app
- [x] Verifikasi storage upload + auth callback domain
- [x] Smoke test produksi
- [x] Dokumentasi operasional admin

Kriteria selesai Stage 10:
- Aplikasi live dan bisa dipakai untuk 1 batch penuh.

## Backlog (Setelah V1)

- [ ] Auto-grading kode yang lebih advance (lint/test/build runner terisolasi)
- [ ] Integrasi notifikasi WA/email
- [ ] Rubrik dinamis per assignment
- [ ] Multi-kelas/multi-musim
- [ ] Sertifikat otomatis

## Catatan Keputusan yang Masih Pending

- [x] Final rule penalti telat v1: `-5 poin/hari`, cap `-30 poin`
- [x] Final bobot nilai total v1: kehadiran `20`, tugas `50`, final project `30`
