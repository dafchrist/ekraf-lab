with day_eight_session as (
  select id
  from public.program_sessions
  where day_number = 8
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
  'Hari 8 - Assessment #2: UMKM Product Manager (Event, Validation, Local Storage)' as title,
  'Ini adalah assessment penutup fase interactivity. Lanjutkan project Hari 7 menjadi mini aplikasi pengelola produk sederhana yang bisa menerima input, merender daftar, dan menyimpan state di browser. Fokus utama Hari 8 adalah kestabilan interaksi: event handling yang jelas, validasi dasar, dan data yang tetap ada setelah refresh. Ketentuan wajib: (1) gunakan JavaScript external file, (2) sediakan minimal 1 form sederhana untuk menambah atau mengubah data produk, (3) tangani submit dengan `event.preventDefault()` lalu tampilkan feedback yang jelas ke user, (4) lakukan validasi dasar minimal untuk field wajib, (5) render data hasil input ke halaman secara dinamis, (6) simpan data ke `localStorage` menggunakan `JSON.stringify`, (7) saat halaman dibuka ulang, baca kembali data dari `localStorage` menggunakan `JSON.parse` lalu render ulang ke halaman, (8) sediakan minimal 1 aksi reset/hapus data atau penghapusan item, (9) struktur interaksi harus stabil: tidak error saat form kosong, refresh, atau data storage kosong. Submission disarankan dalam bentuk .zip berisi HTML, CSS, JS, dan aset pendukung. Karena ini assessment, mentor akan menilai tidak hanya apakah fitur ada, tetapi juga apakah alur event, validasi, dan penyimpanan state benar-benar konsisten dan bisa dipakai user.' as description,
  '2026-03-12T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"event_flow_stability","label":"Alur Event & Interaksi","weight_percent":20,"note":"Event click/input/submit dipakai dengan benar, termasuk `preventDefault()` pada form, dan alur interaksi terasa stabil."},
    {"key":"validation_feedback","label":"Validasi Form & Feedback User","weight_percent":20,"note":"Field penting divalidasi, pesan error/sukses jelas, dan user memahami hasil aksinya."},
    {"key":"dom_render_state","label":"Render DOM dari Data","weight_percent":20,"note":"Data benar-benar dirender ke halaman secara dinamis dan tampilan ikut diperbarui saat data berubah."},
    {"key":"storage_persistence","label":"Penyimpanan State ke Browser","weight_percent":25,"note":"Data disimpan dan dibaca kembali dari localStorage dengan benar menggunakan JSON stringify/parse, serta tetap konsisten setelah refresh."},
    {"key":"reset_cleanup_quality","label":"Reset/Hapus Data & Kerapian Kode","weight_percent":15,"note":"Aksi hapus/reset berjalan jelas, state lama tidak membingungkan, dan struktur kode tetap mudah dibaca."}
  ]'::jsonb as rubric_config
from day_eight_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 8 - Assessment #2: UMKM Product Manager (Event, Validation, Local Storage)'
);
