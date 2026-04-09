with day_ten_session as (
  select id
  from public.program_sessions
  where day_number = 10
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
  'Hari 10 - Rebuild UI dengan CSS Framework (Bootstrap/Tailwind)' as title,
  'Pada Hari 10, peserta diminta mempercepat produksi UI dengan memanfaatkan CSS framework secara sadar. Tugas ini bukan sekadar menempel class, tetapi menunjukkan bahwa peserta paham kapan framework membantu dan bagaimana menjaga kualitas layout. Ketentuan wajib: (1) lanjutkan project UMKM yang sudah ada, (2) gunakan salah satu pendekatan saja: Bootstrap atau Tailwind, jangan campur tanpa alasan yang jelas, (3) perbarui minimal homepage atau satu halaman utama agar memakai framework secara nyata, (4) pertahankan struktur konten yang jelas: hero, section informasi, CTA, dan elemen yang benar-benar berguna, (5) responsive behavior tetap harus terjaga, (6) style framework harus dipakai untuk mempercepat, bukan menggantikan logika struktur yang sudah benar, (7) submission dikirim dalam bentuk .zip berisi source code terbaru. Penilaian menitikberatkan pada ketepatan penggunaan framework dan hasil UI yang tetap rapi, bukan banyaknya class yang dipakai.' as description,
  '2026-03-31T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"framework_usage","label":"Ketepatan Penggunaan Framework","weight_percent":25,"note":"Framework dipakai secara benar dan konsisten, bukan sekadar menumpuk class tanpa tujuan."},
    {"key":"layout_quality","label":"Kualitas Layout & Responsiveness","weight_percent":25,"note":"Halaman utama tetap rapi, terbaca, dan nyaman di mobile maupun desktop."},
    {"key":"component_consistency","label":"Konsistensi UI Komponen","weight_percent":20,"note":"Tombol, card, spacing, dan hierarchy visual cukup seragam setelah memakai framework."},
    {"key":"content_structure","label":"Struktur Konten Tetap Jelas","weight_percent":15,"note":"Framework tidak merusak alur section, CTA, dan tujuan halaman."},
    {"key":"submission_cleanliness","label":"Kerapian Submission","weight_percent":15,"note":"File yang dikirim bersih, mudah dibuka, dan menunjukkan update yang relevan."}
  ]'::jsonb as rubric_config
from day_ten_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 10 - Rebuild UI dengan CSS Framework (Bootstrap/Tailwind)'
);
