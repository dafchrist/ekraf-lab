with day_fourteen_session as (
  select id
  from public.program_sessions
  where day_number = 14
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
  'Hari 14 - Final Project Sprint #1: Core Layout & Reusable Components' as title,
  'Hari 14 adalah sprint development pertama untuk final project. Peserta diminta mulai mengeksekusi fondasi project dengan repository yang sudah disiapkan di Hari 13. Ketentuan wajib: (1) bangun homepage atau flow utama yang paling penting, (2) mulai pecah project ke komponen yang masuk akal dan reusable, (3) rapikan struktur folder agar project tetap mudah dibaca, (4) pasang konten inti yang cukup realistis, bukan hanya placeholder kosong, (5) pastikan build tetap berjalan, (6) commit progres yang mencerminkan hasil sprint hari ini dengan jelas. Submission dilakukan via repository Git. Penilaian berfokus pada kualitas fondasi development, bukan jumlah fitur tambahan.' as description,
  '2026-04-11T16:00:00+07:00'::timestamptz as due_at,
  'git'::public.submission_mode as submission_mode,
  array[]::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"core_layout_progress","label":"Progress Halaman Inti","weight_percent":25,"note":"Homepage atau flow utama benar-benar mulai terbentuk dan bisa ditinjau."},
    {"key":"component_structure","label":"Struktur Komponen Reusable","weight_percent":25,"note":"Project mulai dipecah ke komponen yang masuk akal dan mengurangi duplikasi."},
    {"key":"project_organization","label":"Organisasi Folder & File","weight_percent":20,"note":"Struktur project rapi dan mendukung sprint lanjutan."},
    {"key":"content_integration","label":"Integrasi Konten Inti","weight_percent":15,"note":"Konten penting sudah mulai terhubung dan tidak terasa seperti template kosong."},
    {"key":"build_commit_hygiene","label":"Stabilitas Build & Kerapian Commit","weight_percent":15,"note":"Build masih sehat dan commit mencerminkan progres sprint dengan jelas."}
  ]'::jsonb as rubric_config
from day_fourteen_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 14 - Final Project Sprint #1: Core Layout & Reusable Components'
);
