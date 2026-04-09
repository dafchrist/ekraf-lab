with day_four_session as (
  select id
  from public.program_sessions
  where day_number = 4
  limit 1
)
insert into public.assignments (
  session_id,
  title,
  description,
  due_at,
  submission_mode,
  required_file_types,
  max_score,
  is_published,
  rubric_config
)
select
  s.id as session_id,
  'Hari 4 - Assessment #1: Landing Page UMKM Responsive (Layout, Flexbox, Responsive CSS)' as title,
  'Ini adalah tugas assessment pertama untuk menilai pemahaman HTML + CSS dasar peserta secara utuh. Lanjutkan project UMKM dari Hari 2 dan Hari 3, lalu ubah menjadi landing page yang lebih siap dipresentasikan. Fokus utama assessment ini adalah kemampuan menyusun layout yang rapi, konsisten, dan responsive. Ketentuan wajib: (1) halaman harus memiliki minimal 3 area utama: header/navbar, hero section, dan section konten (contoh: produk/keunggulan/testimoni/kontak), (2) gunakan CSS external yang terpisah dari HTML, (3) gunakan Flexbox pada minimal 2 area layout, misalnya navbar, hero, card list, atau footer, (4) jika memakai grid, pastikan tetap dipahami dan digunakan untuk layout yang tepat, bukan sekadar dekorasi, (5) landing page harus tetap nyaman dibaca di desktop dan mobile sederhana (uji minimal lebar sekitar 360px dan lebar desktop), (6) sediakan minimal 1 call-to-action button yang menonjol, (7) spacing antar section, alignment, dan hierarki visual harus konsisten, (8) hindari penggunaan tabel untuk layout, (9) boleh tetap menggunakan data dummy dari tugas sebelumnya, tetapi tampilan harus menunjukkan peningkatan jelas dari sisi layout. Submission disarankan dalam bentuk .zip berisi HTML, CSS, dan aset pendukung. Jika memakai lebih dari 1 halaman (misalnya beranda + halaman produk), itu menjadi nilai tambah selama navigasi tetap rapi. Penilaian pada hari ini lebih ketat karena ini menjadi penutup fase HTML/CSS sebelum masuk JavaScript, jadi mentor akan menilai tidak hanya hasil akhir, tetapi juga keputusan layout, pemakaian Flexbox, dan kualitas responsive design.' as description,
  '2026-03-03T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"layout_structure","label":"Struktur Layout Utama","weight_percent":20,"note":"Header/navbar, hero, dan section konten tersusun jelas; alur baca halaman mudah dipahami dan tidak terasa acak."},
    {"key":"flexbox_implementation","label":"Implementasi Flexbox","weight_percent":25,"note":"Flexbox digunakan dengan tepat pada minimal 2 area, alignment rapi, dan pilihan properti seperti justify-content, align-items, gap, atau flex-wrap digunakan masuk akal."},
    {"key":"responsive_design","label":"Responsive Design","weight_percent":25,"note":"Tampilan tetap nyaman pada mobile dan desktop; layout tidak pecah, teks tidak bertumpuk, dan komponen tetap terbaca."},
    {"key":"visual_hierarchy_consistency","label":"Hierarki Visual & Konsistensi UI","weight_percent":15,"note":"Typography, tombol, card, dan jarak antar section konsisten; ada CTA yang jelas dan elemen penting mudah dikenali."},
    {"key":"cleanliness_submission_quality","label":"Kerapian File & Kualitas Submission","weight_percent":15,"note":"Struktur file rapi, penamaan jelas, HTML/CSS mudah dibaca, dan aset dikemas dengan baik dalam submission."}
  ]'::jsonb as rubric_config
from day_four_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 4 - Assessment #1: Landing Page UMKM Responsive (Layout, Flexbox, Responsive CSS)'
);
