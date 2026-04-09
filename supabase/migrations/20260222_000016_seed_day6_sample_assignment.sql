with day_six_session as (
  select id
  from public.program_sessions
  where day_number = 6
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
  'Hari 6 - Inventori Produk UMKM (Loop, Function, Array Method)' as title,
  'Lanjutkan project Hari 5, lalu tambahkan logika JavaScript yang lebih terstruktur untuk mengelola data produk sederhana. Fokus tugas Hari 6 adalah membiasakan peserta mengolah data menggunakan loop, function, dan array method agar kode tidak lagi hanya berisi interaksi acak. Ketentuan wajib: (1) simpan JavaScript di file external terpisah dan pastikan file dipanggil dari HTML, (2) buat minimal 1 array berisi data produk, kategori, atau inventori; disarankan memakai array of object agar lebih realistis, (3) gunakan minimal 1 loop (`for`, `for...of`, atau `while`) untuk membaca atau menampilkan data, (4) buat minimal 2 function dengan nama yang jelas untuk memisahkan logika, misalnya fungsi hitung total, fungsi ambil produk aktif, atau fungsi format output, (5) gunakan minimal 2 array method dari daftar ini: `forEach`, `map`, `filter`, `find`, (6) tampilkan hasil pengolahan data ke console atau ke halaman secara sederhana, (7) hindari menulis semua logika dalam satu blok panjang tanpa pemisahan function, (8) struktur data dan nama variabel harus cukup deskriptif agar mentor bisa memahami alur kode dengan cepat. Submission disarankan dalam bentuk .zip berisi HTML, CSS (jika ada), JS, dan aset pendukung. Tugas ini menilai cara berpikir data, bukan kompleksitas visual. Mentor akan fokus pada apakah peserta benar-benar memahami kapan memakai loop, kapan memakai function, dan kapan memakai array method yang tepat.' as description,
  '2026-03-07T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"data_structure_readiness","label":"Struktur Data & Kerapian Variabel","weight_percent":20,"note":"Array/array of object disusun jelas, nama variabel mudah dipahami, dan data yang dipakai cukup realistis."},
    {"key":"loop_usage_accuracy","label":"Ketepatan Penggunaan Loop","weight_percent":20,"note":"Loop dipakai dengan benar untuk membaca atau memproses data tanpa bug dasar seperti kondisi tak berhenti atau indeks salah."},
    {"key":"function_modularity","label":"Function & Modularitas Logika","weight_percent":25,"note":"Logika dipisah ke function yang masuk akal, punya parameter/return yang jelas, dan membantu mengurangi duplikasi kode."},
    {"key":"array_method_application","label":"Penerapan Array Method","weight_percent":20,"note":"Peserta menggunakan method seperti forEach, map, filter, atau find secara tepat sesuai tujuan pengolahan data."},
    {"key":"output_readability","label":"Output & Keterbacaan Kode","weight_percent":15,"note":"Hasil pengolahan data terlihat jelas (console atau UI sederhana), dan kode tetap mudah dibaca serta tidak bercampur acak."}
  ]'::jsonb as rubric_config
from day_six_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 6 - Inventori Produk UMKM (Loop, Function, Array Method)'
);
