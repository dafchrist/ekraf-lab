with day_twelve_session as (
  select id
  from public.program_sessions
  where day_number = 12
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
  'Hari 12 - Assessment #3: Deploy Website Live & Production Readiness' as title,
  'Hari 12 adalah assessment penutup fase modern tools. Peserta diminta menyiapkan project agar benar-benar siap diakses publik, bukan hanya berjalan di lokal. Ketentuan wajib: (1) pastikan project bisa dibuild ke mode production, (2) rapikan environment variable yang dibutuhkan sesuai stack project, (3) deploy project ke hosting yang sesuai, misalnya Vercel/Netlify atau platform lain yang relevan, (4) pastikan link live dapat diakses, (5) lakukan pengecekan pasca-deploy minimal pada homepage, navigasi utama, CTA/form penting, dan jika ada, fitur auth/API, (6) submission tetap dikirim dalam bentuk .zip berisi source code final versi assessment agar mentor bisa mereview struktur file, (7) di dalam project, sertakan informasi deployment seperlunya, misalnya konfigurasi atau catatan singkat yang membantu review. Karena ini assessment, penilaian berfokus pada kesiapan production: build, env, deploy, dan kualitas verifikasi setelah live.' as description,
  '2026-04-07T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"production_build","label":"Kesiapan Build Production","weight_percent":20,"note":"Project menunjukkan kesiapan build production dan tidak tampak bergantung pada mode development saja."},
    {"key":"env_configuration","label":"Konfigurasi Environment","weight_percent":20,"note":"Environment variable ditata masuk akal dan tidak di-hardcode secara sembarangan."},
    {"key":"deployment_live","label":"Keberhasilan Deployment Live","weight_percent":25,"note":"Project benar-benar siap dipublikasikan dan memiliki indikasi kuat bahwa deployment dapat berjalan dengan benar."},
    {"key":"post_deploy_verification","label":"Verifikasi Pasca-Deploy","weight_percent":20,"note":"Fitur inti diuji ulang setelah deploy, bukan hanya sekadar menghasilkan URL live."},
    {"key":"submission_project_quality","label":"Kualitas Project & Submission","weight_percent":15,"note":"Source code yang dikirim tetap rapi, terbaca, dan layak direview mentor."}
  ]'::jsonb as rubric_config
from day_twelve_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 12 - Assessment #3: Deploy Website Live & Production Readiness'
);
