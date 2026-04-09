# Program Sync: Jadwal Resmi Batch 2026

Dokumen ini menjadi acuan jadwal resmi implementasi sistem. Sumber tanggal mengikuti `docs/02.png`.

## Aturan Sinkronisasi

- Tanggal pada gambar jadwal adalah sumber kebenaran utama.
- Mapping modul menggunakan urutan `Modul_Minggu_01` sampai `Modul_Minggu_16`.
- Jika ada konflik antara teks ringkasan dan kalender visual, gunakan tanggal di kalender visual.

## Jadwal 16 Pertemuan

| Day | Tanggal | Modul | Fase | Catatan |
|---|---|---|---|---|
| Day 1 | 2026-02-23 | Minggu 1 - Pengenalan Web Development | Foundation | Pembukaan |
| Day 2 | 2026-02-25 | Minggu 2 - HTML Lanjutan | Foundation | - |
| Day 3 | 2026-02-27 | Minggu 3 - CSS Dasar | Foundation | - |
| Day 4 | 2026-03-02 | Minggu 4 - CSS Layout | Foundation | Project Assessment #1 |
| Day 5 | 2026-03-04 | Minggu 5 - JavaScript Dasar | Interactivity | - |
| Day 6 | 2026-03-06 | Minggu 6 - Loop Function Array | Interactivity | - |
| Day 7 | 2026-03-09 | Minggu 7 - DOM Manipulation | Interactivity | - |
| Day 8 | 2026-03-11 | Minggu 8 - Events LocalStorage | Interactivity | Project Assessment #2 |
| Day 9 | 2026-03-13 | Minggu 9 - Git GitHub | Modern Tools | Awal pengenalan Git |
| Day 10 | 2026-03-30 | Minggu 10 - CSS Framework | Modern Tools | - |
| Day 11 | 2026-04-01 | Minggu 11 - API Fetch | Modern Tools | - |
| Day 12 | 2026-04-06 | Minggu 12 - Deployment | Modern Tools | Project Assessment #3 |
| Day 13 | 2026-04-08 | Minggu 13 - Planning Design | Final Project | - |
| Day 14 | 2026-04-10 | Minggu 14 - Development Sprint 1 | Final Project | - |
| Day 15 | 2026-04-13 | Minggu 15 - Development Sprint 2 | Final Project | - |
| Day 16 | 2026-04-15 | Minggu 16 - Presentasi Final | Final Project | Presentasi & penilaian final |

## Keputusan Produk yang Dipakai

1. Role: `admin_mentor` dan `peserta`.
2. Kelas: 1 kelas per musim, kapasitas maksimal 20 peserta.
3. Auth: Supabase Auth.
4. Pengumpulan tugas Day 1 s.d. Day 12: upload file (zip/pdf/doc sesuai instruksi tugas).
5. Pengumpulan tugas Day 13 s.d. Day 16: transisi ke GitHub + URL deploy.
6. Keterlambatan: submit tetap diterima dengan pengurangan nilai otomatis.

## Implikasi Teknis untuk App

1. Fitur absensi berbasis sesi (`Day 1..16`) dengan tanggal fixed.
2. Fitur materi tertaut ke sesi + file modul.
3. Fitur tugas mendukung deadline per sesi dan status telat.
4. Fitur penilaian memisahkan skor otomatis, skor manual mentor, dan penalti keterlambatan.
