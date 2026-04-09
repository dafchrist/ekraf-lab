with day_one_session as (
  select id
  from public.program_sessions
  where day_number = 1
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
  'Day 1 - Landing Profil Pribadi (HTML Dasar)' as title,
  'Buat 1 halaman HTML profil pribadi dengan struktur semantik dasar. Wajib memuat: judul halaman, profil singkat, daftar skill, 1 link sosial/media, dan 1 gambar. Tidak perlu CSS kompleks. Fokus di struktur HTML rapi dan valid.' as description,
  '2026-02-24T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"structure_semantic","label":"Struktur & Semantik HTML","weight_percent":40,"note":"Gunakan doctype, head, body, heading berjenjang, dan semantic tag dasar."},
    {"key":"content_completeness","label":"Kelengkapan Konten","weight_percent":35,"note":"Memuat semua bagian wajib sesuai instruksi tugas."},
    {"key":"readability_documentation","label":"Kerapian & Keterbacaan","weight_percent":25,"note":"Indentasi rapi, penamaan file jelas, dan konten mudah dipahami."}
  ]'::jsonb as rubric_config
from day_one_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Day 1 - Landing Profil Pribadi (HTML Dasar)'
);
