with day_fifteen_session as (
  select id
  from public.program_sessions
  where day_number = 15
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
  'Hari 15 - Final Project Sprint #2: QA, Polishing, dan Demo Readiness' as title,
  'Hari 15 adalah sprint penutup sebelum presentasi final. Peserta diminta menstabilkan project, memoles kualitas UI/UX, dan menyiapkan alur demo yang akan dibawakan. Ketentuan wajib: (1) selesaikan fitur inti dari final project, (2) lakukan QA minimal pada navigasi, CTA, form, dan alur utama user, (3) prioritaskan bug kritis terlebih dahulu, (4) rapikan spacing, hierarchy, copy, dan detail visual yang membuat project terasa matang, (5) pastikan build tetap bersih dan project bisa dijalankan dengan stabil, (6) commit progres akhir sprint dengan catatan yang jelas. Submission dilakukan melalui repository Git. Penilaian Hari 15 berfokus pada kematangan project dan kesiapan menjelang presentasi.' as description,
  '2026-04-14T16:00:00+07:00'::timestamptz as due_at,
  'git'::public.submission_mode as submission_mode,
  array[]::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"feature_completion","label":"Penyelesaian Fitur Inti","weight_percent":25,"note":"Fitur utama project sudah berjalan dan tidak terasa setengah jadi."},
    {"key":"qa_stability","label":"QA & Stabilitas Alur Utama","weight_percent":25,"note":"Navigasi, CTA, form, dan flow penting sudah diuji dan cukup stabil."},
    {"key":"critical_bug_fixing","label":"Prioritas Perbaikan Bug","weight_percent":20,"note":"Bug yang paling mengganggu user diprioritaskan dan ditangani lebih dulu."},
    {"key":"ui_polish","label":"Polishing UI/UX","weight_percent":15,"note":"Project terasa lebih matang melalui perbaikan hierarchy, spacing, konsistensi, dan kejelasan interaksi."},
    {"key":"demo_readiness","label":"Kesiapan Demo","weight_percent":15,"note":"Project cukup siap untuk didemokan dan progress akhir sprint terlihat jelas di repository."}
  ]'::jsonb as rubric_config
from day_fifteen_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 15 - Final Project Sprint #2: QA, Polishing, dan Demo Readiness'
);
