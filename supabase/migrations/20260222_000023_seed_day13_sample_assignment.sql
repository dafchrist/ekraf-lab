with day_thirteen_session as (
  select id
  from public.program_sessions
  where day_number = 13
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
  'Hari 13 - Final Project Brief, Scope, dan Repository Setup' as title,
  'Mulai Hari 13, submission beralih ke mode repository Git. Peserta diminta menyiapkan fondasi final project secara serius sebelum sprint development. Ketentuan wajib: (1) buat atau rapikan repository khusus final project, (2) tentukan project brief yang jelas: target user, masalah utama, tujuan website, dan CTA inti, (3) tetapkan scope realistis serta definisi MVP, (4) siapkan sitemap atau struktur halaman inti, (5) siapkan konten dasar yang akan dipakai selama sprint development, (6) commit awal harus menunjukkan fondasi project yang jelas dan siap dikembangkan, (7) submission dikirim melalui repository Git yang bisa direview mentor. Penilaian Hari 13 berfokus pada kejernihan arah project dan kesiapan execution, bukan banyaknya fitur yang sudah selesai.' as description,
  '2026-04-09T16:00:00+07:00'::timestamptz as due_at,
  'git'::public.submission_mode as submission_mode,
  array[]::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"project_brief_clarity","label":"Kejelasan Project Brief","weight_percent":25,"note":"Masalah, target user, tujuan website, dan CTA utama dijelaskan dengan jelas."},
    {"key":"mvp_scope","label":"Ketepatan Scope & MVP","weight_percent":25,"note":"Scope project realistis dan fokus pada fitur inti yang benar-benar bisa diselesaikan."},
    {"key":"planning_structure","label":"Sitemap / Struktur Perencanaan","weight_percent":20,"note":"Ada struktur halaman atau wireframe dasar yang memandu sprint development."},
    {"key":"repo_readiness","label":"Kesiapan Repository Final Project","weight_percent":15,"note":"Repository tertata rapi dan siap menjadi basis kerja hari-hari berikutnya."},
    {"key":"execution_preparedness","label":"Kesiapan Eksekusi","weight_percent":15,"note":"Konten dasar, commit awal, dan arah kerja cukup siap untuk masuk ke sprint berikutnya."}
  ]'::jsonb as rubric_config
from day_thirteen_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 13 - Final Project Brief, Scope, dan Repository Setup'
);
