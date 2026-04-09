with day_three_session as (
  select id
  from public.program_sessions
  where day_number = 3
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
  'Hari 3 - Styling Profil UMKM (CSS Dasar: Selector, Typography, Box Model)' as title,
  'Lanjutkan halaman UMKM dari tugas Hari 2, lalu ubah tampilannya agar lebih profesional menggunakan CSS dasar. Fokus tugas ini adalah pemisahan struktur (HTML) dan tampilan (CSS), penggunaan selector yang tepat, konsistensi typography, serta pemahaman box model. Ketentuan wajib: (1) CSS utama dipisahkan ke file external .css dan dipanggil dari HTML menggunakan <link rel="stylesheet">, (2) terapkan styling minimal pada body, heading, paragraph, tabel, form, button, dan minimal 1 card/section utama, (3) gunakan kombinasi selector elemen, class, dan (jika perlu) id secara tepat dan tidak berlebihan, (4) terapkan typography yang konsisten (ukuran, weight, line-height, warna teks) sehingga hierarki judul dan isi jelas, (5) terapkan box model dengan benar pada minimal 2 komponen (padding, margin, border, border-radius), (6) gunakan warna yang konsisten (disarankan memakai CSS variables di :root untuk warna utama/teks), (7) hindari inline style untuk styling utama halaman. Submission dalam bentuk .zip (disarankan, berisi HTML + CSS + aset) atau .html jika semua aset menggunakan URL eksternal. Sertakan struktur file yang rapi, misalnya index.html dan styles/main.css. Bonus nilai jika styling form dan tabel terlihat nyaman dibaca tanpa mengubah struktur HTML inti secara berlebihan.' as description,
  '2026-02-28T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"css_structure_linking","label":"Pemisahan HTML & CSS (External CSS)","weight_percent":20,"note":"CSS dipisah ke file .css, dipanggil dengan benar dari HTML, dan tidak bergantung pada inline style untuk styling utama."},
    {"key":"selector_accuracy","label":"Ketepatan Selector CSS","weight_percent":20,"note":"Gunakan selector elemen/class/id secara tepat, tidak terlalu umum, dan mudah dipahami."},
    {"key":"typography_visual_hierarchy","label":"Typography & Hierarki Visual","weight_percent":20,"note":"Ukuran font, weight, line-height, dan warna teks konsisten sehingga judul/isi mudah dibedakan."},
    {"key":"box_model_spacing","label":"Box Model & Spacing","weight_percent":25,"note":"Padding, margin, border, dan radius digunakan tepat pada komponen; jarak antar section rapi dan konsisten."},
    {"key":"ui_cleanliness_consistency","label":"Kerapian UI & Konsistensi Styling","weight_percent":15,"note":"Warna, tombol, tabel, form, dan section terlihat satu gaya; penamaan class dan struktur file rapi."}
  ]'::jsonb as rubric_config
from day_three_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 3 - Styling Profil UMKM (CSS Dasar: Selector, Typography, Box Model)'
);
