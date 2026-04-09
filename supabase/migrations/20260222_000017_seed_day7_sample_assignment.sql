with day_seven_session as (
  select id
  from public.program_sessions
  where day_number = 7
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
  'Hari 7 - Katalog Interaktif UMKM (DOM Manipulation Dasar)' as title,
  'Lanjutkan project Hari 6, lalu gunakan DOM Manipulation untuk membuat tampilan katalog produk menjadi lebih interaktif. Fokus tugas Hari 7 adalah menghubungkan data dan elemen HTML secara nyata, bukan hanya menjalankan logika di console. Ketentuan wajib: (1) gunakan JavaScript external file yang terpisah dari HTML, (2) pilih elemen DOM dengan tepat menggunakan `getElementById`, `querySelector`, atau `querySelectorAll`, (3) lakukan minimal 2 jenis manipulasi DOM yang berbeda, misalnya mengubah teks (`textContent`), mengubah class (`classList`), mengubah atribut (`setAttribute`), atau menampilkan/sembunyikan detail, (4) buat minimal 1 interaksi berbasis tombol atau klik yang benar-benar mengubah tampilan halaman, (5) buat minimal 1 elemen baru secara dinamis dengan `createElement()` atau render list sederhana dari data array, (6) jika menghapus elemen, lakukan dengan cara yang jelas dan terkontrol, (7) hindari manipulasi berlebihan yang membuat struktur HTML sulit dipahami; perubahan harus tetap relevan dengan kebutuhan halaman UMKM, (8) sertakan id/class yang jelas di HTML agar relasi HTML dan JavaScript mudah dibaca mentor. Submission disarankan dalam bentuk .zip berisi HTML, CSS, JS, dan aset. Tugas ini menilai kemampuan peserta menghubungkan data, selector, event, dan tampilan visual secara terstruktur.' as description,
  '2026-03-10T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"selector_accuracy","label":"Ketepatan Selector DOM","weight_percent":20,"note":"Elemen dipilih dengan selector yang tepat dan hubungan antara HTML (id/class) dengan JavaScript jelas."},
    {"key":"dom_update_quality","label":"Manipulasi Isi/Class/Atribut","weight_percent":25,"note":"Peserta berhasil mengubah teks, class, atribut, atau visibilitas elemen dengan logika yang benar dan tidak membingungkan."},
    {"key":"interactive_behavior","label":"Interaksi UI yang Nyata","weight_percent":20,"note":"Ada tombol/aksi user yang benar-benar mengubah keadaan halaman secara jelas dan konsisten."},
    {"key":"dynamic_element_creation","label":"Pembuatan Elemen Dinamis","weight_percent":20,"note":"Peserta membuat atau merender elemen baru dari JavaScript (misalnya item list/card) dengan struktur yang rapi."},
    {"key":"code_readability_stability","label":"Kerapian Kode & Stabilitas DOM","weight_percent":15,"note":"Kode mudah dibaca, aman terhadap elemen null dasar, dan tidak membuat halaman error saat dipakai."}
  ]'::jsonb as rubric_config
from day_seven_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 7 - Katalog Interaktif UMKM (DOM Manipulation Dasar)'
);
