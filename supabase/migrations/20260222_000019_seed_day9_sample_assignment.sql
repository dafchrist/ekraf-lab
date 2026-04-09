with day_nine_session as (
  select id
  from public.program_sessions
  where day_number = 9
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
  'Hari 9 - Setup Repository Project UMKM (Git & GitHub Dasar)' as title,
  'Fokus tugas Hari 9 adalah membangun workflow version control yang rapi untuk project yang sudah dikerjakan sampai fase interactivity. Peserta diminta menyiapkan repository project agar siap masuk fase modern tools dan final project. Ketentuan wajib: (1) project yang dikumpulkan adalah versi terbaru dari website UMKM yang sudah dikerjakan sebelumnya, (2) struktur file harus tetap rapi dan dapat dibuka mentor, (3) sertakan file `.gitignore` yang masuk akal untuk project web, (4) commit harus mencerminkan progres yang jelas, minimal satu commit final yang menandai kondisi project saat ini, (5) jika peserta belum nyaman penuh dengan GitHub, submission tetap dikirim sebagai .zip yang berisi source code terbaru dan file pendukung project, (6) struktur penamaan file/folder harus jelas agar transisi ke GitHub dan final project tidak berantakan. Penilaian hari ini menitikberatkan pada kesiapan project untuk masuk ke workflow yang lebih profesional: keteraturan file, disiplin versioning, dan kemampuan menjaga project tetap terbaca.' as description,
  '2026-03-16T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"project_readiness","label":"Kesiapan Struktur Project","weight_percent":25,"note":"Folder dan file project rapi, mudah dibuka, dan menunjukkan versi kerja terbaru yang masuk akal."},
    {"key":"git_workflow_awareness","label":"Pemahaman Workflow Git Dasar","weight_percent":20,"note":"Project menunjukkan kesiapan masuk ke workflow Git/GitHub, termasuk adanya file pendukung seperti `.gitignore` atau penataan yang sesuai."},
    {"key":"commit_hygiene","label":"Kerapian Versioning / Snapshot Project","weight_percent":20,"note":"Ada jejak versi/snapshot project yang jelas dan tidak membingungkan mentor saat meninjau progres."},
    {"key":"file_organization","label":"Organisasi File & Penamaan","weight_percent":20,"note":"Penamaan file/folder konsisten dan struktur project tidak acak."},
    {"key":"submission_quality","label":"Kualitas Submission","weight_percent":15,"note":"File yang dikirim lengkap, dapat dibuka, dan tidak menyulitkan proses review."}
  ]'::jsonb as rubric_config
from day_nine_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 9 - Setup Repository Project UMKM (Git & GitHub Dasar)'
);
