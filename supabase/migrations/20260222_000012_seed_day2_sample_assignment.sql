with day_two_session as (
  select id
  from public.program_sessions
  where day_number = 2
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
  'Hari 2 - Profil UMKM (Form, Tabel, Multimedia, Semantic HTML)' as title,
  'Buat 1 halaman HTML profil UMKM yang lebih realistis dan siap masuk tahap styling di Hari 3. Fokus utama tugas ini adalah struktur konten yang lengkap, semantik, dan mudah dipahami user. Halaman wajib memuat: (1) header/judul brand UMKM + deskripsi singkat usaha, (2) section informasi usaha/produk, (3) tabel daftar minimal 3 produk (nama produk, ukuran/varian, harga), (4) form pemesanan/kontak dengan minimal field nama, nomor WhatsApp, pilihan produk, dan catatan, (5) minimal 1 elemen multimedia (gambar wajib, video/audio opsional) dengan atribut alt/caption yang jelas, (6) penggunaan semantic tags seperti main, header, section, article, footer/figure sesuai kebutuhan. Gunakan HTML yang rapi dan valid, label harus terhubung ke input, dan tabel tidak boleh dipakai untuk layout halaman. Submission dikirim dalam bentuk file .html atau .zip (jika memakai aset gambar/media terpisah). Sertakan nama file yang jelas, misalnya index.html atau hari-2-umkm-[nama].zip.' as description,
  '2026-02-26T16:00:00+07:00'::timestamptz as due_at,
  'file'::public.submission_mode as submission_mode,
  array['zip', 'html']::text[] as required_file_types,
  100::numeric as max_score,
  true as is_published,
  '[
    {"key":"semantic_structure","label":"Struktur & Semantic HTML","weight_percent":25,"note":"Gunakan struktur dokumen rapi dan semantic tags sesuai konteks (main, section, article, header, footer, figure)."},
    {"key":"form_accessibility","label":"Form & Aksesibilitas Dasar","weight_percent":25,"note":"Form memiliki field wajib, label terhubung ke input, dan struktur form mudah dipahami user."},
    {"key":"table_data_quality","label":"Tabel Data Produk","weight_percent":20,"note":"Tabel dipakai untuk data tabular dengan header yang jelas (thead/tbody/th/td) dan isi minimal 3 produk."},
    {"key":"media_content_completeness","label":"Multimedia & Kelengkapan Konten","weight_percent":15,"note":"Ada gambar/media relevan dengan alt/caption, serta konten profil UMKM cukup informatif."},
    {"key":"readability_cleanliness","label":"Kerapian Penulisan HTML","weight_percent":15,"note":"Indentasi rapi, penamaan file jelas, dan tidak ada struktur tag yang membingungkan."}
  ]'::jsonb as rubric_config
from day_two_session s
where not exists (
  select 1
  from public.assignments a
  where a.session_id = s.id
    and a.title = 'Hari 2 - Profil UMKM (Form, Tabel, Multimedia, Semantic HTML)'
);
