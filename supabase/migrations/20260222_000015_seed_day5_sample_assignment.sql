with day_five_session as (
  select id
  from public.program_sessions
  where day_number = 5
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
  'Hari 5 - Interaksi Dasar Produk UMKM (JavaScript Dasar: Variabel, Kondisi, Event)' as title,
  'Lanjutkan landing page UMKM dari Hari 4, lalu tambahkan interaksi JavaScript dasar agar halaman tidak hanya statis. Fokus tugas Hari 5 adalah memahami cara memakai variabel, kondisi sederhana, dan event DOM untuk menciptakan perilaku interaktif yang mudah dipahami. Ketentuan wajib: (1) simpan JavaScript di file external terpisah dan panggil dari HTML, (2) buat minimal 1 tombol interaktif yang mengubah tampilan konten, misalnya tombol tampil/sembunyi harga, tombol ubah teks promo, atau tombol lihat detail, (3) gunakan minimal 2 variabel yang jelas fungsinya (contoh: status tampil harga, nama produk terpilih, atau nilai jumlah), (4) gunakan minimal 1 percabangan `if...else` untuk menentukan perilaku berbeda saat tombol diklik atau input berubah, (5) gunakan minimal 1 event listener seperti `click`, `change`, atau `submit`, (6) jika memakai form, tangani submit dengan `event.preventDefault()` lalu tampilkan respons sederhana seperti alert, pesan sukses, atau ringkasan pesanan, (7) JavaScript harus meningkatkan pengalaman halaman yang sudah ada, bukan mengganti seluruh struktur HTML secara berlebihan. Peserta boleh memakai data dummy sederhana, baik langsung di file JavaScript maupun dari elemen HTML yang sudah ada. Submission disarankan dalam bentuk .zip berisi HTML, CSS, JS, dan aset pendukung. Penilaian hari ini menitikberatkan pada logika dasar yang rapi, keterbacaan kode, dan keterhubungan antara interaksi JavaScript dengan tampilan halaman yang sudah dibangun di fase HTML/CSS.' as description,
  '2026-03-05T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"js_file_structure","label":"Struktur File JavaScript","weight_percent":20,"note":"JavaScript dipisah ke file external, dipanggil dengan benar dari HTML, dan penamaan file/fungsi cukup jelas."},
    {"key":"variables_and_logic","label":"Variabel & Logika Dasar","weight_percent":25,"note":"Menggunakan variabel dengan tujuan yang jelas dan menerapkan kondisi `if...else` atau logika setara untuk mengatur perilaku halaman."},
    {"key":"event_dom_interaction","label":"Event & Interaksi DOM","weight_percent":25,"note":"Ada event listener yang benar-benar bekerja dan terhubung dengan perubahan elemen di halaman (teks, class, visibilitas, atau pesan)."},
    {"key":"ux_feedback","label":"Respons Interaksi & UX Sederhana","weight_percent":15,"note":"User mendapat umpan balik yang jelas setelah interaksi, misalnya teks berubah, status tampil, alert, atau pesan sukses yang informatif."},
    {"key":"readability_code_quality","label":"Kerapian Kode & Konsistensi Implementasi","weight_percent":15,"note":"Kode mudah dibaca, tidak berantakan, nama variabel cukup deskriptif, dan implementasi JS menyatu dengan HTML/CSS yang sudah ada."}
  ]'::jsonb as rubric_config
from day_five_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 5 - Interaksi Dasar Produk UMKM (JavaScript Dasar: Variabel, Kondisi, Event)'
);
