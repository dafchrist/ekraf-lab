with day_eleven_session as (
  select id
  from public.program_sessions
  where day_number = 11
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
  'Hari 11 - Katalog Data Dinamis dari API (Fetch & JSON)' as title,
  'Tugas Hari 11 mengubah halaman yang sebelumnya statis menjadi lebih hidup dengan data dari API. Peserta diminta mengambil data dari endpoint publik sederhana, lalu merender hasilnya ke UI dengan alur yang stabil. Ketentuan wajib: (1) gunakan `fetch()` dengan pola `async/await`, (2) cek `response.ok` sebelum memproses data, (3) baca data JSON dan tampilkan minimal daftar item ke halaman, (4) sediakan loading state yang terlihat user, (5) tangani error state sederhana jika request gagal, (6) jika data kosong, tampilkan empty state yang jelas, (7) integrasi API harus menyatu dengan project UMKM atau simulasi katalog yang relevan, bukan sekadar menampilkan raw JSON di console, (8) submission dikirim dalam bentuk .zip. Penilaian hari ini berfokus pada alur data yang benar, stabilitas UI, dan kemampuan peserta merender data nyata ke antarmuka.' as description,
  '2026-04-03T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"fetch_flow","label":"Alur Fetch & Async","weight_percent":25,"note":"Request API dilakukan dengan pola yang benar, termasuk penggunaan async/await dan pengecekan response."},
    {"key":"data_rendering","label":"Render Data ke UI","weight_percent":25,"note":"Data dari API benar-benar ditampilkan ke halaman secara jelas dan relevan."},
    {"key":"state_handling","label":"Loading / Empty / Error State","weight_percent":20,"note":"UI memiliki state yang cukup untuk menangani kondisi menunggu, kosong, dan gagal."},
    {"key":"integration_quality","label":"Kualitas Integrasi dengan Project","weight_percent":15,"note":"Fitur API menyatu dengan konteks project dan tidak terasa seperti tempelan terpisah."},
    {"key":"code_submission_quality","label":"Kerapian Kode & Submission","weight_percent":15,"note":"Struktur kode tetap mudah dibaca dan file submission bersih."}
  ]'::jsonb as rubric_config
from day_eleven_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 11 - Katalog Data Dinamis dari API (Fetch & JSON)'
);
