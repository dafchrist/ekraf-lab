insert into public.program_sessions (
  day_number,
  session_date,
  phase,
  module_title,
  focus,
  is_assessment,
  submission_mode
)
values
  (1, '2026-02-23', 'Foundation', 'Pengenalan Web Development', 'HTML dasar dan setup tools', false, 'file'),
  (2, '2026-02-25', 'Foundation', 'HTML Lanjutan', 'Form, table, multimedia, semantic HTML', false, 'file'),
  (3, '2026-02-27', 'Foundation', 'CSS Dasar', 'Selector, typography, box model', false, 'file'),
  (4, '2026-03-02', 'Foundation', 'CSS Layout', 'Flexbox, responsive, media query', true, 'file'),
  (5, '2026-03-04', 'Interactivity', 'JavaScript Dasar', 'Variabel, tipe data, kondisional', false, 'file'),
  (6, '2026-03-06', 'Interactivity', 'JS Loop Function Array', 'Loop, function, array method', false, 'file'),
  (7, '2026-03-09', 'Interactivity', 'DOM Manipulation', 'Manipulasi elemen dan class', false, 'file'),
  (8, '2026-03-11', 'Interactivity', 'Events LocalStorage', 'Event handling dan local storage', true, 'file'),
  (9, '2026-03-13', 'Modern Tools', 'Git GitHub', 'Version control dan workflow dasar', false, 'file'),
  (10, '2026-03-30', 'Modern Tools', 'CSS Framework', 'Bootstrap dan Tailwind', false, 'file'),
  (11, '2026-04-01', 'Modern Tools', 'API Fetch', 'Fetch, async-await, integrasi API', false, 'file'),
  (12, '2026-04-06', 'Modern Tools', 'Deployment', 'Publish ke Netlify/Vercel', true, 'file'),
  (13, '2026-04-08', 'Final Project', 'Planning dan Design', 'Riset UMKM, wireframe, perencanaan', false, 'git'),
  (14, '2026-04-10', 'Final Project', 'Development Sprint 1', 'Struktur HTML dan layout CSS', false, 'git'),
  (15, '2026-04-13', 'Final Project', 'Development Sprint 2', 'Fitur JS dan finishing', false, 'git'),
  (16, '2026-04-15', 'Final Project', 'Presentasi Final', 'Demo, penilaian, sertifikasi', true, 'git')
on conflict (day_number) do update
set
  session_date = excluded.session_date,
  phase = excluded.phase,
  module_title = excluded.module_title,
  focus = excluded.focus,
  is_assessment = excluded.is_assessment,
  submission_mode = excluded.submission_mode,
  updated_at = now();
