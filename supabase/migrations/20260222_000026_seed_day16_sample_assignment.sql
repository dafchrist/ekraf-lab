with day_sixteen_session as (
  select id
  from public.program_sessions
  where day_number = 16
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
  'Hari 16 - Final Project Submission & Presentasi Akhir' as title,
  'Hari 16 adalah penutup program. Peserta diminta mengunci versi final project yang siap dinilai dan dipresentasikan. Ketentuan wajib: (1) repository final harus berisi versi project yang paling stabil, (2) jika ada link live, pastikan dapat diakses dan relevan dengan versi repository terakhir, (3) rapikan README atau dokumentasi singkat agar mentor memahami konteks project, fitur inti, dan cara menjalankannya, (4) siapkan flow presentasi yang jelas: masalah, solusi, demo fitur utama, dan penjelasan teknis singkat, (5) commit terakhir harus merepresentasikan kondisi final submission. Submission dilakukan melalui repository Git. Penilaian Hari 16 menitikberatkan pada kelayakan final project secara menyeluruh: kualitas hasil, kualitas presentasi, dan kesiapan project untuk ditutup sebagai deliverable akhir bootcamp.' as description,
  '2026-04-15T16:00:00+07:00'::timestamptz as due_at,
  'git'::public.submission_mode as submission_mode,
  array[]::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"final_project_quality","label":"Kualitas Final Project","weight_percent":35,"note":"Project final berfungsi cukup baik, layak ditinjau, dan menunjukkan hasil kerja yang utuh."},
    {"key":"ui_ux_maturity","label":"Kematangan UI/UX","weight_percent":20,"note":"Antarmuka cukup rapi, nyaman dipakai, dan menunjukkan penyelesaian yang matang."},
    {"key":"code_structure","label":"Struktur Kode & Repository","weight_percent":20,"note":"Repository final tertata, commit terakhir jelas, dan project tetap mudah dipahami mentor."},
    {"key":"presentation_readiness","label":"Kesiapan Presentasi & Demo","weight_percent":15,"note":"Alur demo jelas dan project cukup aman untuk dipresentasikan."},
    {"key":"documentation_closure","label":"Dokumentasi & Penutupan Project","weight_percent":10,"note":"Ada informasi yang cukup untuk menjelaskan konteks, fitur, dan kondisi final project."}
  ]'::jsonb as rubric_config
from day_sixteen_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 16 - Final Project Submission & Presentasi Akhir'
);
