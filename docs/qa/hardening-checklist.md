# Hardening Checklist V1

Tanggal update: 2026-02-21

## Security & Access

- [x] Semua route dashboard wajib login.
- [x] Guard role ditetapkan di halaman mentor/peserta (redirect lintas role).
- [x] Semua action penting (`create-participant`, `create-assignment`, `submit-assignment`, `grade-submission`, `save-attendance`) divalidasi server-side.
- [x] Rate limit aktif di action sensitif untuk menurunkan risiko abuse.
- [x] Upload submission hanya ke bucket `assignment-submissions`.
- [x] Storage URL file submission menggunakan signed URL (bukan public URL permanen).

## Database & RLS

- [x] RLS aktif pada tabel inti: `profiles`, `program_sessions`, `attendance_records`, `assignments`, `submissions`, `grades`, `grade_components`, `activity_logs`.
- [x] Peserta hanya bisa mengakses data miliknya sendiri (submission, nilai, absensi).
- [x] Mentor bisa mengelola data operasional kelas.
- [x] Trigger provisioning profile saat signup sudah diterapkan (`000003_profiles_on_signup.sql`).
- [x] Migrasi `000004_materials_bucket` dihapus karena materi v1 bersifat statis.

## Data Integrity

- [x] Batas peserta aktif per batch: 20.
- [x] Kehadiran minimum sertifikasi dihitung otomatis: 13 dari 16 sesi.
- [x] Status submission otomatis: `on-time`, `late`, `missing`, `not-submitted`.
- [x] Penalti telat v1: `-5 poin/hari` dengan batas `-30`.
- [x] Skor akhir tersimpan sebagai gabungan skor otomatis + manual - penalti.

## Manual QA Flow

- [x] Mentor login -> buat peserta -> peserta bisa login.
- [x] Mentor buat tugas mode file + git.
- [x] Peserta submit file (Day 1-12) dan link git/live (Day 13-16).
- [x] Mentor melihat submission + memberi nilai + feedback.
- [x] Peserta melihat nilai.
- [x] Mentor export CSV absensi/submission/nilai.
