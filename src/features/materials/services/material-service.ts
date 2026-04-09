import { PROGRAM_SESSIONS } from "@/lib/programSchedule";
import { getMaterialPdfDownloadPath } from "@/features/materials/services/material-pdf";
import type {
  MaterialCaseStudy,
  MaterialChapter,
  MaterialCodeExample,
  MaterialItem,
  MaterialQuizItem,
  MaterialReference,
} from "@/features/materials/types/material";

type MaterialFilters = {
  day?: number;
  q?: string;
  assessmentOnly?: boolean;
};

type ModuleNote = {
  title: string;
  description: string;
  summary: string;
  key_topics: string[];
  practice: string;
  assessment_note: string | null;
};

const MODULE_NOTES: Record<number, ModuleNote> = {
  1: {
    title: "Pengenalan Web Development & HTML Dasar",
    description: "Fondasi web, struktur HTML, dan setup tools belajar.",
    summary:
      "Peserta memahami konsep website, alur kerja browser, serta peran frontend/backend. Praktik dimulai dari membuat halaman HTML pertama.",
    key_topics: [
      "Konsep website dan cara kerja web",
      "Frontend vs Backend vs Full Stack",
      "Struktur dasar HTML",
      "Tag heading, paragraph, ul, ol, li, link, image",
    ],
    practice: "Membuat halaman 'Tentang Saya'.",
    assessment_note: null,
  },
  2: {
    title: "HTML Lanjutan: Form, Table, Multimedia, Semantic",
    description: "Membangun halaman HTML yang kaya konten, terstruktur, dan siap dipakai user.",
    summary:
      "Fokus pada form, table, multimedia, dan semantic HTML agar dokumen lebih rapi, aksesibel, mudah dipahami, dan siap dikembangkan pada tahap styling.",
    key_topics: [
      "Form dan input types",
      "Table untuk data tabular",
      "Image, audio, video",
      "Semantic HTML",
      "Aksesibilitas dasar pada form dan konten",
    ],
    practice: "Membuat halaman profil UMKM berisi form pemesanan, tabel produk, dan media.",
    assessment_note: null,
  },
  3: {
    title: "CSS Dasar: Selector, Typography, Box Model",
    description: "Membangun tampilan visual yang konsisten dari struktur HTML yang sudah dibuat.",
    summary:
      "Peserta mempelajari cara menulis CSS dengan struktur rapi: selector, warna, typography, spacing, dan box model untuk membuat antarmuka yang lebih profesional.",
    key_topics: [
      "Inline, internal, external CSS",
      "Selector dasar dan lanjutan",
      "Color, typography, dan hierarchy visual",
      "Box model, margin, padding, border",
      "Prinsip konsistensi style antar komponen",
    ],
    practice: "Styling halaman profil UMKM agar lebih profesional dan konsisten.",
    assessment_note: null,
  },
  4: {
    title: "CSS Layout: Position, Flexbox, Responsive",
    description: "Menata layout modern dan adaptif berbagai layar.",
    summary:
      "Modul penutup fase foundation dengan fokus layout, flexbox, media query, dan mobile-first sebelum assessment project pertama.",
    key_topics: [
      "Display dan positioning",
      "Flexbox container/item",
      "Responsive design + media queries",
      "Mobile-first approach",
    ],
    practice: "PROJECT #1: Landing Page UMKM responsive.",
    assessment_note: "Project Assessment #1",
  },
  5: {
    title: "JavaScript Dasar: Variabel, Data, Kondisional",
    description: "Memulai logika interaktif di web.",
    summary:
      "Peserta memahami peran JavaScript, variabel, tipe data, operator, if-else, switch, dan debugging dasar.",
    key_topics: [
      "Variabel let/const/var",
      "Tipe data dan operator",
      "if-else dan switch",
      "Console debugging",
    ],
    practice: "Membuat kalkulator sederhana.",
    assessment_note: null,
  },
  6: {
    title: "JavaScript Lanjutan: Loop, Function, Array",
    description: "Mengolah data dan fungsi secara efisien.",
    summary:
      "Fokus pada loop, function, return, arrow function, array dan methods untuk menyusun logika aplikasi sederhana.",
    key_topics: [
      "for, while, do-while",
      "Function dan parameter",
      "Arrow function",
      "Array + methods",
    ],
    practice: "Membuat To-Do List sederhana.",
    assessment_note: null,
  },
  7: {
    title: "DOM Manipulation",
    description: "Mengubah tampilan halaman secara dinamis.",
    summary:
      "Peserta belajar memilih elemen, ubah konten/style/atribut, manipulasi class, create/delete element, dan traversal DOM.",
    key_topics: [
      "Konsep DOM tree",
      "Selecting elements",
      "Update content/style/attribute",
      "Create/delete element",
    ],
    practice: "Membuat dynamic product card.",
    assessment_note: null,
  },
  8: {
    title: "Events & Local Storage",
    description: "Menangani interaksi user dan simpan data lokal.",
    summary:
      "Modul penutup fase interactivity: event handling, form validation, event delegation, local/session storage, JSON.",
    key_topics: [
      "Event listeners dan event object",
      "Form events & validation",
      "Local storage dan session storage",
      "JSON untuk data kompleks",
    ],
    practice: "PROJECT #2: UMKM Product Manager.",
    assessment_note: "Project Assessment #2",
  },
  9: {
    title: "Git & GitHub",
    description: "Version control workflow untuk developer.",
    summary:
      "Peserta memahami version control, command git dasar, workflow commit/push/pull, branching, dan upload project ke GitHub.",
    key_topics: [
      "Git vs GitHub",
      "init, add, commit, log",
      "Push/pull",
      "Branching dan .gitignore",
    ],
    practice: "Upload project ke GitHub.",
    assessment_note: null,
  },
  10: {
    title: "CSS Framework: Bootstrap & Tailwind",
    description: "Percepatan styling dengan framework.",
    summary:
      "Fokus pada komponen Bootstrap, grid system, serta pengenalan utility-first lewat Tailwind untuk pengembangan lebih cepat.",
    key_topics: [
      "Kapan pakai framework",
      "Bootstrap setup + components",
      "Grid system",
      "Pengenalan Tailwind",
    ],
    practice: "Membangun halaman responsif berbasis framework.",
    assessment_note: null,
  },
  11: {
    title: "API & Fetch",
    description: "Mengambil data eksternal ke aplikasi web.",
    summary:
      "Peserta mempelajari fetch API, async/await, response JSON, error handling, dan menampilkan data API ke UI.",
    key_topics: [
      "Konsep API",
      "Fetch request",
      "Promise dan async/await",
      "Error handling",
    ],
    practice: "Integrasi data API ke halaman web.",
    assessment_note: null,
  },
  12: {
    title: "Deployment",
    description: "Mempublikasikan website ke internet.",
    summary:
      "Penutup fase modern tools: deploy ke Netlify/Vercel/GitHub Pages dan mempersiapkan project agar live dengan baik.",
    key_topics: [
      "Konsep hosting dan deployment",
      "Deploy Netlify",
      "Deploy Vercel",
      "Deploy GitHub Pages",
    ],
    practice: "PROJECT #3: Portfolio Website.",
    assessment_note: "Project Assessment #3",
  },
  13: {
    title: "Project Planning & Design",
    description: "Perencanaan final project website UMKM.",
    summary:
      "Peserta menyiapkan riset UMKM, wireframe, struktur konten, visual direction, dan setup project final.",
    key_topics: [
      "Riset kebutuhan UMKM",
      "Wireframe",
      "Konten dan arsitektur halaman",
      "Setup project final",
    ],
    practice: "Final project planning document.",
    assessment_note: null,
  },
  14: {
    title: "Development Sprint 1",
    description: "Implementasi struktur halaman dan layout utama.",
    summary:
      "Fokus pembangunan HTML+CSS seluruh section utama, responsive behavior, dan checkpoint review progress.",
    key_topics: [
      "Navbar, hero, about, products",
      "Gallery dan contact section",
      "Responsive layout",
      "Deploy preview",
    ],
    practice: "Sprint 1 deliverables siap review.",
    assessment_note: null,
  },
  15: {
    title: "Development Sprint 2",
    description: "Fitur interaktif dan final polishing.",
    summary:
      "Peserta menyelesaikan interaktivitas JavaScript dan kualitas akhir sebelum presentasi: validasi form, filter, smooth UX.",
    key_topics: [
      "Mobile menu toggle",
      "Form validation",
      "Filter/search produk",
      "Integration (mis. WhatsApp)",
    ],
    practice: "Finalisasi website siap demo.",
    assessment_note: null,
  },
  16: {
    title: "Presentasi Final",
    description: "Demo project, evaluasi, dan sertifikasi.",
    summary:
      "Sesi puncak untuk presentasi project UMKM, evaluasi berbasis rubrik, dan verifikasi capaian kelulusan program.",
    key_topics: [
      "Demo website live",
      "Rubrik penilaian final",
      "Feedback mentor",
      "Serah-terima ke UMKM",
    ],
    practice: "Presentasi final project per peserta.",
    assessment_note: "Final Assessment & Presentasi",
  },
};

const DAY_LEARNING_OBJECTIVES: Record<number, string[]> = {
  1: ["Memahami cara kerja web", "Mampu membuat dokumen HTML pertama", "Menyiapkan workflow editor dan browser devtools"],
  2: ["Membuat form yang benar", "Menggunakan semantic HTML", "Menyusun konten multimedia dan tabel"],
  3: ["Memahami selector CSS", "Menguasai box model", "Menerapkan tipografi dan warna konsisten"],
  4: ["Menyusun layout dengan Flexbox", "Menerapkan responsive design", "Menyelesaikan mini project #1"],
  5: ["Memahami variabel dan tipe data", "Menulis logika kondisional", "Melakukan debugging dasar JS"],
  6: ["Mengolah data dengan loop", "Menulis function reusable", "Memakai array method umum"],
  7: ["Memahami struktur DOM", "Mengubah elemen secara dinamis", "Membuat UI interaktif sederhana"],
  8: ["Mengelola event user", "Menyimpan data dengan localStorage", "Menyelesaikan mini project #2"],
  9: ["Memahami version control", "Menjalankan workflow commit/push/pull", "Mampu kolaborasi dasar via GitHub"],
  10: ["Memakai Bootstrap/Tailwind secara tepat", "Memahami utility-first vs component-based", "Membuat UI cepat dan konsisten"],
  11: ["Mengambil data dari API", "Mengelola async/await", "Menangani error dan loading state"],
  12: ["Deploy website ke hosting modern", "Memahami environment variable", "Menyelesaikan mini project #3"],
  13: ["Menyusun scope final project", "Membuat wireframe dan arsitektur konten", "Menentukan stack implementasi"],
  14: ["Menyelesaikan struktur halaman inti", "Menerapkan sistem layout responsif", "Menyiapkan review sprint 1"],
  15: ["Menambahkan fitur interaktif", "Melakukan polish UI/UX", "Finalisasi kualitas sebelum demo"],
  16: ["Presentasi proyek secara profesional", "Menerima dan merespons feedback", "Memahami evaluasi akhir dan rencana lanjut"],
};

const DAY_STUDY_STEPS: Record<number, string[]> = {
  1: ["Baca ringkasan konsep web", "Tonton demo struktur HTML", "Praktik membuat halaman profil"],
  2: ["Buat form valid", "Tambahkan tabel dan media", "Audit semantic tag dengan devtools"],
  3: ["Terapkan CSS external", "Refactor style jadi reusable", "Uji box model tiap section"],
  4: ["Bangun layout mobile-first", "Uji breakpoint utama", "Review hasil project assessment #1"],
  5: ["Latihan variabel & operator", "Tulis flow if/else", "Debug output di console"],
  6: ["Gunakan loop pada data list", "Pisah logic ke function", "Refactor dengan array method"],
  7: ["Query elemen DOM", "Update konten & class", "Buat komponen dinamis dari data"],
  8: ["Implement event click/input/submit", "Simpan state ke localStorage", "Review project assessment #2"],
  9: ["Inisialisasi repository", "Latihan commit berkualitas", "Push dan buat README"],
  10: ["Bangun UI dengan Bootstrap", "Bandingkan dengan Tailwind", "Rapikan design token/class"],
  11: ["Konsumsi endpoint publik", "Render data ke UI", "Tambahkan error boundary sederhana"],
  12: ["Siapkan build production", "Set env variable", "Deploy dan verifikasi domain"],
  13: ["Riset kebutuhan user UMKM", "Susun sitemap + wireframe", "Buat backlog sprint"],
  14: ["Implement section utama", "Uji responsive lintas device", "Publish preview untuk review"],
  15: ["Implement fitur JS final", "Optimasi performa dasar", "Lakukan QA checklist sebelum demo"],
  16: ["Susun slide/demo flow", "Presentasi live project", "Catat action item pasca review"],
};

const DAY_DELIVERABLES: Record<number, string[]> = {
  1: ["Halaman HTML profil pribadi"],
  2: ["Halaman form + tabel + multimedia"],
  3: ["Halaman profil dengan styling CSS rapi"],
  4: ["Landing page UMKM responsive (Assessment #1)"],
  5: ["Program kalkulator sederhana"],
  6: ["To-do list berbasis array/function"],
  7: ["Dynamic product card berbasis DOM"],
  8: ["UMKM Product Manager (Assessment #2)"],
  9: ["Repository GitHub dengan commit history jelas"],
  10: ["UI responsif menggunakan Bootstrap/Tailwind"],
  11: ["Halaman konsumsi API dengan state loading/error"],
  12: ["Portfolio website live (Assessment #3)"],
  13: ["Dokumen planning final project"],
  14: ["Sprint 1 build (layout + struktur utama)"],
  15: ["Sprint 2 build (fitur JS + polishing)"],
  16: ["Presentasi final + link deploy + repo"],
};

const DAY_REFERENCES: Record<number, MaterialReference[]> = {
  1: [
    { label: "MDN - HTML Introduction", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content" },
    { label: "MDN - How the Web Works", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works" },
  ],
  2: [
    { label: "MDN - HTML Forms", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms" },
    { label: "MDN - Semantic HTML", url: "https://developer.mozilla.org/en-US/docs/Glossary/Semantics" },
  ],
  3: [
    { label: "MDN - CSS First Steps", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics" },
    { label: "MDN - Box Model", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model" },
  ],
  4: [
    { label: "MDN - Flexbox", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox" },
    { label: "MDN - Responsive Design", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design" },
  ],
  5: [
    { label: "MDN - JavaScript Basics", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting" },
    { label: "MDN - if...else", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else" },
  ],
  6: [
    { label: "MDN - Loops and Iteration", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration" },
    { label: "MDN - Array Methods", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array" },
  ],
  7: [
    { label: "MDN - Introduction to the DOM", url: "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction" },
    { label: "MDN - Query Selector", url: "https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector" },
  ],
  8: [
    { label: "MDN - Event Reference", url: "https://developer.mozilla.org/en-US/docs/Web/Events" },
    { label: "MDN - Web Storage API", url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API" },
  ],
  9: [
    { label: "Git Documentation", url: "https://git-scm.com/doc" },
    { label: "GitHub Docs - Get Started", url: "https://docs.github.com/en/get-started" },
  ],
  10: [
    { label: "Bootstrap Docs", url: "https://getbootstrap.com/docs/" },
    { label: "Tailwind CSS Docs", url: "https://tailwindcss.com/docs" },
    { label: "React Docs (UI thinking)", url: "https://react.dev/learn" },
  ],
  11: [
    { label: "MDN - Fetch API", url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API" },
    { label: "React - Effects for Data Fetching", url: "https://react.dev/reference/react/useEffect" },
    { label: "Supabase JS Client", url: "https://supabase.com/docs/reference/javascript/introduction" },
  ],
  12: [
    { label: "Next.js Deployment", url: "https://nextjs.org/docs/app/building-your-application/deploying" },
    { label: "Vercel Docs", url: "https://vercel.com/docs" },
    { label: "Supabase Auth Overview", url: "https://supabase.com/docs/guides/auth" },
  ],
  13: [
    { label: "React Docs - Thinking in React", url: "https://react.dev/learn/thinking-in-react" },
    { label: "Next.js App Router", url: "https://nextjs.org/docs/app" },
    { label: "Supabase Architecture", url: "https://supabase.com/docs/guides/getting-started/architecture" },
  ],
  14: [
    { label: "React Components", url: "https://react.dev/learn/your-first-component" },
    { label: "Next.js Routing", url: "https://nextjs.org/docs/app/building-your-application/routing" },
  ],
  15: [
    { label: "React State Management", url: "https://react.dev/learn/managing-state" },
    { label: "Next.js Data Fetching", url: "https://nextjs.org/docs/app/building-your-application/data-fetching" },
    { label: "Supabase Storage", url: "https://supabase.com/docs/guides/storage" },
  ],
  16: [
    { label: "Web.dev Performance", url: "https://web.dev/learn/performance/" },
    { label: "GitHub Pull Request Guide", url: "https://docs.github.com/en/pull-requests" },
  ],
};

const DAY_CODE_EXAMPLES: Record<number, MaterialCodeExample[]> = {
  1: [
    {
      title: "Struktur Dokumen HTML5 yang Valid",
      language: "html",
      code: `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Profil Saya</title>
  </head>
  <body>
    <header>
      <h1>Halo, Saya Budi</h1>
      <p>Peserta Bootcamp Web Development</p>
    </header>

    <main>
      <section>
        <h2>Tentang Saya</h2>
        <p>Saya sedang belajar membangun website dari nol.</p>
      </section>
    </main>
  </body>
</html>`,
      explanation:
        "Gunakan struktur ini sebagai baseline semua proyek. Pastikan `lang`, `meta charset`, dan `viewport` selalu ada.",
    },
    {
      title: "Menyusun Konten Profil Dasar",
      language: "html",
      code: `<section>
  <h2>Skill yang Sedang Dipelajari</h2>
  <ul>
    <li>HTML dasar</li>
    <li>Struktur halaman</li>
    <li>Setup tools coding</li>
  </ul>

  <p>
    Kunjungi profil GitHub saya di
    <a href="https://github.com/username" target="_blank" rel="noreferrer">
      link ini
    </a>.
  </p>
</section>`,
      explanation:
        "Contoh ini melatih penggunaan heading, list, paragraph, dan anchor link secara semantik.",
    },
    {
      title: "Perbedaan `ul`, `ol`, dan `li`",
      language: "html",
      code: `<section>
  <h2>Produk Unggulan (Unordered List)</h2>
  <ul>
    <li>Kopi Robusta</li>
    <li>Kopi Arabika</li>
    <li>Kopi Blend</li>
  </ul>

  <h2>Langkah Pemesanan (Ordered List)</h2>
  <ol>
    <li>Pilih produk</li>
    <li>Isi data pemesanan</li>
    <li>Konfirmasi via WhatsApp</li>
  </ol>
</section>`,
      explanation:
        "`ul` dipakai untuk daftar tanpa urutan, `ol` untuk daftar berurutan, dan setiap item wajib menggunakan `li`.",
    },
    {
      title: "Checklist Setup DevTools (Komentar HTML)",
      language: "html",
      code: `<!--
Checklist setup Hari 1:
1. Install VS Code
2. Install extension Live Server (opsional)
3. Buka browser DevTools
4. Cek tab Elements dan Console
-->`,
      explanation:
        "Catatan seperti ini membantu peserta membangun kebiasaan kerja terstruktur sejak awal.",
    },
    {
      title: "Contoh Hierarki Heading dan Paragraph",
      language: "html",
      code: `<article>
  <h1>Profil UMKM Kopi Kampung</h1>
  <h2>Tentang Usaha</h2>
  <p>Kopi Kampung berdiri sejak 2018 di Bojonegoro.</p>

  <h3>Produk Unggulan</h3>
  <p>Kopi robusta, arabika, dan blend house.</p>

  <h4>Jam Operasional</h4>
  <p>Setiap hari pukul 08.00 - 21.00.</p>

  <h5>Kontak</h5>
  <p>WhatsApp: 08xxxxxxxxxx</p>

  <h6>Catatan</h6>
  <p>Informasi dapat berubah sewaktu-waktu.</p>
</article>`,
      explanation:
        "Gunakan `h1` hanya untuk judul utama halaman. `h2-h6` dipakai berjenjang sesuai subtopik.",
    },
    {
      title: "Contoh Tag Penekanan Teks",
      language: "html",
      code: `<p>
  Produk ini <strong>sangat direkomendasikan</strong> untuk pemula.
</p>
<p>
  Promo ini <b>terbatas</b> sampai akhir minggu.
</p>
<p>
  Tulisan <em>organic coffee</em> menekankan makna, sedangkan
  <i>italic</i> lebih ke gaya visual.
</p>
<p>
  <u>Alamat toko:</u> Jl. Contoh No. 12.
</p>
<p>
  Diskon spesial hari ini: <mark>20% untuk 50 pembeli pertama</mark>.
</p>
<p>
  Harga lama: <del>Rp35.000</del> menjadi Rp28.000.
</p>`,
      explanation:
        "`strong/em` punya makna semantik (penting/penekanan), sedangkan `b/i/u` lebih ke presentasi visual.",
    },
  ],
  2: [
    {
      title: "Form Pemesanan UMKM yang Lengkap",
      language: "html",
      code: `<form action="/pesan" method="post">
  <fieldset>
    <legend>Form Pemesanan</legend>

    <label for="nama">Nama Lengkap</label>
    <input id="nama" name="nama" type="text" required />

    <label for="wa">Nomor WhatsApp</label>
    <input id="wa" name="wa" type="tel" required />

    <label for="produk">Pilih Produk</label>
    <select id="produk" name="produk" required>
      <option value="">-- pilih --</option>
      <option value="robusta">Kopi Robusta</option>
      <option value="arabika">Kopi Arabika</option>
    </select>

    <label for="catatan">Catatan Pesanan</label>
    <textarea id="catatan" name="catatan" rows="4"></textarea>

    <button type="submit">Kirim Pesanan</button>
  </fieldset>
</form>`,
      explanation:
        "Gunakan `label` + `for` agar aksesibel, `required` untuk validasi dasar, dan `fieldset`/`legend` agar struktur form lebih jelas.",
    },
    {
      title: "Tabel Daftar Produk",
      language: "html",
      code: `<table>
  <caption>Daftar Produk Kopi Kampung</caption>
  <thead>
    <tr>
      <th>Produk</th>
      <th>Ukuran</th>
      <th>Harga</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Robusta</td>
      <td>250 gr</td>
      <td>Rp28.000</td>
    </tr>
    <tr>
      <td>Arabika</td>
      <td>250 gr</td>
      <td>Rp35.000</td>
    </tr>
  </tbody>
</table>`,
      explanation:
        "Gunakan `thead` untuk header kolom dan `tbody` untuk isi data agar struktur tabel jelas dan mudah diolah.",
    },
    {
      title: "Multimedia dan Semantic Layout",
      language: "html",
      code: `<main>
  <article>
    <header>
      <h1>Kopi Kampung Bojonegoro</h1>
      <p>Produk kopi lokal dengan roasting fresh.</p>
    </header>

    <figure>
      <img src="/kopi-robusta.jpg" alt="Kemasan kopi robusta" />
      <figcaption>Produk robusta best seller.</figcaption>
    </figure>

    <section>
      <h2>Video Proses Roasting</h2>
      <video controls width="360">
        <source src="/roasting.mp4" type="video/mp4" />
      </video>
    </section>
  </article>
</main>`,
      explanation:
        "Semantic tag (`main`, `article`, `header`, `section`, `figure`) membantu struktur dokumen lebih bermakna dan ramah aksesibilitas.",
    },
  ],
  3: [
    {
      title: "Inline CSS (Style Langsung di HTML)",
      language: "html",
      code: `<h1 style="color: #0f4a8a; margin-bottom: 8px;">
  Kopi Kampung Bojonegoro
</h1>
<p style="color: #475569; line-height: 1.7;">
  Kopi lokal dengan proses roasting harian.
</p>`,
      explanation:
        "Inline CSS dipakai langsung pada atribut `style`. Cocok untuk uji cepat, tapi tidak disarankan untuk banyak elemen karena sulit dirawat.",
    },
    {
      title: "Internal CSS (Tag `<style>` di HTML)",
      language: "html",
      code: `<head>
  <style>
    body {
      font-family: "Segoe UI", sans-serif;
    }

    .hero {
      background: #eef6ff;
      padding: 16px;
      border-radius: 12px;
    }
  </style>
</head>`,
      explanation:
        "Internal CSS ditulis di tag `<style>` dalam file HTML. Cocok untuk halaman tunggal, tetapi untuk proyek multi-halaman lebih baik external CSS.",
    },
    {
      title: "External CSS (Memanggil File `.css` dari HTML)",
      language: "html",
      code: `<!-- index.html -->
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Profil UMKM</title>
  <link rel="stylesheet" href="./styles/main.css" />
</head>`,
      explanation:
        "Ini cara yang direkomendasikan. HTML memanggil file CSS lewat tag `<link rel=\"stylesheet\">` agar style terpisah dan mudah dikelola.",
    },
    {
      title: "Selector Dasar dan Struktur Style",
      language: "css",
      code: `body {
  font-family: "Segoe UI", sans-serif;
  color: #1f2a37;
  background: #f8fbff;
}

h1 {
  color: #0f4a8a;
}

.subtitle {
  color: #4b607d;
}

#hero {
  padding: 20px;
  border-radius: 12px;
  background: #ffffff;
}
}`,
      explanation:
        "Contoh ini menunjukkan selector elemen (`body`, `h1`), class (`.subtitle`), dan id (`#hero`) agar peserta memahami level target styling.",
    },
    {
      title: "Typography dan Warna yang Konsisten",
      language: "css",
      code: `:root {
  --brand-primary: #0f4a8a;
  --text-main: #1f2a37;
  --text-muted: #5b708b;
}

h1, h2, h3 {
  line-height: 1.25;
  color: var(--brand-primary);
}

p {
  line-height: 1.7;
  color: var(--text-main);
}

.muted {
  color: var(--text-muted);
}`,
      explanation:
        "Gunakan CSS custom properties (`--brand-primary`) untuk menjaga warna dan tipografi tetap konsisten di semua section.",
    },
    {
      title: "Box Model pada Kartu Produk",
      language: "css",
      code: `.product-card {
  width: 320px;
  padding: 16px;
  margin: 24px auto;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 6px 20px rgba(15, 74, 138, 0.08);
}

.product-card img {
  width: 100%;
  border-radius: 8px;
  margin-bottom: 12px;
}`,
      explanation:
        "Peserta melihat langsung hubungan `content`, `padding`, `border`, dan `margin` dalam membentuk komponen yang rapi.",
    },
  ],
  4: [
    {
      title: "Struktur HTML Landing Page untuk Latihan Layout",
      language: "html",
      code: `<main class="landing">
  <header class="hero">
    <div>
      <h1>Kopi Kampung Bojonegoro</h1>
      <p>Kopi lokal fresh roast untuk rumah dan kantor.</p>
      <a class="cta" href="#kontak">Pesan Sekarang</a>
    </div>
    <img src="/hero-kopi.jpg" alt="Produk kopi unggulan" />
  </header>

  <section class="features">
    <article class="card">Biji kopi pilihan</article>
    <article class="card">Roasting harian</article>
    <article class="card">Kirim seluruh Indonesia</article>
  </section>

  <section id="kontak" class="contact">
    <h2>Kontak</h2>
    <p>WhatsApp: 08xxxxxxxxxx</p>
  </section>
</main>`,
      explanation:
        "HTML ini dipisah per section (`hero`, `features`, `contact`) agar styling layout menjadi lebih terkontrol dan mudah diresponsifkan.",
    },
    {
      title: "Position Dasar untuk Badge dan Overlay",
      language: "css",
      code: `.product-card {
  position: relative;
  width: 320px;
  border-radius: 16px;
  overflow: hidden;
}

.product-card img {
  width: 100%;
  display: block;
}

.badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #dc2626;
  color: #fff;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
}

.caption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.72);
  color: #fff;
  padding: 10px 12px;
}`,
      explanation:
        "Pola ini menunjukkan penggunaan `position: relative` pada parent dan `absolute` pada elemen anak untuk badge promo/overlay caption.",
    },
    {
      title: "Cheatsheet Flexbox: Container vs Item",
      language: "css",
      code: `.container {
  display: flex;              /* mengaktifkan Flexbox */
  flex-direction: row;        /* arah sumbu utama: row | row-reverse | column | column-reverse */
  justify-content: flex-start;/* posisi item di sumbu utama */
  align-items: stretch;       /* posisi item di sumbu silang */
  flex-wrap: nowrap;          /* apakah item boleh turun baris */
  gap: 16px;                  /* jarak antar item */
}

.item {
  flex-grow: 0;               /* boleh membesar saat ada ruang kosong */
  flex-shrink: 1;             /* boleh mengecil saat ruang sempit */
  flex-basis: auto;           /* ukuran dasar sebelum grow/shrink */
  /* shorthand umum: flex: grow shrink basis; */
  /* contoh: flex: 1 1 220px; */
}`,
      explanation:
        "Bedakan properti milik container dan item. Error paling sering terjadi karena properti container dipasang di child, atau sebaliknya.",
    },
    {
      title: "Memahami Sumbu Flex Secara Praktis",
      language: "css",
      code: `.row-layout {
  display: flex;
  flex-direction: row; /* sumbu utama horizontal */
  justify-content: space-between; /* kiri-kanan pada sumbu utama */
  align-items: center; /* atas-bawah pada sumbu silang */
}

.column-layout {
  display: flex;
  flex-direction: column; /* sumbu utama vertikal */
  justify-content: center; /* atas-bawah pada sumbu utama */
  align-items: flex-start; /* kiri-kanan pada sumbu silang */
}`,
      explanation:
        "Saat `flex-direction` berubah, arti sumbu utama/silang juga ikut berubah. Ini kunci agar tidak tertukar antara `justify-content` dan `align-items`.",
    },
    {
      title: "Flexbox: Menata Hero Dua Kolom",
      language: "css",
      code: `.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 32px;
  background: #f8fbff;
  border-radius: 20px;
}

.hero > div {
  flex: 1 1 420px;
}

.hero img {
  flex: 1 1 320px;
  width: 100%;
  max-width: 420px;
  border-radius: 16px;
}`,
      explanation:
        "Gunakan Flexbox untuk layout satu dimensi. `gap`, `align-items`, dan `justify-content` membantu kontrol jarak dan perataan elemen.",
    },
    {
      title: "Pola Layout Navbar dengan Flexbox",
      language: "css",
      code: `.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
}

.navbar .menu {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.navbar .actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}`,
      explanation:
        "Pola ini umum untuk header: brand di kiri, menu tengah, tombol aksi di kanan. `margin-left: auto` bisa mendorong blok ke sisi akhir sumbu utama.",
    },
    {
      title: "Flexbox Wrap untuk Kartu Fitur",
      language: "css",
      code: `.features {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 24px;
}

.features .card {
  flex: 1 1 220px;
  padding: 18px;
  border: 1px solid #dbe3ee;
  border-radius: 14px;
  background: #ffffff;
}`,
      explanation:
        "`flex-wrap` membuat item pindah baris saat ruang habis. `flex: 1 1 220px` memberi lebar minimum kartu sekaligus tetap fleksibel.",
    },
    {
      title: "Kapan Pakai `flex` pada Item: Contoh Perbandingan",
      language: "css",
      code: `.card-a { flex: 1 1 220px; } /* fleksibel, minimum 220px */
.card-b { flex: 2 1 220px; } /* dapat jatah ruang 2x lebih besar */
.card-c { flex: 0 0 220px; } /* fixed 220px, tidak grow/shrink */

.layout {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}`,
      explanation:
        "Gunakan `flex: 1 1 ...` untuk kartu responsif. Gunakan `0 0 ...` hanya jika ukuran item memang harus tetap.",
    },
    {
      title: "Responsive Mobile-First + Media Query",
      language: "css",
      code: `.landing {
  max-width: 1080px;
  margin: 0 auto;
  padding: 16px;
}

.hero {
  display: flex;
  flex-direction: column;
}

@media (min-width: 768px) {
  .landing {
    padding: 24px;
  }

  .hero {
    flex-direction: row;
  }
}`,
      explanation:
        "Mulai dari layout mobile (`column`) lalu tingkatkan untuk tablet/desktop dengan `@media (min-width: ...)`. Ini inti pendekatan mobile-first.",
    },
    {
      title: "Debugging Flexbox: Checklist Saat Layout Pecah",
      language: "css",
      code: `/* 1) pastikan parent benar-benar flex */
.parent { display: flex; }

/* 2) cek item terlalu lebar karena min-width default */
.child { min-width: 0; }

/* 3) jika item menumpuk, evaluasi wrap */
.parent { flex-wrap: wrap; }

/* 4) hindari tinggi card tidak rata */
.parent { align-items: stretch; }

/* 5) gunakan gap, hindari margin acak */
.parent { gap: 16px; }`,
      explanation:
        "Saat layout rusak, cek dari parent terlebih dulu (`display`, `direction`, `wrap`) lalu cek item (`flex`, `min-width`, konten terlalu panjang).",
    },
  ],
  5: [
    {
      title: "Memanggil File JavaScript External dari HTML",
      language: "html",
      code: `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Promo UMKM</title>
  </head>
  <body>
    <h1>Promo Hari Ini</h1>
    <p id="promoText">Belum ada promo aktif.</p>

    <script src="./scripts/main.js"></script>
  </body>
</html>`,
      explanation:
        "Untuk proyek nyata, JavaScript sebaiknya dipisah ke file external. Letakkan `<script>` sebelum penutup `</body>` agar elemen HTML sudah tersedia saat script dijalankan.",
    },
    {
      title: "Perbedaan `var`, `let`, dan `const`",
      language: "javascript",
      code: `var namaToko = "Kopi Kampung";   // gaya lama, masih valid tetapi tidak direkomendasikan
let stokHariIni = 24;            // nilainya bisa diubah
const pajak = 0.11;              // nilainya tidak boleh di-reassign

stokHariIni = stokHariIni - 2;

console.log(namaToko);
console.log(stokHariIni);
console.log(pajak);`,
      explanation:
        "`let` dipakai untuk nilai yang berubah, `const` untuk nilai tetap, dan `var` sebaiknya dihindari untuk kode baru karena perilaku scope-nya lebih membingungkan.",
    },
    {
      title: "Tipe Data dan Operator Dasar",
      language: "javascript",
      code: `const namaProduk = "Kopi Robusta"; // string
const harga = 28000;             // number
const stokTersedia = true;       // boolean
const diskon = null;             // null
let catatan;                     // undefined

const jumlahBeli = 2;
const subtotal = harga * jumlahBeli;
const total = subtotal + 5000;

console.log("Subtotal:", subtotal);
console.log("Total + ongkir:", total);
console.log("Stok tersedia?", stokTersedia);`,
      explanation:
        "Hari 5 wajib memahami tipe data dasar (`string`, `number`, `boolean`, `null`, `undefined`) dan operator aritmatika seperti `+`, `-`, `*`, `/`, `%`.",
    },
    {
      title: "Perbandingan `==` vs `===`",
      language: "javascript",
      code: `console.log(5 == "5");   // true
console.log(5 === "5");  // false

const jumlah = "10";

if (jumlah === 10) {
  console.log("Tipe dan nilai sama");
} else {
  console.log("Gunakan parsing jika data masih string");
}`,
      explanation:
        "`==` melakukan konversi tipe otomatis sehingga berisiko menimbulkan hasil yang tidak terduga. Biasakan gunakan `===` agar perbandingan lebih aman dan eksplisit.",
    },
    {
      title: "Kondisional `if...else` untuk Status Promo",
      language: "javascript",
      code: `const totalBelanja = 125000;
const promoText = document.getElementById("promoText");

if (totalBelanja >= 100000) {
  promoText.textContent = "Selamat, Anda mendapat gratis ongkir.";
} else {
  promoText.textContent = "Belanja minimal Rp100.000 untuk gratis ongkir.";
}`,
      explanation:
        "Gunakan `if...else` saat hanya ada dua kemungkinan utama. Ini pola paling dasar untuk menampilkan respons berbeda berdasarkan kondisi tertentu.",
    },
    {
      title: "Kondisional Bertingkat `else if`",
      language: "javascript",
      code: `const nilaiQuiz = 78;
let pesan = "";

if (nilaiQuiz >= 90) {
  pesan = "Sangat baik";
} else if (nilaiQuiz >= 75) {
  pesan = "Sudah cukup baik";
} else if (nilaiQuiz >= 60) {
  pesan = "Perlu latihan lagi";
} else {
  pesan = "Harus mengulang materi";
}

console.log(pesan);`,
      explanation:
        "Gunakan `else if` saat kondisi lebih dari dua level. Susun dari syarat paling spesifik/tinggi ke yang lebih umum agar alurnya mudah dibaca.",
    },
    {
      title: "Menggunakan `switch` untuk Pilihan User",
      language: "javascript",
      code: `const metodePengiriman = "express";
let estimasi = "";

switch (metodePengiriman) {
  case "reguler":
    estimasi = "Estimasi 3-4 hari";
    break;
  case "express":
    estimasi = "Estimasi 1 hari";
    break;
  case "instan":
    estimasi = "Estimasi di hari yang sama";
    break;
  default:
    estimasi = "Metode pengiriman tidak dikenal";
}

console.log(estimasi);`,
      explanation:
        "`switch` cocok saat membandingkan satu nilai terhadap banyak opsi tetap. Jangan lupa `break` agar eksekusi tidak lanjut ke case berikutnya.",
    },
    {
      title: "Event Dasar: Tombol Ubah Teks Promo",
      language: "javascript",
      code: `const buttonPromo = document.getElementById("togglePromo");
const promoInfo = document.getElementById("promoInfo");

let promoAktif = false;

buttonPromo.addEventListener("click", function () {
  if (promoAktif) {
    promoInfo.textContent = "Promo belum diaktifkan.";
    buttonPromo.textContent = "Aktifkan Promo";
  } else {
    promoInfo.textContent = "Promo aktif: beli 2 gratis 1.";
    buttonPromo.textContent = "Sembunyikan Promo";
  }

  promoAktif = !promoAktif;
});`,
      explanation:
        "Walau pendalaman DOM ada di Hari 7, peserta Hari 5 sudah perlu memahami pola dasar event: ambil elemen, pasang listener, cek kondisi, lalu ubah output.",
    },
    {
      title: "Validasi Sederhana dengan `preventDefault()`",
      language: "javascript",
      code: `const form = document.getElementById("orderForm");
const namaInput = document.getElementById("nama");
const statusText = document.getElementById("statusText");

form.addEventListener("submit", function (event) {
  event.preventDefault();

  if (namaInput.value.trim() === "") {
    statusText.textContent = "Nama wajib diisi sebelum mengirim form.";
  } else {
    statusText.textContent = "Pesanan berhasil dicatat secara lokal.";
  }
});`,
      explanation:
        "Pola ini penting untuk melatih logika validasi tanpa langsung me-reload halaman. `trim()` membantu memastikan input spasi kosong tidak dianggap valid.",
    },
    {
      title: "Debugging Dasar dengan `console`",
      language: "javascript",
      code: `const harga = 28000;
const jumlah = 3;
const total = harga * jumlah;

console.log("Harga satuan:", harga);
console.log("Jumlah beli:", jumlah);
console.log("Total bayar:", total);

console.warn("Pastikan diskon belum diterapkan.");

if (total > 100000) {
  console.info("Order termasuk transaksi besar.");
}`,
      explanation:
        "Hari 5 bukan hanya menulis logika, tetapi juga belajar membaca alur program. `console.log`, `warn`, dan `info` membantu melihat nilai saat script berjalan.",
    },
  ],
  6: [
    {
      title: "Loop `for` Dasar untuk Mencetak Daftar",
      language: "javascript",
      code: `const produk = ["Kopi Robusta", "Kopi Arabika", "Cold Brew"];

for (let i = 0; i < produk.length; i += 1) {
  console.log(\`\${i + 1}. \${produk[i]}\`);
}`,
      explanation:
        "`for` klasik cocok saat kamu butuh kontrol penuh terhadap indeks, misalnya untuk menampilkan nomor urut, membatasi iterasi, atau mengakses item berdasarkan posisi.",
    },
    {
      title: "Loop `for...of` untuk Membaca Isi Array",
      language: "javascript",
      code: `const kategoriProduk = ["Minuman", "Biji Kopi", "Merchandise"];

for (const kategori of kategoriProduk) {
  console.log("Kategori:", kategori);
}`,
      explanation:
        "`for...of` lebih bersih saat kamu hanya butuh membaca isi array satu per satu tanpa perlu indeks manual.",
    },
    {
      title: "Loop `while` untuk Proses Berulang Berdasarkan Kondisi",
      language: "javascript",
      code: `let stok = 5;

while (stok > 0) {
  console.log("Stok tersisa:", stok);
  stok -= 1;
}

console.log("Stok habis.");`,
      explanation:
        "`while` dipakai saat perulangan bergantung pada kondisi yang bisa berubah. Pastikan kondisi akhirnya tercapai agar tidak terjadi loop tak berujung.",
    },
    {
      title: "Function Dasar dengan Parameter",
      language: "javascript",
      code: `function hitungSubtotal(harga, jumlah) {
  const subtotal = harga * jumlah;
  return subtotal;
}

const hasil = hitungSubtotal(28000, 3);
console.log("Subtotal:", hasil);`,
      explanation:
        "Function membuat logika bisa dipakai ulang. Parameter (`harga`, `jumlah`) adalah input, sedangkan `return` mengembalikan hasil agar bisa digunakan kembali di bagian lain program.",
    },
    {
      title: "Arrow Function untuk Operasi Singkat",
      language: "javascript",
      code: `const hitungDiskon = (harga, persenDiskon) => {
  return harga * (persenDiskon / 100);
};

const diskon = hitungDiskon(50000, 10);
console.log("Nilai diskon:", diskon);`,
      explanation:
        "Arrow function adalah penulisan fungsi modern yang ringkas. Cocok untuk operasi singkat, callback, dan pola array method yang akan banyak dipakai setelah Hari 6.",
    },
    {
      title: "Array Berisi Object",
      language: "javascript",
      code: `const inventori = [
  { nama: "Kopi Robusta", harga: 28000, stok: 12 },
  { nama: "Kopi Arabika", harga: 35000, stok: 7 },
  { nama: "Cold Brew", harga: 18000, stok: 0 },
];

console.log(inventori[0].nama);
console.log(inventori[1].harga);`,
      explanation:
        "Di proyek nyata, array sering berisi object, bukan hanya string. Struktur ini lebih realistis untuk data produk, daftar pesanan, atau catatan inventori.",
    },
    {
      title: "Menggunakan `forEach` untuk Efek Samping",
      language: "javascript",
      code: `const produk = ["Robusta", "Arabika", "Blend"];

produk.forEach((item, index) => {
  console.log(\`Produk ke-\${index + 1}: \${item}\`);
});`,
      explanation:
        "`forEach` dipakai saat tujuan utamanya menjalankan aksi pada tiap item, misalnya mencetak ke console atau merender ke halaman. Ia tidak mengembalikan array baru.",
    },
    {
      title: "Menggunakan `map` untuk Membuat Array Baru",
      language: "javascript",
      code: `const hargaDasar = [28000, 35000, 18000];

const hargaDisplay = hargaDasar.map((harga) => {
  return \`Rp\${harga.toLocaleString("id-ID")}\`;
});

console.log(hargaDisplay);`,
      explanation:
        "`map` dipakai saat setiap item diubah menjadi bentuk baru. Hasilnya adalah array baru dengan jumlah item yang sama.",
    },
    {
      title: "Menggunakan `filter` untuk Menyaring Data",
      language: "javascript",
      code: `const inventori = [
  { nama: "Kopi Robusta", stok: 12 },
  { nama: "Kopi Arabika", stok: 7 },
  { nama: "Cold Brew", stok: 0 },
];

const produkTersedia = inventori.filter((item) => item.stok > 0);

console.log(produkTersedia);`,
      explanation:
        "`filter` dipakai untuk mengambil sebagian data yang memenuhi syarat tertentu. Sangat berguna untuk hanya menampilkan produk yang masih tersedia.",
    },
    {
      title: "Menggunakan `find` untuk Mencari Satu Item",
      language: "javascript",
      code: `const inventori = [
  { kode: "A01", nama: "Kopi Robusta" },
  { kode: "A02", nama: "Kopi Arabika" },
  { kode: "A03", nama: "Cold Brew" },
];

const produk = inventori.find((item) => item.kode === "A02");

console.log(produk);`,
      explanation:
        "`find` mengembalikan item pertama yang cocok. Berbeda dengan `filter`, hasil `find` adalah satu object atau `undefined` jika tidak ditemukan.",
    },
    {
      title: "Menggabungkan Function + Array Method",
      language: "javascript",
      code: `const inventori = [
  { nama: "Kopi Robusta", stok: 12 },
  { nama: "Kopi Arabika", stok: 7 },
  { nama: "Cold Brew", stok: 0 },
];

function ambilNamaProdukAktif(items) {
  return items
    .filter((item) => item.stok > 0)
    .map((item) => item.nama);
}

const daftarAktif = ambilNamaProdukAktif(inventori);
console.log(daftarAktif);`,
      explanation:
        "Pola ini penting di Hari 6: pisahkan logika ke function, lalu gunakan array method untuk membuat alur data lebih singkat, jelas, dan mudah dirawat.",
    },
  ],
  7: [
    {
      title: "Memahami Struktur DOM dari HTML",
      language: "html",
      code: `<main id="app">
  <section class="product-card">
    <h2 id="productTitle">Kopi Robusta</h2>
    <p class="price">Rp28.000</p>
    <button id="toggleDetail">Lihat Detail</button>
    <p id="productDetail" hidden>
      Biji kopi robusta lokal dengan roasting medium dark.
    </p>
  </section>
</main>`,
      explanation:
        "DOM dibentuk dari elemen HTML yang sudah ada. Sebelum memanipulasi dengan JavaScript, peserta harus jelas elemen mana yang ingin dipilih dan diubah.",
    },
    {
      title: "Memilih Elemen dengan `querySelector` dan `getElementById`",
      language: "javascript",
      code: `const titleElement = document.getElementById("productTitle");
const detailElement = document.querySelector("#productDetail");
const priceElement = document.querySelector(".price");

console.log(titleElement);
console.log(detailElement);
console.log(priceElement);`,
      explanation:
        "`getElementById` cepat untuk target id tunggal. `querySelector` lebih fleksibel karena bisa memakai selector CSS (`#id`, `.class`, `tag`).",
    },
    {
      title: "Mengubah Teks dengan `textContent`",
      language: "javascript",
      code: `const titleElement = document.getElementById("productTitle");
const priceElement = document.querySelector(".price");

if (titleElement) {
  titleElement.textContent = "Kopi Arabika Premium";
}

if (priceElement) {
  priceElement.textContent = "Rp35.000";
}`,
      explanation:
        "`textContent` adalah cara aman untuk mengganti isi teks elemen. Ini salah satu manipulasi DOM paling dasar dan paling sering dipakai.",
    },
    {
      title: "Mengubah HTML dengan `innerHTML` Secara Terbatas",
      language: "javascript",
      code: `const detailElement = document.getElementById("productDetail");

if (detailElement) {
  detailElement.innerHTML = "<strong>Promo:</strong> Gratis ongkir untuk 10 pembeli pertama.";
}`,
      explanation:
        "`innerHTML` bisa menyisipkan markup HTML, tetapi harus dipakai hati-hati. Untuk teks biasa, `textContent` lebih aman. Hari 7 cukup memahami kapan keduanya berbeda.",
    },
    {
      title: "Mengubah Class dengan `classList`",
      language: "javascript",
      code: `const card = document.querySelector(".product-card");

if (card) {
  card.classList.add("highlight");
  card.classList.remove("inactive");
  card.classList.toggle("selected");
}`,
      explanation:
        "`classList` sangat penting karena kebanyakan interaksi UI cukup dilakukan dengan menambah/menghapus class, lalu CSS yang mengatur tampilannya.",
    },
    {
      title: "Mengubah Atribut dengan `setAttribute`",
      language: "javascript",
      code: `const imageElement = document.querySelector("img");

if (imageElement) {
  imageElement.setAttribute("src", "/images/kopi-arabika.jpg");
  imageElement.setAttribute("alt", "Kemasan kopi arabika premium");
}`,
      explanation:
        "Gunakan `setAttribute` saat perlu mengubah atribut elemen seperti `src`, `alt`, `href`, atau `title` secara dinamis.",
    },
    {
      title: "Menangani Klik untuk Menampilkan Detail Produk",
      language: "javascript",
      code: `const button = document.getElementById("toggleDetail");
const detail = document.getElementById("productDetail");

button?.addEventListener("click", () => {
  if (!detail) return;

  detail.hidden = !detail.hidden;
  button.textContent = detail.hidden ? "Lihat Detail" : "Sembunyikan Detail";
});`,
      explanation:
        "Ini pola DOM yang sangat umum: pilih elemen, dengarkan event, lalu ubah state tampilan. Peserta harus nyaman dengan pola ini sebelum masuk fitur yang lebih kompleks.",
    },
    {
      title: "Membuat Elemen Baru dengan `createElement`",
      language: "javascript",
      code: `const list = document.getElementById("productList");

if (list) {
  const item = document.createElement("li");
  item.textContent = "Kopi Blend House";
  list.appendChild(item);
}`,
      explanation:
        "`createElement` dipakai saat elemen belum ada di HTML awal dan perlu dibuat dari JavaScript, misalnya menambah item produk, notifikasi, atau hasil pencarian.",
    },
    {
      title: "Menghapus Elemen dengan `remove`",
      language: "javascript",
      code: `const badge = document.querySelector(".promo-badge");

if (badge) {
  badge.remove();
}`,
      explanation:
        "Saat elemen tidak lagi diperlukan, `remove()` dapat dipakai untuk menghapusnya dari DOM. Ini lebih bersih daripada hanya menyembunyikan elemen jika memang benar-benar tidak dibutuhkan lagi.",
    },
    {
      title: "Membuat Dynamic Product Card dari Data",
      language: "javascript",
      code: `const products = [
  { name: "Kopi Robusta", price: 28000 },
  { name: "Kopi Arabika", price: 35000 },
];

const container = document.getElementById("catalog");

products.forEach((product) => {
  const card = document.createElement("article");
  card.className = "catalog-card";
  card.innerHTML = \`
    <h3>\${product.name}</h3>
    <p>Rp\${product.price.toLocaleString("id-ID")}</p>
  \`;
  container?.appendChild(card);
});`,
      explanation:
        "Contoh ini menghubungkan materi Hari 6 dan 7: data array diproses, lalu hasilnya diubah menjadi elemen DOM yang tampil di halaman.",
    },
    {
      title: "Debugging DOM: Cek Null Sebelum Dipakai",
      language: "javascript",
      code: `const submitButton = document.getElementById("submitOrder");

if (!submitButton) {
  console.error("Tombol submit tidak ditemukan. Cek id pada HTML.");
} else {
  submitButton.addEventListener("click", () => {
    console.log("Tombol ditemukan dan siap dipakai.");
  });
}`,
      explanation:
        "Error DOM paling umum adalah elemen tidak ditemukan (`null`). Biasakan cek dulu sebelum memanggil method atau properti agar debugging lebih cepat.",
    },
  ],
  8: [
    {
      title: "Event Listener Dasar untuk Klik Tombol",
      language: "javascript",
      code: `const saveButton = document.getElementById("saveButton");

saveButton?.addEventListener("click", () => {
  console.log("Tombol simpan ditekan.");
});`,
      explanation:
        "Hari 8 menguatkan pemahaman event. `addEventListener` adalah cara utama untuk merespons aksi user seperti klik, input, submit, atau perubahan nilai.",
    },
    {
      title: "Membaca `event` Object pada Submit Form",
      language: "javascript",
      code: `const form = document.getElementById("productForm");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("Form di-submit tanpa reload halaman.");
  console.log("Tipe event:", event.type);
});`,
      explanation:
        "`event` object berisi informasi tentang aksi user yang sedang terjadi. Pada submit form, object ini penting untuk mencegah reload dan memproses data secara manual.",
    },
    {
      title: "Validasi Form Sederhana",
      language: "javascript",
      code: `const nameInput = document.getElementById("nameInput");
const statusText = document.getElementById("statusText");

function validateName() {
  if (!nameInput || !statusText) return false;

  if (nameInput.value.trim() === "") {
    statusText.textContent = "Nama produk wajib diisi.";
    return false;
  }

  statusText.textContent = "Input valid.";
  return true;
}`,
      explanation:
        "Validasi sisi client membantu memberi umpan balik cepat ke user. Hari 8 menekankan validasi dasar yang jelas sebelum data diproses atau disimpan.",
    },
    {
      title: "Menangani Event `input` untuk Feedback Langsung",
      language: "javascript",
      code: `const stockInput = document.getElementById("stockInput");
const previewText = document.getElementById("previewText");

stockInput?.addEventListener("input", () => {
  const value = stockInput.value.trim();
  previewText.textContent = value === "" ? "Masukkan stok." : \`Stok saat ini: \${value}\`;
});`,
      explanation:
        "Event `input` cocok untuk feedback real-time. Ini berguna untuk preview teks, validasi langsung, atau pembaruan nilai saat user sedang mengetik.",
    },
    {
      title: "Event Delegation untuk Banyak Tombol",
      language: "javascript",
      code: `const list = document.getElementById("productList");

list?.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLButtonElement)) return;
  if (!target.matches("[data-action='remove']")) return;

  target.closest("li")?.remove();
});`,
      explanation:
        "Event delegation dipakai saat banyak elemen sejenis berada di dalam satu parent. Daripada memasang listener di setiap tombol, cukup pasang satu listener di parent lalu cek target-nya.",
    },
    {
      title: "Simpan Data ke LocalStorage",
      language: "javascript",
      code: `const products = [
  { name: "Kopi Robusta", stock: 12 },
  { name: "Kopi Arabika", stock: 7 },
];

localStorage.setItem("products", JSON.stringify(products));

const fromStorage = localStorage.getItem("products");
const parsedProducts = fromStorage ? JSON.parse(fromStorage) : [];

console.log(parsedProducts);`,
      explanation:
        "Data object/array harus diubah ke string dengan `JSON.stringify` sebelum disimpan. Saat diambil lagi, gunakan `JSON.parse` agar kembali menjadi object/array.",
    },
    {
      title: "Perbedaan `localStorage` dan `sessionStorage`",
      language: "javascript",
      code: `localStorage.setItem("theme", "light");
sessionStorage.setItem("currentTab", "produk");

console.log(localStorage.getItem("theme"));
console.log(sessionStorage.getItem("currentTab"));`,
      explanation:
        "`localStorage` bertahan walau browser ditutup dan dibuka lagi, sedangkan `sessionStorage` hanya bertahan selama tab/sesi browser masih aktif.",
    },
    {
      title: "Reset Data Storage",
      language: "javascript",
      code: `const resetButton = document.getElementById("resetButton");

resetButton?.addEventListener("click", () => {
  localStorage.removeItem("products");
  console.log("Data produk lokal dihapus.");
});`,
      explanation:
        "Jika data disimpan di browser, peserta juga harus paham cara menghapus atau meresetnya agar state lama tidak menimbulkan kebingungan saat testing.",
    },
    {
      title: "Mini Project: Product Manager Sederhana",
      language: "javascript",
      code: `const products = [];
const form = document.getElementById("productForm");
const list = document.getElementById("productList");

function renderProducts() {
  if (!list) return;

  list.innerHTML = "";
  products.forEach((product) => {
    const item = document.createElement("li");
    item.textContent = \`\${product.name} - stok: \${product.stock}\`;
    list.appendChild(item);
  });
}

form?.addEventListener("submit", (event) => {
  event.preventDefault();

  products.push({ name: "Produk Baru", stock: 1 });
  localStorage.setItem("products", JSON.stringify(products));
  renderProducts();
});`,
      explanation:
        "Contoh ini menggabungkan materi Hari 6, Hari 7, dan Hari 8: data array, event submit, manipulasi DOM, dan penyimpanan ke localStorage.",
    },
  ],
  9: [
    {
      title: "Inisialisasi Repository Git",
      language: "bash",
      code: `git init
git status`,
      explanation:
        "`git init` mengubah folder project biasa menjadi repository Git. Setelah itu, `git status` dipakai untuk melihat file mana yang belum dilacak atau berubah.",
    },
    {
      title: "Workflow Dasar: Add, Commit, Log",
      language: "bash",
      code: `git add .
git commit -m "feat: tambah landing page UMKM"
git log --oneline`,
      explanation:
        "`git add` menandai perubahan yang siap dicatat, `git commit` menyimpan snapshot perubahan, dan `git log --oneline` membantu melihat riwayat commit secara ringkas.",
    },
    {
      title: "Membuat File `.gitignore` Dasar",
      language: "bash",
      code: `node_modules
.env.local
.next
dist
*.log`,
      explanation:
        "`.gitignore` mencegah file yang tidak perlu atau sensitif ikut masuk ke repository. Untuk proyek web, file environment dan folder build hampir selalu harus diabaikan.",
    },
    {
      title: "Menghubungkan ke Repository GitHub",
      language: "bash",
      code: `git branch -M main
git remote add origin https://github.com/username/project.git
git push -u origin main`,
      explanation:
        "Setelah punya repository GitHub, hubungkan project lokal lewat `remote`, lalu dorong commit pertama dengan `git push`.",
    },
    {
      title: "Membuat Branch Fitur",
      language: "bash",
      code: `git checkout -b feature/tambah-katalog
git status`,
      explanation:
        "Branch dipakai agar perubahan fitur tidak langsung bercampur dengan branch utama. Ini penting untuk workflow yang lebih aman dan rapi, bahkan saat bekerja sendiri.",
    },
    {
      title: "Workflow Sinkronisasi Dasar",
      language: "bash",
      code: `git pull origin main
git push origin main`,
      explanation:
        "`pull` dipakai untuk mengambil perubahan terbaru dari remote, sedangkan `push` dipakai untuk mengirim commit lokal ke GitHub.",
    },
    {
      title: "Mengecek Perubahan Sebelum Commit",
      language: "bash",
      code: `git status
git diff`,
      explanation:
        "Biasakan memeriksa status dan isi perubahan sebelum commit. Ini membantu mencegah file salah ikut commit atau perubahan penting terlewat.",
    },
  ],
  10: [
    {
      title: "Memasang Bootstrap via CDN",
      language: "html",
      code: `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Landing UMKM</title>
    <link
      href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
      rel="stylesheet"
    />
  </head>
  <body>
    <h1 class="container py-4">Halo Bootstrap</h1>
  </body>
</html>`,
      explanation:
        "Untuk belajar cepat, Bootstrap bisa dipasang lewat CDN. Ini memudahkan peserta mencoba komponen dan grid tanpa setup build yang rumit.",
    },
    {
      title: "Bootstrap Grid Dasar",
      language: "html",
      code: `<div class="container">
  <div class="row g-3">
    <div class="col-md-6 col-lg-4">Card A</div>
    <div class="col-md-6 col-lg-4">Card B</div>
    <div class="col-md-6 col-lg-4">Card C</div>
  </div>
</div>`,
      explanation:
        "Grid Bootstrap memudahkan layout responsif dengan kombinasi `container`, `row`, dan `col-*`. Peserta perlu memahami bahwa class grid ini menggantikan banyak CSS layout manual.",
    },
    {
      title: "Komponen Bootstrap: Button dan Card",
      language: "html",
      code: `<div class="card shadow-sm" style="width: 20rem;">
  <img src="/produk.jpg" class="card-img-top" alt="Produk UMKM" />
  <div class="card-body">
    <h5 class="card-title">Kopi Robusta</h5>
    <p class="card-text">Produk lokal dengan roasting harian.</p>
    <a href="#kontak" class="btn btn-primary">Pesan Sekarang</a>
  </div>
</div>`,
      explanation:
        "Bootstrap menyediakan komponen siap pakai. Hari 10 menekankan cara memakai komponen secara tepat, bukan sekadar menempel class tanpa memahami struktur elemen.",
    },
    {
      title: "Tailwind Utility Dasar",
      language: "html",
      code: `<section class="mx-auto max-w-5xl rounded-2xl bg-white p-6 shadow-md">
  <h2 class="text-2xl font-bold text-slate-900">Kopi Arabika Premium</h2>
  <p class="mt-2 text-sm leading-6 text-slate-600">
    Produk kopi lokal dengan rasa lebih ringan dan aroma kompleks.
  </p>
  <button class="mt-4 rounded-lg bg-amber-500 px-4 py-2 font-semibold text-white">
    Lihat Detail
  </button>
</section>`,
      explanation:
        "Tailwind memakai utility class langsung di HTML. Peserta perlu memahami bahwa setiap class mewakili satu tugas kecil: spacing, warna, radius, shadow, ukuran teks, dan sebagainya.",
    },
    {
      title: "Responsive Utility pada Tailwind",
      language: "html",
      code: `<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
  <article class="rounded-xl border p-4">Produk 1</article>
  <article class="rounded-xl border p-4">Produk 2</article>
  <article class="rounded-xl border p-4">Produk 3</article>
</div>`,
      explanation:
        "Prefix seperti `md:` dan `lg:` dipakai untuk mengubah perilaku layout di breakpoint tertentu. Ini konsep penting agar peserta tidak hanya memakai Tailwind secara acak.",
    },
    {
      title: "Kapan Bootstrap Lebih Praktis, Kapan Tailwind Lebih Fleksibel",
      language: "html",
      code: `<!-- Bootstrap: cepat untuk komponen siap pakai -->
<button class="btn btn-success">Simpan</button>

<!-- Tailwind: cepat untuk visual kustom -->
<button class="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">
  Simpan
</button>`,
      explanation:
        "Bootstrap unggul saat butuh komponen siap pakai dengan struktur yang sudah jelas. Tailwind unggul saat butuh kontrol visual yang lebih detail langsung dari utility class.",
    },
  ],
  11: [
    {
      title: "Request API dengan `fetch` Dasar",
      language: "javascript",
      code: `async function getProducts() {
  try {
    const response = await fetch("https://dummyjson.com/products");
    if (!response.ok) throw new Error("Gagal mengambil data");
    const data = await response.json();
    return data.products;
  } catch (error) {
    console.error(error);
    return [];
  }
}`,
      explanation:
        "Ini pola dasar request data: kirim `fetch`, cek status response, lalu ubah body response menjadi JSON sebelum dipakai.",
    },
    {
      title: "Menampilkan Loading State",
      language: "javascript",
      code: `const statusText = document.getElementById("statusText");

async function loadProducts() {
  if (statusText) statusText.textContent = "Memuat data...";

  const products = await getProducts();

  if (statusText) {
    statusText.textContent = products.length > 0 ? "Data berhasil dimuat." : "Tidak ada data.";
  }
}`,
      explanation:
        "Saat mengambil data, user perlu tahu bahwa aplikasi sedang bekerja. Loading state adalah bagian penting dari UX, bukan detail tambahan.",
    },
    {
      title: "Render Data API ke DOM",
      language: "javascript",
      code: `const list = document.getElementById("productList");

async function renderProducts() {
  const products = await getProducts();

  if (!list) return;
  list.innerHTML = "";

  products.slice(0, 5).forEach((product) => {
    const item = document.createElement("li");
    item.textContent = \`\${product.title} - Rp\${product.price}\`;
    list.appendChild(item);
  });
}`,
      explanation:
        "Data dari API baru berguna jika benar-benar dirender ke UI. Hari 11 menekankan alur lengkap: fetch data, olah, lalu tampilkan ke halaman.",
    },
    {
      title: "Membaca JSON Response",
      language: "javascript",
      code: `async function getSingleProduct() {
  const response = await fetch("https://dummyjson.com/products/1");
  const data = await response.json();

  console.log(data.title);
  console.log(data.price);
}`,
      explanation:
        "`response.json()` mengubah body response menjadi object JavaScript. Ini mirip dengan `JSON.parse`, tetapi khusus untuk response HTTP.",
    },
    {
      title: "Menangani Error dengan `try...catch`",
      language: "javascript",
      code: `async function loadSafe() {
  try {
    const response = await fetch("https://dummyjson.com/invalid-endpoint");
    if (!response.ok) throw new Error("Endpoint tidak valid");

    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error("Terjadi error:", error);
  }
}`,
      explanation:
        "Saat request gagal, aplikasi harus tetap stabil. `try...catch` membantu menahan error agar tidak langsung memecahkan alur UI.",
    },
    {
      title: "Pola `async/await` untuk Kode yang Lebih Bersih",
      language: "javascript",
      code: `async function initPage() {
  const products = await getProducts();
  console.log("Jumlah produk:", products.length);
}

initPage();`,
      explanation:
        "`async/await` membuat kode asynchronous lebih mudah dibaca dibanding rantai `.then()`, terutama bagi peserta yang baru masuk ke topik data dari API.",
    },
  ],
  12: [
    {
      title: "Build dan Start Production",
      language: "bash",
      code: `npm install
npm run build
npm run start`,
      explanation:
        "Ini adalah alur dasar untuk menyiapkan aplikasi ke mode production. Peserta perlu memahami bahwa aplikasi production tidak dijalankan dengan cara yang sama seperti development.",
    },
    {
      title: "Environment Variable Production",
      language: "bash",
      code: `NEXT_PUBLIC_API_URL=https://api.contoh.com
NEXT_PUBLIC_SITE_URL=https://umkm-contoh.vercel.app
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=***
SUPABASE_SERVICE_ROLE_KEY=***`,
      explanation:
        "Hari 12 menekankan bahwa konfigurasi environment harus dipisah dari kode. Nilai sensitif atau URL deployment tidak boleh di-hardcode sembarangan di source code.",
    },
    {
      title: "Deploy Dasar ke Vercel",
      language: "bash",
      code: `npm install -g vercel
vercel
vercel --prod`,
      explanation:
        "Untuk peserta yang memakai Next.js, Vercel adalah jalur deployment paling praktis. Yang penting dipahami adalah alur deploy, bukan sekadar menghafal command.",
    },
    {
      title: "Deploy di Server dengan PM2",
      language: "bash",
      code: `npm install
npm run build
pm2 start npm --name umkm-app -- run start
pm2 save`,
      explanation:
        "Jika project dijalankan di VPS/server sendiri, proses production biasanya memakai process manager seperti PM2 agar aplikasi tetap hidup dan mudah direstart saat deploy berikutnya.",
    },
    {
      title: "Smoke Test Setelah Deploy",
      language: "bash",
      code: `curl -I https://umkm-contoh.vercel.app
# buka homepage
# cek navigasi utama
# uji form / CTA
# cek login / auth
# cek request API
# cek mobile dan desktop`,
      explanation:
        "Deployment tidak selesai saat link live muncul. Peserta harus membiasakan QA sederhana setelah go-live agar situs yang dipublikasikan benar-benar bisa dipakai.",
    },
    {
      title: "Checklist Sebelum Mengumumkan Link Live",
      language: "bash",
      code: `1. Build berhasil tanpa error
2. Env production sudah lengkap
3. URL live bisa diakses
4. Fitur utama sudah diuji
5. Tidak ada data sensitif yang bocor`,
      explanation:
        "Hari 12 bukan hanya tentang publish. Peserta juga harus belajar menahan diri sebelum membagikan link, lalu memastikan build, env, akses, dan keamanan dasar sudah benar.",
    },
  ],
  13: [
    {
      title: "Template Project Brief",
      language: "json",
      code: `{
  "brand_name": "UMKM Maju",
  "target_user": "Pelanggan lokal",
  "problem": "Pelanggan sulit melihat katalog dan menghubungi usaha dengan cepat",
  "main_goal": "Membuat website profil + katalog + CTA WhatsApp",
  "main_pages": ["Home", "Produk", "Kontak"],
  "cta": "Hubungi via WhatsApp"
}`,
      explanation:
        "Hari 13 dimulai dari project brief. Peserta harus bisa menjelaskan masalah, target user, tujuan utama, dan halaman inti sebelum menulis kode apa pun.",
    },
    {
      title: "Contoh Sitemap Final Project",
      language: "json",
      code: `{
  "pages": [
    { "name": "Home", "focus": "brand, hero, value proposition" },
    { "name": "Produk", "focus": "katalog dan detail layanan" },
    { "name": "Kontak", "focus": "CTA, alamat, WhatsApp, form" }
  ]
}`,
      explanation:
        "Sitemap membantu peserta menjaga scope. Dengan struktur halaman yang jelas, implementasi sprint berikutnya lebih terarah dan tidak melebar tanpa kontrol.",
    },
    {
      title: "Struktur Wireframe Sederhana",
      language: "html",
      code: `<main>
  <section class="hero">Brand + headline + CTA</section>
  <section class="about">Ringkasan usaha</section>
  <section class="products">Daftar produk unggulan</section>
  <section class="testimonials">Kepercayaan / bukti sosial</section>
  <section class="contact">CTA WhatsApp + form kontak</section>
</main>`,
      explanation:
        "Wireframe tidak perlu indah di tahap awal. Yang penting, peserta mampu menyusun urutan section yang logis sesuai tujuan bisnis dan alur baca user.",
    },
    {
      title: "Checklist Konten Sebelum Development",
      language: "json",
      code: `{
  "logo": true,
  "headline": true,
  "deskripsi_brand": true,
  "foto_produk": true,
  "daftar_harga": true,
  "kontak": true
}`,
      explanation:
        "Banyak project tersendat bukan karena coding, tetapi karena konten belum siap. Hari 13 menekankan bahwa aset dan isi konten harus dipetakan sejak awal.",
    },
  ],
  14: [
    {
      title: "Komponen Reusable untuk Section Produk",
      language: "tsx",
      code: `type Product = { id: number; name: string; price: number };

export function ProductList({ items }: { items: Product[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{item.name} - Rp{item.price}</li>
      ))}
    </ul>
  );
}`,
      explanation:
        "Hari 14 menekankan pemecahan UI menjadi komponen yang lebih kecil agar sprint development tetap cepat, rapi, dan mudah dirawat saat scope mulai membesar.",
    },
    {
      title: "Struktur Folder Final Project",
      language: "bash",
      code: `src/
  components/
    layout/
    sections/
    ui/
  data/
  app/
    page.tsx
    produk/
    kontak/`,
      explanation:
        "Struktur folder yang konsisten membantu peserta menjaga project tetap terbaca. Pada Hari 14, fokusnya adalah mulai membangun dengan pondasi yang bisa berkembang, bukan file yang menumpuk tanpa arah.",
    },
    {
      title: "Menyusun Sprint Task yang Realistis",
      language: "json",
      code: `{
  "hari_14": [
    "Selesaikan layout homepage",
    "Buat komponen section reusable",
    "Pasang navigasi utama",
    "Hubungkan konten inti"
  ]
}`,
      explanation:
        "Sprint development perlu target yang bisa selesai. Daftar tugas harian membuat peserta fokus pada deliverable yang jelas, bukan coding acak tanpa prioritas.",
    },
    {
      title: "Komposisi Layout Halaman Utama",
      language: "tsx",
      code: `export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <HeroSection />
      <AboutSection />
      <FeaturedProducts />
      <ContactCta />
      <SiteFooter />
    </>
  );
}`,
      explanation:
        "Hari 14 mendorong peserta menyusun halaman dari blok-blok yang jelas. Dengan komposisi seperti ini, struktur project lebih mudah diuji, dipoles, dan dikembangkan di sprint berikutnya.",
    },
  ],
  15: [
    {
      title: "Validasi Form Sebelum Final Demo",
      language: "javascript",
      code: `function validateForm(name, phone) {
  if (!name.trim()) return "Nama wajib diisi";
  if (!/^\\d{10,15}$/.test(phone)) return "Nomor telepon tidak valid";
  return null;
}`,
      explanation:
        "Hari 15 menekankan penyelesaian fitur dan pengurangan bug yang terlihat di demo. Validasi dasar seperti ini membantu menjaga UX tetap aman saat project mendekati tahap final review.",
    },
    {
      title: "Checklist QA Fitur Inti",
      language: "bash",
      code: `# cek navigasi utama
# cek form dan CTA
# cek data produk / konten
# cek responsive mobile
# cek error console
# cek build production`,
      explanation:
        "Sebelum presentasi, peserta harus membiasakan QA cepat yang terstruktur. Tujuannya menemukan bug yang paling mengganggu sebelum project didemokan ke mentor.",
    },
    {
      title: "Polishing UI Non-Fungsional",
      language: "css",
      code: `.section {
  padding-block: 72px;
}

.sectionTitle {
  font-size: clamp(2rem, 4vw, 3rem);
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.ctaButton {
  border-radius: 999px;
  transition: transform 0.2s ease, opacity 0.2s ease;
}`,
      explanation:
        "Hari 15 bukan hanya memperbaiki bug. Peserta juga perlu memoles spacing, hierarchy, dan interaksi kecil agar project terasa selesai, bukan sekadar berfungsi.",
    },
    {
      title: "Daftar Prioritas Perbaikan Akhir",
      language: "json",
      code: `{
  "must_fix": ["bug form", "navigasi rusak", "layout mobile pecah"],
  "should_fix": ["spacing tidak konsisten", "copywriting masih lemah"],
  "nice_to_have": ["animasi tambahan", "ornamen visual kecil"]
}`,
      explanation:
        "Hari 15 menuntut keputusan yang tegas. Tidak semua hal harus diperbaiki sekaligus; peserta perlu memisahkan bug kritis, polishing penting, dan tambahan yang hanya dikerjakan jika waktu cukup.",
    },
  ],
  16: [
    {
      title: "Rubrik Evaluasi Presentasi Final",
      language: "json",
      code: `{
  "fitur_fungsional": 40,
  "kualitas_ui_ux": 20,
  "struktur_kode": 20,
  "presentasi_dan_dokumentasi": 20
}`,
      explanation:
        "Hari 16 berfokus pada presentasi, demo, dan evaluasi akhir. Rubrik ini membantu peserta memahami bahwa yang dinilai bukan hanya tampilan, tetapi fungsi, struktur, dan cara menjelaskan project.",
    },
    {
      title: "Urutan Demo yang Aman",
      language: "json",
      code: `{
  "1": "perkenalkan masalah dan target user",
  "2": "tunjukkan homepage dan alur utama",
  "3": "demo fitur inti",
  "4": "jelaskan struktur project singkat",
  "5": "tutup dengan hasil dan next step"
}`,
      explanation:
        "Banyak demo gagal bukan karena project jelek, tetapi karena alurnya tidak terstruktur. Hari 16 mengajarkan peserta membawakan demo dari konteks ke solusi secara runtut.",
    },
    {
      title: "Checklist Sebelum Presentasi Dimulai",
      language: "bash",
      code: `# cek koneksi internet
# siapkan tab project yang akan didemo
# login jika project butuh auth
# siapkan fallback screenshot / video
# tutup tab yang tidak perlu
# cek link live dan build terakhir`,
      explanation:
        "Persiapan teknis kecil sangat menentukan kualitas presentasi. Dengan checklist ini, peserta mengurangi risiko panik karena hal-hal yang sebenarnya bisa dicegah sebelum sesi dimulai.",
    },
    {
      title: "Contoh Ringkasan Teknis Project",
      language: "json",
      code: `{
  "stack": ["Next.js", "Supabase"],
  "fitur_utama": ["homepage", "katalog", "kontak"],
  "tantangan": "menjaga layout tetap rapi di mobile",
  "solusi": "memecah section menjadi komponen reusable"
}`,
      explanation:
        "Pada Hari 16, peserta tidak cukup hanya menunjukkan hasil akhir. Mereka juga harus bisa menjelaskan keputusan teknis penting secara singkat dan masuk akal.",
    },
  ],
};

const DAY_COMMON_ERRORS: Record<number, string[]> = {
  1: ["Lupa menutup tag HTML", "Struktur heading tidak berurutan"],
  2: ["Input tidak punya label", "Form tidak punya tombol submit"],
  3: ["Selector terlalu umum sehingga style bentrok", "Padding/margin tidak terukur"],
  4: ["Layout bagus di desktop tapi pecah di mobile", "Tidak menguji beberapa breakpoint"],
  5: ["Perbandingan `=` vs `===`", "Kondisi if tidak mencakup semua skenario"],
  6: ["Loop tak berujung", "Mutasi array tanpa sadar"],
  7: ["Query selector salah id/class", "Listener dipasang sebelum elemen tersedia"],
  8: ["Lupa parse JSON dari localStorage", "Data localStorage tidak dibersihkan saat reset"],
  9: ["Commit message tidak jelas", "Lupa pull sebelum push"],
  10: ["Class utility bentrok", "Menggabungkan Bootstrap + Tailwind tanpa aturan"],
  11: ["Tidak cek status response", "Tidak menangani loading/error"],
  12: ["Env tidak terbaca di production", "Build lokal berbeda dengan production"],
  13: ["Scope project terlalu besar", "Tidak ada prioritas MVP"],
  14: ["Komponen terlalu besar", "Tidak ada struktur folder yang konsisten"],
  15: ["Validasi hanya di frontend", "Fitur selesai tapi tidak diuji edge case"],
  16: ["Demo tidak terstruktur", "Tidak menyiapkan fallback jika internet bermasalah"],
};

const DAY_CASE_STUDY: Record<number, MaterialCaseStudy> = {
  1: {
    title: "Landing Profil UMKM Kopi Kampung",
    context:
      "UMKM Kopi Kampung belum punya website. Mereka hanya butuh halaman perkenalan sederhana agar calon pembeli mudah mengenali brand, lokasi, dan produk utama.",
    tasks: [
      "Buat struktur HTML5 lengkap (`doctype`, `head`, `body`) tanpa error.",
      "Tampilkan nama brand, deskripsi singkat usaha, dan alamat.",
      "Tambahkan daftar 3 produk unggulan dalam bentuk list.",
      "Tambahkan 1 link CTA ke WhatsApp atau Instagram.",
      "Pastikan urutan heading rapi (`h1` lalu `h2`).",
    ],
    expected_outcome:
      "Halaman profil statis yang valid, mudah dipahami, dan siap dikembangkan di Hari 2.",
  },
  2: {
    title: "Halaman Pemesanan UMKM",
    context:
      "UMKM ingin satu halaman yang sekaligus menampilkan daftar produk, media promosi, dan form pemesanan agar pelanggan tidak berpindah platform.",
    tasks: [
      "Buat form pemesanan lengkap (nama, kontak, produk, catatan).",
      "Tambahkan tabel daftar produk dengan `thead` dan `tbody`.",
      "Tambahkan minimal satu elemen multimedia (`img`, `video`, atau `audio`) beserta alt/caption yang jelas.",
      "Gunakan semantic tags (`main`, `article`, `section`, `header`, `footer`).",
      "Pastikan semua input penting memiliki `label`.",
    ],
    expected_outcome:
      "Satu halaman HTML terstruktur yang siap masuk tahap styling pada Hari 3.",
  },
  3: {
    title: "Branding Visual Halaman UMKM",
    context:
      "UMKM sudah punya struktur HTML dari Hari 2, tetapi tampilannya masih polos. Tujuan Hari 3 adalah membuat tampilan profesional dan nyaman dibaca.",
    tasks: [
      "Tentukan 2-3 warna utama brand dan dokumentasikan di variabel CSS.",
      "Atur typography heading dan paragraph agar hierarki visual jelas.",
      "Buat minimal satu komponen card produk menggunakan box model yang rapi.",
      "Pastikan spacing antar section konsisten (margin/padding tidak acak).",
      "Terapkan style ke form dan tabel agar lebih enak dibaca.",
    ],
    expected_outcome:
      "Halaman UMKM tampil konsisten, rapi, dan siap lanjut ke materi layout di Hari 4.",
  },
  4: {
    title: "Landing Responsive Campaign",
    context: "UMKM akan promo bulanan dan butuh landing page responsif.",
    tasks: ["Buat layout hero + fitur + kontak", "Pastikan mobile-friendly", "Uji pada 3 ukuran layar"],
    expected_outcome: "Project assessment #1 siap review mentor.",
  },
  5: {
    title: "Kalkulator Diskon Produk",
    context: "Toko ingin menghitung harga akhir setelah diskon otomatis.",
    tasks: ["Terima input harga & diskon", "Hitung nilai akhir", "Tampilkan status valid/tidak valid"],
    expected_outcome: "Fungsi JS kondisional berjalan benar.",
  },
  6: {
    title: "Daftar Inventori Harian",
    context: "UMKM ingin mengelola array stok produk dengan cepat.",
    tasks: ["Gunakan loop untuk cetak daftar", "Gunakan function untuk tambah item", "Gunakan map/filter untuk transformasi"],
    expected_outcome: "Script inventori sederhana terstruktur.",
  },
  7: {
    title: "Interaksi Katalog Produk",
    context: "Katalog harus bisa menampilkan detail saat user klik produk.",
    tasks: ["Pilih elemen DOM target", "Pasang event click", "Ubah class aktif pada card"],
    expected_outcome: "UI interaktif berbasis DOM.",
  },
  8: {
    title: "Keranjang Belanja Lokal",
    context: "Keranjang harus tetap tersimpan meskipun halaman di-refresh.",
    tasks: ["Simpan item ke localStorage", "Load data saat halaman dibuka", "Sediakan tombol reset data"],
    expected_outcome: "Data keranjang persisten di browser.",
  },
  9: {
    title: "Kolaborasi Repo Tim",
    context: "Tim 2 orang akan mengerjakan fitur berbeda di branch masing-masing.",
    tasks: ["Buat branch feature", "Lakukan pull request", "Resolve conflict ringan jika ada"],
    expected_outcome: "Workflow kolaborasi GitHub berjalan.",
  },
  10: {
    title: "Refactor UI dengan Framework",
    context: "UI lama manual CSS ingin dipercepat menggunakan framework.",
    tasks: ["Migrasi 1 halaman ke Bootstrap/Tailwind", "Pertahankan konsistensi spacing", "Bandingkan ukuran kode sebelum/sesudah"],
    expected_outcome: "UI lebih cepat dikerjakan dan tetap rapi.",
  },
  11: {
    title: "Integrasi Data Produk API",
    context: "Data produk ingin diambil dari API publik agar tidak hardcoded.",
    tasks: ["Fetch data produk", "Render list produk", "Tangani loading/error state"],
    expected_outcome: "Halaman dinamis dengan data API.",
  },
  12: {
    title: "Go Live Portfolio",
    context: "Peserta harus menayangkan project ke domain publik.",
    tasks: ["Setup project build", "Set environment variable", "Deploy dan verifikasi link live"],
    expected_outcome: "Project assessment #3 online dan dapat diakses.",
  },
  13: {
    title: "Rencana Website UMKM Final",
    context: "Peserta memilih UMKM target untuk final project.",
    tasks: ["Susun problem statement", "Buat wireframe halaman utama", "Definisikan fitur MVP"],
    expected_outcome: "Dokumen planning siap sprint.",
  },
  14: {
    title: "Sprint 1 Delivery",
    context: "Target sprint pertama adalah struktur halaman lengkap.",
    tasks: ["Bangun layout semua section", "Gunakan komponen reusable", "Deploy preview sprint"],
    expected_outcome: "Build sprint 1 siap review.",
  },
  15: {
    title: "Sprint 2 Polishing",
    context: "Project perlu fitur interaktif dan quality polishing.",
    tasks: ["Tambahkan validasi form", "Buat interaksi filter/search", "Fix bug dari review sprint 1"],
    expected_outcome: "Project final siap presentasi.",
  },
  16: {
    title: "Final Demo Day",
    context: "Peserta mempresentasikan hasil akhir ke mentor dan stakeholder.",
    tasks: ["Demo flow end-to-end", "Jelaskan keputusan teknis", "Tunjukkan rencana pengembangan lanjutan"],
    expected_outcome: "Presentasi final jelas, terukur, dan terstruktur.",
  },
};

const DAY_MINI_QUIZ: Record<number, MaterialQuizItem[]> = {
  1: [
    {
      question: "Apa perbedaan frontend dan backend pada aplikasi web?",
      answer_guide:
        "Frontend adalah bagian antarmuka yang berjalan di browser, backend adalah proses server untuk logika, autentikasi, dan data.",
    },
    {
      question: "Kenapa `<!doctype html>` wajib ditulis di paling atas dokumen?",
      answer_guide:
        "Karena `doctype` memberi tahu browser agar merender halaman dalam mode standar HTML5, bukan mode kompatibilitas lama.",
    },
    {
      question: "Apa fungsi tag `<head>` dan `<body>`?",
      answer_guide:
        "`head` untuk metadata halaman (title, meta), sedangkan `body` berisi konten yang terlihat oleh pengguna.",
    },
    {
      question: "Sebutkan minimal 3 tag dasar yang dipakai pada halaman profil sederhana.",
      answer_guide:
        "Contoh tag dasar: heading (`h1/h2`), paragraph (`p`), list (`ul/li`), dan link (`a`).",
    },
    {
      question: "Kapan menggunakan `ul` dan kapan menggunakan `ol`? Apa fungsi `li`?",
      answer_guide:
        "`ul` untuk daftar tanpa urutan, `ol` untuk daftar berurutan, dan `li` adalah item daftar pada keduanya.",
    },
  ],
  2: [
    {
      question: "Apa fungsi elemen `label` pada form dan kenapa harus dihubungkan ke `id` input?",
      answer_guide:
        "Label membantu aksesibilitas dan usability. Saat `for` label terhubung ke `id` input, klik label akan memfokuskan input.",
    },
    {
      question: "Kapan memakai tabel (`table`) dan kapan tidak disarankan?",
      answer_guide:
        "Tabel dipakai untuk data tabular (baris-kolom) seperti daftar harga. Tidak disarankan untuk layout halaman.",
    },
    {
      question: "Apa perbedaan `section` dan `div`?",
      answer_guide:
        "`section` punya makna semantik sebagai bagian topik konten, sedangkan `div` hanya container generik tanpa makna khusus.",
    },
    {
      question: "Mengapa atribut `alt` pada `img` penting?",
      answer_guide:
        "`alt` membantu aksesibilitas (screen reader) dan jadi fallback ketika gambar gagal dimuat.",
    },
  ],
  3: [
    {
      question: "Apa itu box model dalam CSS dan apa saja komponennya?",
      answer_guide:
        "Box model adalah model dimensi elemen yang terdiri dari content, padding, border, dan margin.",
    },
    {
      question: "Kenapa sebaiknya memakai class dibanding inline style?",
      answer_guide:
        "Class lebih reusable, konsisten, dan mudah dirawat karena style terpusat di stylesheet.",
    },
    {
      question: "Apa manfaat menggunakan variabel CSS (`:root`) untuk warna?",
      answer_guide:
        "Variabel CSS membuat warna lebih konsisten dan mudah diubah global tanpa edit banyak baris.",
    },
    {
      question: "Bagaimana cara membedakan prioritas visual antara judul dan paragraf?",
      answer_guide:
        "Gunakan perbedaan ukuran font, weight, line-height, dan warna agar hierarki konten jelas.",
    },
    {
      question: "Apa perbedaan inline, internal, dan external CSS? Mana yang paling direkomendasikan untuk proyek?",
      answer_guide:
        "Inline ditulis di atribut `style`, internal di tag `<style>` dalam HTML, external di file `.css` terpisah via `<link>`. Untuk proyek, external CSS paling direkomendasikan.",
    },
  ],
  4: [
    {
      question: "Apa manfaat pendekatan mobile-first?",
      answer_guide:
        "Mendesain dari layar kecil dulu membuat konten prioritas lebih jelas, performa lebih ringan, lalu ditingkatkan ke layar besar.",
    },
    {
      question: "Apa perbedaan `justify-content` dan `align-items` pada Flexbox?",
      answer_guide:
        "`justify-content` mengatur distribusi item di sumbu utama, sedangkan `align-items` mengatur perataan item di sumbu silang.",
    },
    {
      question: "Kapan sebaiknya menggunakan `flex-wrap: wrap`?",
      answer_guide:
        "Saat item bisa lebih dari satu baris, misalnya grid kartu produk, agar layout tidak pecah pada layar lebih kecil.",
    },
    {
      question: "Kenapa layout harus diuji minimal di mobile, tablet, dan desktop?",
      answer_guide:
        "Karena user memakai ukuran layar berbeda; pengujian multi-breakpoint memastikan UI tetap terbaca dan usable.",
    },
    {
      question: "Untuk kasus apa `position: absolute` umum digunakan?",
      answer_guide:
        "Untuk elemen overlay seperti badge diskon, ikon notifikasi, atau caption yang menempel pada parent ber-`position: relative`.",
    },
  ],
  5: [
    {
      question: "Kapan menggunakan `let` dan kapan menggunakan `const`?",
      answer_guide:
        "`let` dipakai saat nilai akan berubah, sedangkan `const` dipakai saat nilai tidak perlu diubah ulang setelah dibuat.",
    },
    {
      question: "Apa perbedaan `==` dan `===` dalam JavaScript?",
      answer_guide:
        "`==` bisa melakukan konversi tipe otomatis, sedangkan `===` membandingkan nilai dan tipe sekaligus. Untuk kode yang aman, `===` lebih disarankan.",
    },
    {
      question: "Kenapa peserta perlu memahami `if...else` sebelum masuk ke DOM yang lebih kompleks?",
      answer_guide:
        "Karena hampir semua interaksi web butuh pengambilan keputusan: apakah input valid, apakah promo aktif, apakah tombol harus mengubah status tertentu.",
    },
    {
      question: "Apa fungsi `event.preventDefault()` pada form?",
      answer_guide:
        "Untuk mencegah perilaku default browser, misalnya submit form yang langsung me-reload halaman, sehingga kita bisa memproses validasi atau menampilkan pesan dulu.",
    },
    {
      question: "Kenapa debugging dengan `console.log()` penting saat belajar JavaScript dasar?",
      answer_guide:
        "Karena peserta bisa melihat nilai variabel, alur eksekusi, dan mencari titik kesalahan tanpa menebak-nebak hasil program.",
    },
  ],
  6: [
    {
      question: "Kapan lebih tepat memakai `for` biasa dibanding `for...of`?",
      answer_guide:
        "`for` biasa lebih tepat saat butuh kontrol indeks, misalnya untuk nomor urut, melompat item tertentu, atau membatasi iterasi secara manual.",
    },
    {
      question: "Apa fungsi `return` di dalam function?",
      answer_guide:
        "`return` mengembalikan hasil dari function agar nilainya bisa disimpan, dihitung lagi, atau dipakai di bagian lain program.",
    },
    {
      question: "Apa perbedaan `forEach` dan `map`?",
      answer_guide:
        "`forEach` dipakai untuk menjalankan aksi pada tiap item tanpa menghasilkan array baru, sedangkan `map` dipakai saat ingin membuat array baru hasil transformasi.",
    },
    {
      question: "Kapan menggunakan `filter` dan kapan menggunakan `find`?",
      answer_guide:
        "`filter` digunakan saat butuh banyak item yang cocok, sedangkan `find` digunakan saat hanya butuh item pertama yang cocok.",
    },
    {
      question: "Kenapa function penting sebelum masuk ke DOM dan project yang lebih besar?",
      answer_guide:
        "Karena function membuat logika bisa dipecah, dipakai ulang, dan lebih mudah dibaca. Tanpa function, kode cepat menjadi panjang dan sulit dirawat.",
    },
  ],
  7: [
    {
      question: "Apa perbedaan `getElementById` dan `querySelector`?",
      answer_guide:
        "`getElementById` khusus mencari elemen berdasarkan id, sedangkan `querySelector` lebih fleksibel karena bisa memakai selector CSS seperti id, class, atau tag.",
    },
    {
      question: "Kapan sebaiknya memakai `textContent` dan kapan `innerHTML`?",
      answer_guide:
        "`textContent` dipakai untuk teks biasa dan lebih aman, sedangkan `innerHTML` dipakai saat memang perlu menyisipkan markup HTML.",
    },
    {
      question: "Kenapa `classList` sangat sering dipakai dalam manipulasi DOM?",
      answer_guide:
        "Karena banyak perubahan UI cukup dilakukan dengan menambah, menghapus, atau toggle class, lalu CSS yang mengatur hasil visualnya.",
    },
    {
      question: "Apa fungsi `createElement()` dalam JavaScript DOM?",
      answer_guide:
        "`createElement()` dipakai untuk membuat elemen baru dari JavaScript ketika elemen tersebut belum ada di HTML awal.",
    },
    {
      question: "Kenapa perlu mengecek apakah elemen DOM bernilai `null` sebelum dipakai?",
      answer_guide:
        "Karena jika selector tidak menemukan elemen, hasilnya `null`, dan memanggil method pada `null` akan menyebabkan error runtime.",
    },
  ],
  8: [
    {
      question: "Kenapa `event.preventDefault()` penting saat menangani submit form di Hari 8?",
      answer_guide:
        "Karena kita sering ingin memvalidasi, menyimpan data, atau memanipulasi DOM dulu tanpa membuat halaman langsung reload oleh perilaku default browser.",
    },
    {
      question: "Apa manfaat event delegation dibanding memasang listener di setiap tombol satu per satu?",
      answer_guide:
        "Event delegation lebih efisien karena cukup memasang satu listener di parent, lalu mengecek target event. Ini sangat membantu saat item di dalam list bertambah secara dinamis.",
    },
    {
      question: "Kenapa object harus di-stringify sebelum disimpan ke localStorage?",
      answer_guide:
        "Karena localStorage hanya menyimpan data dalam bentuk string. `JSON.stringify` mengubah object/array menjadi string agar bisa disimpan.",
    },
    {
      question: "Apa perbedaan `localStorage` dan `sessionStorage`?",
      answer_guide:
        "`localStorage` bertahan lebih lama walau browser ditutup, sedangkan `sessionStorage` hanya bertahan selama sesi/tab browser masih aktif.",
    },
    {
      question: "Kenapa data di storage perlu bisa di-reset atau dibersihkan?",
      answer_guide:
        "Agar data lama tidak mengganggu testing, tidak membuat state membingungkan, dan user punya kontrol untuk memulai ulang dari kondisi bersih.",
    },
  ],
  9: [
    {
      question: "Kenapa `git status` harus sering dicek saat belajar Git?",
      answer_guide:
        "Karena `git status` menunjukkan file mana yang berubah, belum dilacak, atau sudah siap di-commit, sehingga peserta tahu keadaan repository sebelum melanjutkan.",
    },
    {
      question: "Apa perbedaan `git add` dan `git commit`?",
      answer_guide:
        "`git add` menandai perubahan yang ingin dimasukkan ke snapshot berikutnya, sedangkan `git commit` benar-benar menyimpan snapshot tersebut ke riwayat Git.",
    },
    {
      question: "Kenapa file seperti `.env.local` sebaiknya dimasukkan ke `.gitignore`?",
      answer_guide:
        "Karena file environment sering berisi data sensitif atau konfigurasi lokal yang tidak seharusnya dibagikan ke repository publik.",
    },
    {
      question: "Apa manfaat branch pada Git?",
      answer_guide:
        "Branch memisahkan pekerjaan fitur dari branch utama sehingga perubahan lebih aman, mudah diuji, dan tidak langsung mengganggu versi utama project.",
    },
    {
      question: "Seperti apa commit message yang baik?",
      answer_guide:
        "Commit message yang baik singkat, jelas, dan menjelaskan perubahan utama, misalnya `feat: tambah form pemesanan` atau `fix: perbaiki validasi input`.",
    },
  ],
  10: [
    {
      question: "Kapan Bootstrap lebih cocok dipakai oleh peserta pemula?",
      answer_guide:
        "Saat peserta ingin cepat membuat layout dan komponen siap pakai seperti navbar, button, card, atau grid tanpa banyak setup CSS manual.",
    },
    {
      question: "Apa yang dimaksud utility-first pada Tailwind?",
      answer_guide:
        "Utility-first berarti style dibangun dari class kecil yang spesifik, misalnya untuk spacing, warna, ukuran teks, dan layout, langsung di elemen HTML.",
    },
    {
      question: "Apa fungsi prefix seperti `md:` atau `lg:` pada Tailwind?",
      answer_guide:
        "Prefix breakpoint seperti `md:` dan `lg:` dipakai untuk menerapkan style tertentu hanya pada ukuran layar tertentu.",
    },
    {
      question: "Kenapa peserta tetap harus paham CSS dasar meskipun memakai framework?",
      answer_guide:
        "Karena framework hanya mempercepat kerja. Tanpa memahami layout, spacing, hierarchy, dan responsive dasar, peserta akan sulit mengontrol hasil dan sulit debugging.",
    },
    {
      question: "Apa risiko memakai Bootstrap dan Tailwind sekaligus tanpa aturan yang jelas?",
      answer_guide:
        "Style bisa bertabrakan, markup menjadi lebih berat, dan proses debugging menjadi lebih sulit karena terlalu banyak lapisan class dan aturan visual.",
    },
  ],
  11: [
    {
      question: "Kenapa `response.ok` perlu dicek setelah `fetch`?",
      answer_guide:
        "Karena request bisa berhasil terkirim tetapi server tetap mengembalikan status gagal seperti 404 atau 500. `response.ok` membantu membedakan kondisi itu.",
    },
    {
      question: "Apa fungsi `response.json()` pada hasil `fetch`?",
      answer_guide:
        "`response.json()` mengubah body response menjadi object JavaScript agar datanya bisa diproses dan ditampilkan di UI.",
    },
    {
      question: "Kenapa loading state penting saat mengambil data dari API?",
      answer_guide:
        "Karena user perlu tahu bahwa aplikasi sedang memproses permintaan. Tanpa loading state, halaman bisa terlihat rusak atau membingungkan saat data belum muncul.",
    },
    {
      question: "Apa bedanya loading state, empty state, dan error state?",
      answer_guide:
        "Loading state muncul saat menunggu data, empty state saat request berhasil tetapi data kosong, dan error state saat request gagal atau terjadi masalah saat memproses data.",
    },
    {
      question: "Kenapa `try...catch` penting saat bekerja dengan API?",
      answer_guide:
        "Karena request jaringan bisa gagal. `try...catch` membantu aplikasi tetap stabil dan memberi pesan error yang bisa dipahami user atau developer.",
    },
  ],
  12: [
    {
      question: "Kenapa aplikasi production harus dibuild dulu sebelum dijalankan?",
      answer_guide:
        "Karena mode production memakai hasil build yang sudah dioptimalkan. Ini berbeda dari mode development yang fokus pada kecepatan iterasi.",
    },
    {
      question: "Kenapa environment variable tidak boleh di-hardcode di kode publik?",
      answer_guide:
        "Karena konfigurasi bisa berbeda antar environment dan beberapa nilai bisa sensitif. Memisahkan env membuat aplikasi lebih aman dan lebih mudah dipindahkan.",
    },
    {
      question: "Apa yang minimal harus dicek setelah deploy?",
      answer_guide:
        "Halaman utama, navigasi, form penting, integrasi API, auth jika ada, dan tampilan dasar di perangkat berbeda.",
    },
    {
      question: "Kenapa link live belum cukup menjadi tanda deploy berhasil?",
      answer_guide:
        "Karena situs bisa saja online tetapi fitur penting masih rusak. Verifikasi pasca-deploy memastikan aplikasi benar-benar usable.",
    },
    {
      question: "Apa risiko jika env production berbeda dari env local tetapi tidak diperiksa?",
      answer_guide:
        "Fitur bisa berjalan di lokal tetapi gagal di production, misalnya karena URL API salah, key tidak tersedia, atau konfigurasi auth tidak sesuai.",
    },
    {
      question: "Apa perbedaan `npm run dev` dan `npm run start` dalam alur deploy?",
      answer_guide:
        "`npm run dev` dipakai saat pengembangan dan biasanya memberi hot reload, sedangkan `npm run start` menjalankan hasil build production yang siap dipakai user nyata.",
    },
    {
      question: "Kenapa process manager seperti PM2 berguna saat deploy di server sendiri?",
      answer_guide:
        "Karena PM2 menjaga aplikasi tetap berjalan, memudahkan restart, dan membantu monitoring dasar ketika aplikasi dijalankan di VPS atau server production.",
    },
  ],
  13: [
    {
      question: "Apa itu MVP pada final project?",
      answer_guide:
        "MVP adalah versi minimum project yang sudah menyelesaikan kebutuhan utama user tanpa memaksa semua ide tambahan masuk sekaligus.",
    },
    {
      question: "Kenapa wireframe dibuat sebelum coding?",
      answer_guide:
        "Karena wireframe membantu menyamakan alur, struktur section, dan prioritas konten sebelum waktu habis di tahap implementasi visual.",
    },
    {
      question: "Kenapa scope project harus dibatasi sejak Hari 13?",
      answer_guide:
        "Agar project tetap realistis dikerjakan sesuai waktu bootcamp. Scope yang terlalu besar membuat fitur inti justru tidak selesai.",
    },
    {
      question: "Apa fungsi project brief dalam final project?",
      answer_guide:
        "Project brief menjadi acuan tentang target user, masalah utama, tujuan website, dan kebutuhan halaman sehingga keputusan design dan development tidak berjalan acak.",
    },
    {
      question: "Kenapa persiapan konten penting sebelum sprint development dimulai?",
      answer_guide:
        "Karena tanpa konten seperti headline, deskripsi, foto, dan CTA, peserta sering tertahan di tengah development dan sulit menguji layout secara realistis.",
    },
  ],
  14: [
    {
      question: "Kenapa komponen reusable penting di sprint development?",
      answer_guide:
        "Karena komponen reusable mempercepat pengerjaan, menjaga konsistensi UI, dan mengurangi duplikasi kode saat halaman mulai bertambah.",
    },
    {
      question: "Kenapa struktur folder perlu ditata sejak awal sprint?",
      answer_guide:
        "Karena saat file bertambah, struktur yang rapi membuat project tetap mudah dibaca, diubah, dan dibagi berdasarkan tanggung jawab komponen atau halaman.",
    },
    {
      question: "Apa tujuan utama Hari 14 dalam final project?",
      answer_guide:
        "Tujuannya adalah mulai mengeksekusi final project secara terstruktur: membangun layout inti, memecah komponen, dan menyelesaikan fondasi halaman utama dengan progres yang terukur.",
    },
    {
      question: "Kenapa sprint task harus dibatasi per hari?",
      answer_guide:
        "Agar pekerjaan tetap realistis, mudah dilacak, dan tidak habis pada hal kecil sementara deliverable inti belum selesai.",
    },
    {
      question: "Apa output wajib sprint review di akhir Hari 14?",
      answer_guide:
        "Minimal ada build yang bisa didemokan, catatan bagian yang sudah selesai, issue yang muncul, dan prioritas perbaikan untuk sprint berikutnya.",
    },
  ],
  15: [
    {
      question: "Mengapa QA perlu dilakukan sebelum presentasi?",
      answer_guide:
        "Karena QA membantu menangkap bug yang paling terlihat saat demo, sehingga presentasi lebih stabil dan project tampak lebih matang.",
    },
    {
      question: "Apa contoh polishing non-fungsional?",
      answer_guide:
        "Perbaikan spacing, hierarchy teks, konsistensi warna, transisi kecil, dan copywriting yang lebih jelas adalah contoh polishing non-fungsional.",
    },
    {
      question: "Kenapa bug kritis harus diprioritaskan daripada ornamen visual tambahan?",
      answer_guide:
        "Karena saat waktu terbatas, fitur yang rusak akan lebih merusak nilai project daripada detail visual tambahan yang belum esensial.",
    },
    {
      question: "Apa tujuan utama Hari 15 dalam fase final project?",
      answer_guide:
        "Tujuannya adalah menyelesaikan fitur inti, melakukan QA, memperbaiki bug penting, dan memoles project agar siap dipresentasikan.",
    },
    {
      question: "Kenapa console browser dan hasil build tetap perlu dicek di tahap akhir?",
      answer_guide:
        "Karena bug kecil atau warning build yang diabaikan bisa berubah jadi masalah besar saat demo atau saat project dijalankan di production.",
    },
  ],
  16: [
    {
      question: "Apa indikator presentasi teknis yang baik?",
      answer_guide:
        "Alur jelas, demo stabil, penjelasan ringkas tetapi tepat, dan peserta bisa menjawab alasan keputusan teknis utama pada project.",
    },
    {
      question: "Kenapa feedback akhir penting?",
      answer_guide:
        "Karena feedback menjadi baseline evaluasi untuk iterasi berikutnya dan membantu peserta melihat mana bagian yang sudah kuat dan mana yang masih perlu ditingkatkan.",
    },
    {
      question: "Kenapa urutan demo harus dipersiapkan sebelum presentasi?",
      answer_guide:
        "Agar presentasi tidak meloncat-loncat, waktu tidak habis untuk kebingungan, dan penonton bisa mengikuti alur dari masalah ke solusi dengan lebih jelas.",
    },
    {
      question: "Apa yang sebaiknya dilakukan jika ada risiko teknis saat demo live?",
      answer_guide:
        "Siapkan fallback seperti screenshot, video singkat, atau jalur demo yang lebih aman agar presentasi tetap berjalan meski ada gangguan internet atau bug tak terduga.",
    },
    {
      question: "Kenapa peserta perlu bisa menjelaskan struktur project, bukan hanya menunjukkan UI?",
      answer_guide:
        "Karena bootcamp menilai bukan hanya hasil visual, tetapi juga pemahaman teknis, cara berpikir, dan kualitas keputusan saat membangun project.",
    },
  ],
};

const DAY_CHAPTERS: Partial<Record<number, MaterialChapter[]>> = {
  1: [
    {
      title: "1) Gambaran Besar Web Development",
      paragraphs: [
        "Web development adalah proses membangun aplikasi/website yang berjalan di web browser. Pada level paling dasar, website dibentuk oleh tiga lapisan: struktur (HTML), tampilan (CSS), dan interaksi/logika (JavaScript).",
        "Di Hari 1, targetnya bukan langsung membuat website kompleks, tetapi memahami alur kerja web secara benar supaya pondasi untuk hari-hari berikutnya kuat.",
      ],
    },
    {
      title: "2) Cara Kerja Website Secara Sederhana",
      paragraphs: [
        "Ketika pengguna mengetik URL, browser mengirim request ke server. Server mengirim response berupa file HTML (dan aset lain), lalu browser merender konten ke layar.",
        "Pemahaman alur request-response ini penting karena nanti saat belajar API, kita akan mengelola data secara dinamis melalui mekanisme yang sama.",
      ],
    },
    {
      title: "3) Frontend, Backend, dan Full Stack",
      paragraphs: [
        "Frontend fokus pada antarmuka pengguna: layout, warna, teks, tombol, dan pengalaman interaksi. Tools utamanya dimulai dari HTML, CSS, JavaScript.",
        "Backend fokus pada server-side: pengolahan data, autentikasi, validasi, dan integrasi database. Full Stack menggabungkan keduanya.",
        "Dalam program ini, kamu mulai dari frontend fundamentals dulu agar saat masuk topik modern tools dan final project, kamu tidak kebingungan konsep inti.",
      ],
    },
    {
      title: "4) Struktur Dokumen HTML yang Benar",
      paragraphs: [
        "Dokumen HTML yang sehat dimulai dengan `<!doctype html>`, lalu `<html>`, `<head>`, dan `<body>`. Jangan lompat ke styling sebelum struktur konten rapi.",
        "Biasakan menulis HTML yang terbaca manusia: indentasi konsisten, penamaan section jelas, dan urutan heading berjenjang.",
      ],
    },
    {
      title: "4.1) Bedah Tag Wajib Hari 1",
      paragraphs: [
        "`<!doctype html>` wajib ditaruh paling atas file. Fungsinya memberi tahu browser bahwa dokumen memakai standar HTML5 agar rendering konsisten.",
        "`<meta charset=\"UTF-8\">` memastikan karakter teks (termasuk huruf Indonesia) tampil benar. Tanpa charset yang tepat, teks bisa rusak.",
        "`<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">` penting agar tampilan mobile tidak terlalu kecil/besar secara default.",
        "`<title>` menentukan judul tab browser dan memengaruhi SEO dasar. Gunakan judul yang jelas, misalnya nama UMKM + halaman.",
        "`<body>` adalah area konten yang dilihat pengguna. Semua elemen yang tampil di halaman diletakkan di dalam body.",
        "Tag heading `h1-h6` dipakai untuk hierarki informasi: `h1` judul utama halaman, `h2` subjudul utama, lanjut `h3` ke detail di bawahnya. Jangan loncat heading tanpa alasan.",
        "`<p>` digunakan untuk paragraf teks biasa. Hindari menaruh satu kalimat panjang tanpa paragraf karena sulit dibaca.",
        "`<strong>` menandai teks penting (semantik + biasanya tebal). Gunakan untuk informasi kritikal seperti peringatan atau poin utama.",
        "`<b>` membuat teks tebal secara visual, tetapi tidak menambah makna semantik. Cocok untuk styling ringan ketika makna khusus tidak diperlukan.",
        "`<em>` memberi penekanan makna (semantik + biasanya miring). Cocok untuk kata yang ingin diberi tekanan saat dibaca.",
        "`<i>` memiringkan teks secara visual saja, misalnya istilah asing atau nama latin.",
        "`<u>` memberi garis bawah. Pakai seperlunya karena di web, underline sering diasosiasikan dengan link.",
        "`<mark>` menyorot teks seperti stabilo, cocok untuk menandai informasi penting atau hasil pencarian.",
        "`<del>` menunjukkan teks yang dihapus/tidak berlaku, berguna untuk harga lama atau informasi yang direvisi.",
        "`<ul>` digunakan untuk daftar tanpa urutan (bullet). Cocok untuk fitur atau daftar item yang tidak perlu nomor.",
        "`<ol>` digunakan untuk daftar berurutan (nomor). Cocok untuk langkah kerja, instruksi, atau ranking.",
        "`<li>` adalah elemen item daftar yang wajib ditulis di dalam `ul` atau `ol`.",
      ],
    },
    {
      title: "5) Setup Tools Kerja Hari 1",
      paragraphs: [
        "Gunakan VS Code sebagai editor, browser modern (Chrome/Edge/Firefox), dan biasakan membuka DevTools sejak awal, terutama panel Elements dan Console.",
        "Tujuan utama setup tools adalah mempercepat debugging dan membentuk workflow kerja developer yang benar dari minggu pertama.",
      ],
    },
    {
      title: "6) Kriteria Lulus Hari 1",
      paragraphs: [
        "Kamu dianggap selesai Hari 1 jika sudah bisa membuat satu halaman profil statis dengan struktur HTML valid dan konten dasar lengkap.",
        "Jangan mengejar visual dulu. Fokus pada kerapian struktur dan pemahaman konsep karena ini akan menentukan kualitas seluruh proyekmu ke depan.",
      ],
    },
  ],
  2: [
    {
      title: "1) Tujuan Hari 2: Struktur Konten yang Lebih Realistis",
      paragraphs: [
        "Jika Hari 1 fokus fondasi HTML, Hari 2 fokus pada dokumen yang lebih dekat ke kebutuhan nyata UMKM: ada form interaksi, tabel informasi, media, dan struktur semantik.",
        "Target utamanya adalah membuat halaman yang bukan hanya 'ada', tetapi juga mudah dipakai user dan siap ditingkatkan di Hari 3 (CSS).",
      ],
    },
    {
      title: "2) Pendalaman Form: Bukan Sekadar Input",
      paragraphs: [
        "Form adalah jembatan antara user dan sistem. Di materi ini, peserta belajar menulis input yang jelas, validasi dasar, dan struktur field yang rapi.",
        "Gunakan kombinasi `label`, `input`, `select`, `textarea`, dan `button`. Hindari form tanpa label karena sulit digunakan terutama pada perangkat bantu aksesibilitas.",
        "Atribut seperti `required`, `type=\"email\"`, `type=\"tel\"`, dan `placeholder` digunakan seperlunya untuk membantu user mengisi data dengan benar.",
      ],
    },
    {
      title: "3) Tabel untuk Data Tabular",
      paragraphs: [
        "Tabel dipakai ketika data memang berbentuk baris-kolom, misalnya daftar produk dan harga. Jangan gunakan tabel untuk layout halaman.",
        "Struktur minimal yang baik adalah `table`, `caption`, `thead`, `tbody`, `tr`, `th`, dan `td`.",
        "Dengan struktur ini, data lebih mudah dibaca user, mentor, dan mudah dikembangkan saat nanti diintegrasikan dengan data dinamis.",
      ],
    },
    {
      title: "4) Multimedia: Membuat Konten Lebih Hidup",
      paragraphs: [
        "Elemen `img`, `audio`, dan `video` dipakai untuk memperkaya halaman. Konten visual/audio membuat halaman UMKM lebih meyakinkan.",
        "Pastikan gambar punya `alt` yang relevan. Untuk media lain, gunakan kontrol (`controls`) agar user bisa mengatur pemutaran.",
      ],
    },
    {
      title: "5) Semantic HTML: Menulis Dokumen yang Bermakna",
      paragraphs: [
        "Gunakan tag semantik seperti `main`, `article`, `section`, `header`, `footer`, `figure`, `figcaption` untuk menunjukkan peran tiap bagian konten.",
        "Dokumen semantik membantu SEO dasar, aksesibilitas, dan mempermudah maintainability saat proyek makin besar.",
      ],
    },
    {
      title: "6) Kriteria Lulus Hari 2",
      paragraphs: [
        "Peserta dianggap selesai jika berhasil membuat halaman yang memuat form, tabel, multimedia, dan struktur semantik dalam satu dokumen yang rapi.",
        "Fokus evaluasi bukan visual dulu, tetapi ketepatan struktur HTML dan keterbacaan konten.",
      ],
    },
  ],
  5: [
    {
      title: "1) Tujuan Hari 5: Masuk ke Logika, Bukan Lagi Hanya Tampilan",
      paragraphs: [
        "Jika Hari 1-4 berfokus pada struktur dan tampilan, Hari 5 adalah titik masuk ke logika interaktif. Mulai hari ini, website tidak hanya ditampilkan, tetapi juga bisa merespons kondisi dan aksi user.",
        "Target utamanya adalah memahami cara berpikir JavaScript: menyimpan nilai, memeriksa kondisi, lalu menghasilkan output yang berbeda sesuai keadaan.",
      ],
    },
    {
      title: "2) Peran JavaScript di Website",
      paragraphs: [
        "HTML membentuk struktur, CSS mengatur tampilan, dan JavaScript mengatur perilaku. Saat tombol diklik, form dicek, atau teks diubah otomatis, di situlah JavaScript bekerja.",
        "Peserta perlu memahami bahwa JavaScript bukan sekadar 'efek', tetapi bahasa untuk menulis logika: menghitung, memvalidasi, membandingkan, dan merespons event.",
      ],
    },
    {
      title: "3) Cara Memasang JavaScript ke HTML",
      paragraphs: [
        "Ada dua cara umum: memakai tag `<script>` langsung di HTML (inline/internal script) atau memanggil file `.js` terpisah (external script). Untuk proyek bootcamp, external script lebih direkomendasikan karena lebih rapi dan mudah dikelola.",
        "Letakkan `<script src=\"...\"></script>` menjelang penutup `</body>` agar elemen HTML sudah dimuat lebih dulu. Jika script diletakkan terlalu awal tanpa strategi yang benar, elemen yang ingin dipakai bisa belum tersedia.",
      ],
    },
    {
      title: "3.1) Inline Script vs External Script",
      paragraphs: [
        "Inline script cocok hanya untuk eksperimen singkat atau contoh sangat kecil. Namun saat file mulai memiliki lebih dari beberapa baris logika, pemisahan ke file `.js` akan membuat struktur proyek jauh lebih sehat.",
        "Pola kerja yang ingin dibangun sejak Hari 5 adalah: HTML tetap fokus pada struktur, CSS fokus pada tampilan, dan JavaScript fokus pada logika.",
      ],
    },
    {
      title: "4) Variabel: Tempat Menyimpan Nilai",
      paragraphs: [
        "Variabel adalah tempat menyimpan data agar bisa dipakai ulang. Contohnya: nama produk, harga, jumlah beli, status promo, atau hasil perhitungan.",
        "Gunakan `let` jika nilainya akan berubah, misalnya `let promoAktif = false;`. Gunakan `const` jika nilainya seharusnya tetap, misalnya `const pajak = 0.11;`.",
        "`var` masih ada di JavaScript, tetapi untuk kode modern dan pembelajaran yang lebih aman, prioritaskan `let` dan `const`.",
      ],
    },
    {
      title: "4.1) Penamaan Variabel yang Benar",
      paragraphs: [
        "Nama variabel harus menjelaskan isi atau tujuannya. `totalBelanja`, `namaProduk`, dan `statusPromo` jauh lebih baik daripada nama seperti `x`, `a1`, atau `data` yang terlalu umum.",
        "Gunakan gaya `camelCase` sebagai standar penamaan: kata pertama huruf kecil, kata berikutnya diawali huruf besar, misalnya `jumlahPesanan` atau `isFormValid`.",
      ],
    },
    {
      title: "5) Tipe Data Dasar yang Wajib Dipahami",
      paragraphs: [
        "Lima tipe data dasar yang paling sering dipakai di tahap ini: `string`, `number`, `boolean`, `null`, dan `undefined`.",
        "`string` menyimpan teks, `number` menyimpan angka, `boolean` menyimpan `true/false`, `null` menandakan nilai kosong yang sengaja diatur, dan `undefined` berarti nilai belum terisi.",
        "Banyak bug pemula terjadi karena tidak sadar sebuah nilai ternyata masih berbentuk string. Misalnya input form biasanya dibaca sebagai teks, bukan angka.",
      ],
    },
    {
      title: "6) Operator: Cara Mengolah dan Membandingkan Nilai",
      paragraphs: [
        "Operator aritmatika seperti `+`, `-`, `*`, `/`, dan `%` dipakai untuk menghitung. Operator perbandingan seperti `>`, `<`, `>=`, `<=`, `===`, dan `!==` dipakai untuk menghasilkan nilai `true/false`.",
        "Di Hari 5, peserta harus paham bahwa logika kondisional bergantung pada hasil perbandingan. Misalnya: `if (totalBelanja >= 100000)` berarti program mengambil keputusan berdasarkan hasil evaluasi kondisi.",
      ],
    },
    {
      title: "6.1) Kenapa `===` Lebih Aman daripada `==`",
      paragraphs: [
        "`==` dapat melakukan konversi tipe otomatis. Ini bisa membuat hasil terlihat 'benar', tetapi menipu. Contohnya `5 == \"5\"` menghasilkan `true`, padahal tipenya berbeda.",
        "Gunakan `===` agar perbandingan benar-benar ketat: nilai dan tipe harus sama. Ini kebiasaan penting untuk menjaga logika program tetap dapat diprediksi.",
      ],
    },
    {
      title: "7) Logika Kondisional: `if`, `else if`, dan `else`",
      paragraphs: [
        "Kondisional adalah fondasi pengambilan keputusan dalam JavaScript. Dengan `if`, program bisa memilih tindakan berdasarkan kondisi tertentu.",
        "Gunakan `if` untuk satu syarat utama, `if...else` untuk dua kemungkinan, dan `else if` jika ada beberapa tingkat kondisi. Contoh nyata: status diskon, kategori nilai, atau pesan validasi input.",
        "Urutkan kondisi dari yang paling spesifik atau paling tinggi lebih dulu agar alurnya lebih aman dan mudah dibaca.",
      ],
    },
    {
      title: "7.1) Kapan Menggunakan `switch`",
      paragraphs: [
        "`switch` cocok saat kamu membandingkan satu nilai terhadap banyak pilihan tetap, misalnya metode pengiriman, kategori produk, atau status order.",
        "Jika kondisinya berupa rentang angka atau perbandingan kompleks, `if...else` biasanya lebih cocok. `switch` lebih baik untuk pilihan diskrit yang jelas.",
      ],
    },
    {
      title: "8) Event Dasar: Script Merespons Aksi User",
      paragraphs: [
        "Begitu user mengklik tombol atau mengirim form, JavaScript bisa menangkap aksi itu lewat event listener. Ini membuat halaman menjadi interaktif.",
        "Di Hari 5, peserta cukup memahami pola dasar: ambil elemen, pasang event listener, cek kondisi, lalu ubah output sederhana seperti teks, status, atau pesan.",
        "Pendalaman manipulasi DOM akan dibahas lebih detail di Hari 7, tetapi fondasi berpikir event perlu dibangun sekarang agar transisinya mulus.",
      ],
    },
    {
      title: "9) Validasi Dasar Input",
      paragraphs: [
        "Validasi adalah proses memastikan data dari user masuk dengan benar sebelum diproses. Bahkan pada contoh sederhana, validasi membantu mencegah input kosong atau format yang salah.",
        "Gunakan kombinasi pengecekan seperti `trim()`, perbandingan string kosong, dan `event.preventDefault()` saat memproses form agar halaman tidak langsung reload sebelum validasi selesai.",
      ],
    },
    {
      title: "10) Debugging Dasar dengan Console",
      paragraphs: [
        "Saat belajar JavaScript, console adalah alat utama untuk melihat isi variabel dan alur program. Jangan menebak; biasakan cek nilai secara langsung.",
        "`console.log()` dipakai untuk melihat data, `console.warn()` untuk peringatan, dan `console.info()` untuk informasi tambahan. DevTools browser harus menjadi teman kerja utama sejak Hari 5.",
      ],
    },
    {
      title: "10.1) Kesalahan Umum Pemula di Hari 5",
      paragraphs: [
        "Lupa menghubungkan file `.js` ke HTML sehingga script terlihat 'tidak jalan'.",
        "Mencampur string dan number tanpa sadar, lalu hasil perhitungan menjadi aneh.",
        "Menggunakan `=` di dalam kondisi padahal yang dibutuhkan adalah `===` atau operator perbandingan lain.",
        "Menulis logika, tetapi tidak mengecek output lewat console sehingga sulit tahu di mana letak masalahnya.",
      ],
    },
    {
      title: "11) Checklist Evaluasi Diri Hari 5",
      paragraphs: [
        "Pastikan file JavaScript benar-benar dipanggil dari HTML dan tidak ada path yang salah.",
        "Pastikan variabel memiliki nama yang jelas dan tidak membingungkan.",
        "Pastikan kondisi `if...else` benar-benar mengubah output yang bisa dilihat user atau console.",
        "Pastikan setiap input sederhana yang dipakai sudah punya validasi dasar.",
        "Pastikan peserta bisa menjelaskan kenapa suatu kondisi menghasilkan output tertentu.",
      ],
    },
    {
      title: "12) Kriteria Lulus Hari 5",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu menulis JavaScript dasar yang terhubung ke HTML, menggunakan variabel dengan benar, memproses kondisi, dan menampilkan output yang sesuai.",
        "Penilaian utama di Hari 5 bukan kompleksitas fitur, tetapi ketepatan logika, keterbacaan kode, dan pemahaman alur keputusan dalam program.",
      ],
    },
  ],
  6: [
    {
      title: "1) Tujuan Hari 6: Menulis Logika yang Lebih Modular",
      paragraphs: [
        "Jika Hari 5 memperkenalkan logika dasar dengan variabel dan kondisi, Hari 6 berfokus pada bagaimana menulis logika yang lebih terstruktur, berulang, dan bisa dipakai ulang.",
        "Target utamanya adalah membuat peserta nyaman mengelola banyak data dengan loop, memecah logika ke function, dan memproses list menggunakan array method.",
      ],
    },
    {
      title: "2) Kenapa Hari 6 Penting sebelum DOM dan Project Interaktif",
      paragraphs: [
        "Begitu masuk ke DOM, kita akan sering berurusan dengan banyak elemen, data produk, dan daftar item. Tanpa pemahaman loop, function, dan array, kode akan cepat berantakan.",
        "Hari 6 adalah fondasi berpikir data: bagaimana membaca banyak item, menyaring item tertentu, mengubah format data, dan menulis logika yang tidak diulang-ulang.",
      ],
    },
    {
      title: "3) Loop: Menjalankan Proses Berulang",
      paragraphs: [
        "Loop digunakan saat program perlu menjalankan aksi yang sama berkali-kali. Contohnya: mencetak daftar produk, menghitung total item, atau memeriksa stok satu per satu.",
        "Tanpa loop, kamu akan menulis baris kode yang sama berulang-ulang. Itu tidak efisien dan sulit dirawat.",
      ],
    },
    {
      title: "4) Function: Membungkus Logika agar Bisa Dipakai Ulang",
      paragraphs: [
        "Function adalah blok kode yang diberi nama untuk menjalankan tugas tertentu. Contohnya: menghitung subtotal, memeriksa diskon, atau mengubah daftar produk menjadi teks tampil.",
        "Dengan function, logika bisa dipanggil berkali-kali tanpa menulis ulang, sehingga kode lebih modular dan mudah diuji.",
      ],
    },
    {
      title: "5) Array dan Array Method",
      paragraphs: [
        "Array adalah struktur data untuk menyimpan banyak nilai dalam satu wadah. Pada Hari 6, peserta naik dari array sederhana ke array berisi object agar lebih realistis.",
        "Method penting yang wajib dipahami adalah `forEach`, `map`, `filter`, dan `find`. Keempatnya dipakai untuk mengolah data dengan cara yang lebih ringkas daripada loop manual di banyak kasus.",
      ],
    },
    {
      title: "6) Kriteria Lulus Hari 6",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu mengolah array menggunakan loop dan array method, memecah logika ke function, serta menghasilkan output yang benar dan terbaca.",
        "Penilaian utama Hari 6 adalah struktur berpikir data: apakah kode modular, apakah method yang dipilih tepat, dan apakah peserta memahami hasil yang dikembalikan tiap proses.",
      ],
    },
  ],
  7: [
    {
      title: "1) Tujuan Hari 7: HTML Menjadi Benar-Benar Interaktif",
      paragraphs: [
        "Hari 7 adalah titik ketika halaman web mulai terasa hidup. Jika Hari 6 fokus pada logika data, Hari 7 fokus pada bagaimana logika itu dipakai untuk mengubah elemen yang tampil di browser.",
        "Target utamanya adalah memahami DOM sebagai jembatan antara JavaScript dan tampilan halaman: memilih elemen, mengubah isi, mengatur class, dan membuat elemen baru secara dinamis.",
      ],
    },
    {
      title: "2) Apa Itu DOM",
      paragraphs: [
        "DOM (Document Object Model) adalah representasi struktur HTML di browser dalam bentuk object yang bisa dibaca dan diubah oleh JavaScript.",
        "Setiap elemen HTML dapat diakses sebagai node/elemen yang punya properti dan method. Karena itu, JavaScript bisa mengubah isi, atribut, class, dan struktur halaman setelah halaman dimuat.",
      ],
    },
    {
      title: "3) Memilih Elemen: Langkah Pertama Semua Interaksi",
      paragraphs: [
        "Sebelum mengubah apa pun, JavaScript harus tahu elemen mana yang akan dipakai. Selector adalah fondasi semua manipulasi DOM.",
        "Metode paling umum di tahap ini adalah `getElementById`, `querySelector`, dan `querySelectorAll`.",
      ],
    },
    {
      title: "4) Mengubah Isi, Class, dan Atribut",
      paragraphs: [
        "Manipulasi paling dasar adalah mengubah isi teks dengan `textContent`, mengubah HTML terbatas dengan `innerHTML`, mengubah class lewat `classList`, dan mengubah atribut dengan `setAttribute`.",
        "Untuk banyak kasus UI, menambah atau menghapus class jauh lebih rapi daripada menulis style langsung dari JavaScript.",
      ],
    },
    {
      title: "5) Membuat dan Menghapus Elemen",
      paragraphs: [
        "JavaScript juga bisa membuat elemen baru dengan `createElement()`, menambahkannya ke halaman, lalu menghapusnya lagi saat tidak dibutuhkan.",
        "Ini sangat penting untuk daftar produk dinamis, notifikasi, hasil pencarian, dan UI yang dibentuk dari data.",
      ],
    },
    {
      title: "6) Kriteria Lulus Hari 7",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu memilih elemen DOM dengan benar, memanipulasi isi dan class elemen, serta membangun interaksi sederhana yang terasa nyata di halaman.",
        "Penilaian utama Hari 7 adalah ketepatan selector, kejelasan pola interaksi, dan kemampuan menghubungkan data dengan elemen yang ditampilkan.",
      ],
    },
  ],
  8: [
    {
      title: "1) Tujuan Hari 8: Menutup Fase Interactivity dengan State yang Persisten",
      paragraphs: [
        "Hari 8 adalah penutup fase interactivity. Jika Hari 7 mengajarkan cara membuat elemen bereaksi terhadap aksi user, Hari 8 mengajarkan cara mengelola event dengan lebih rapi dan menyimpan state agar data tidak hilang saat halaman di-refresh.",
        "Target utamanya adalah memahami event handling yang lebih matang, validasi form dasar, serta cara menyimpan data sederhana di browser menggunakan Web Storage.",
      ],
    },
    {
      title: "2) Event Handling yang Lebih Matang",
      paragraphs: [
        "Event di web tidak hanya `click`. Di tahap ini peserta juga perlu memahami `submit`, `input`, `change`, dan bagaimana event object membantu membaca konteks aksi user.",
        "Dengan penguasaan ini, halaman bisa memberikan respons yang lebih realistis: validasi input, menambah item, menghapus item, dan menyimpan perubahan secara lokal.",
      ],
    },
    {
      title: "3) Form Validation dan Event Delegation",
      paragraphs: [
        "Hari 8 menekankan validasi form dasar: cek input kosong, gunakan `trim()`, tampilkan pesan error, dan hentikan submit dengan `preventDefault()` jika syarat belum terpenuhi.",
        "Peserta juga perlu mengenal event delegation agar interaksi pada daftar item yang dinamis tetap efisien tanpa memasang listener ke setiap elemen satu per satu.",
      ],
    },
    {
      title: "4) Web Storage dan JSON",
      paragraphs: [
        "Web Storage memungkinkan state sederhana disimpan langsung di browser melalui `localStorage` dan `sessionStorage`.",
        "Karena storage browser hanya menerima string, object dan array harus diubah dengan `JSON.stringify()` saat menyimpan dan dikembalikan dengan `JSON.parse()` saat dibaca lagi.",
      ],
    },
    {
      title: "5) Memulihkan dan Mereset State",
      paragraphs: [
        "Aplikasi yang baik tidak hanya menyimpan data, tetapi juga memuat kembali data saat halaman dibuka ulang dan menyediakan cara untuk menghapus atau mereset data.",
        "Ini penting agar state aplikasi tetap konsisten dan hasil testing lama tidak mengganggu perilaku fitur baru.",
      ],
    },
    {
      title: "6) Kriteria Lulus Hari 8",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu membuat interaksi berbasis event yang stabil, memvalidasi input dasar, serta menyimpan dan memulihkan state menggunakan storage browser.",
        "Penilaian utama Hari 8 adalah kejelasan alur interaksi, ketepatan penggunaan storage, dan kemampuan menjaga state aplikasi tetap konsisten.",
      ],
    },
  ],
  9: [
    {
      title: "1) Tujuan Hari 9: Masuk ke Workflow Developer yang Tertib",
      paragraphs: [
        "Hari 9 menandai transisi dari coding dasar menuju kebiasaan kerja developer yang lebih profesional. Fokusnya bukan lagi hanya membuat fitur, tetapi menjaga perubahan kode tetap tercatat, rapi, dan bisa dilacak.",
        "Target utama Hari 9 adalah peserta memahami dasar version control dengan Git dan mampu mengunggah project ke GitHub dengan workflow yang benar.",
      ],
    },
    {
      title: "2) Apa Itu Git dan Kenapa Penting",
      paragraphs: [
        "Git adalah sistem version control yang mencatat perubahan file dari waktu ke waktu. Dengan Git, kita bisa melihat riwayat perubahan, kembali ke versi sebelumnya, dan bekerja lebih aman.",
        "Tanpa version control, perubahan pada project mudah hilang, sulit dibedakan, dan rawan menimpa pekerjaan lama tanpa jejak.",
      ],
    },
    {
      title: "2.1) Git vs GitHub",
      paragraphs: [
        "Git adalah tool version control yang berjalan di lokal. GitHub adalah platform online untuk menyimpan repository Git, membagikan kode, dan berkolaborasi.",
        "Peserta harus paham perbedaannya: Git dipakai untuk mencatat perubahan, GitHub dipakai untuk menyimpan dan mendistribusikan repository tersebut.",
      ],
    },
    {
      title: "3) Memulai Repository dengan `git init`",
      paragraphs: [
        "Perintah `git init` mengubah folder project biasa menjadi repository Git. Setelah inisialisasi, folder tersebut punya riwayat version control sendiri.",
        "Langkah berikutnya biasanya adalah mengecek status repository agar peserta tahu file mana yang belum dilacak oleh Git.",
      ],
    },
    {
      title: "3.1) Pentingnya `git status`",
      paragraphs: [
        "`git status` adalah perintah yang harus sering digunakan, terutama oleh pemula. Perintah ini menunjukkan kondisi repository saat ini: file baru, file berubah, dan file yang siap di-commit.",
        "Jika peserta bingung 'kenapa push belum masuk' atau 'kenapa file tidak ikut commit', hampir selalu jawabannya bisa dilacak lewat `git status`.",
      ],
    },
    {
      title: "4) Siklus Dasar Git: Add, Commit, Log",
      paragraphs: [
        "Workflow dasar Git terdiri dari tiga kebiasaan: pilih perubahan (`git add`), simpan snapshot (`git commit`), lalu cek riwayat (`git log`).",
        "`git add` tidak menyimpan perubahan ke riwayat; perintah ini hanya menandai perubahan yang siap dimasukkan ke commit berikutnya.",
        "`git commit` adalah titik ketika perubahan benar-benar dicatat sebagai snapshot yang bisa dilacak kembali.",
      ],
    },
    {
      title: "4.1) Menulis Commit Message yang Baik",
      paragraphs: [
        "Commit message harus menjelaskan perubahan utama secara singkat dan jelas. Peserta perlu membiasakan diri menulis commit yang informatif, bukan sekadar `update` atau `fix` tanpa konteks.",
        "Format sederhana yang disarankan: `feat: tambah katalog produk`, `fix: perbaiki validasi form`, atau `style: rapikan layout hero`.",
      ],
    },
    {
      title: "5) `.gitignore`: Menjaga Repository Tetap Bersih",
      paragraphs: [
        "Tidak semua file perlu masuk ke repository. File build, dependency, log, dan file environment lokal biasanya justru harus diabaikan.",
        "`.gitignore` adalah file yang memberi tahu Git file/folder mana yang tidak perlu dilacak. Ini penting untuk menjaga repository tetap bersih, ringan, dan aman.",
      ],
    },
    {
      title: "5.1) File yang Umum Diabaikan pada Project Web",
      paragraphs: [
        "Folder seperti `node_modules`, `.next`, `dist`, dan file log umumnya tidak perlu di-commit.",
        "File seperti `.env.local` juga harus diabaikan karena sering berisi konfigurasi sensitif atau setting lokal yang tidak cocok dibagikan ke publik.",
      ],
    },
    {
      title: "6) Menghubungkan Project Lokal ke GitHub",
      paragraphs: [
        "Setelah repository lokal siap, project bisa dihubungkan ke GitHub melalui `git remote add origin ...`.",
        "Setelah itu, branch utama biasanya disamakan ke `main`, lalu commit lokal dikirim ke GitHub dengan `git push`.",
      ],
    },
    {
      title: "6.1) `push` dan `pull`",
      paragraphs: [
        "`git push` mengirim commit lokal ke repository remote. `git pull` mengambil perubahan terbaru dari remote ke lokal.",
        "Kedua perintah ini penting agar project lokal dan project di GitHub tetap sinkron, terutama saat project mulai dikerjakan dari lebih dari satu tempat.",
      ],
    },
    {
      title: "7) Branching Dasar untuk Workflow yang Lebih Aman",
      paragraphs: [
        "Branch memungkinkan peserta membuat jalur kerja terpisah untuk fitur tertentu tanpa langsung mengubah branch utama.",
        "Meskipun di tahap awal peserta bisa saja bekerja sendiri, membiasakan branching sejak dini akan membuat mereka lebih siap saat nanti masuk workflow kolaboratif atau final project.",
      ],
    },
    {
      title: "8) Kebiasaan Aman Sebelum Push",
      paragraphs: [
        "Sebelum push, biasakan cek `git status`, lihat isi perubahan dengan `git diff`, lalu pastikan commit message sudah jelas.",
        "Tujuannya adalah menghindari file yang salah ikut commit, perubahan yang belum lengkap, atau commit yang sulit dipahami saat dilihat kembali.",
      ],
    },
    {
      title: "9) Kesalahan Umum di Hari 9",
      paragraphs: [
        "Lupa membuat commit sebelum push sehingga peserta merasa perubahan 'tidak naik' ke GitHub.",
        "Memasukkan file yang seharusnya diabaikan karena `.gitignore` belum dibuat dengan benar.",
        "Commit message terlalu umum sehingga riwayat sulit dibaca.",
        "Bingung antara Git dan GitHub lalu menganggap keduanya adalah hal yang sama.",
      ],
    },
    {
      title: "10) Checklist Evaluasi Diri Hari 9",
      paragraphs: [
        "Pastikan kamu bisa menjelaskan perbedaan Git dan GitHub.",
        "Pastikan kamu bisa menjalankan workflow dasar: `git init`, `git status`, `git add`, `git commit`, `git log`.",
        "Pastikan kamu tahu file mana yang harus masuk `.gitignore` pada project web.",
        "Pastikan kamu bisa menghubungkan project lokal ke GitHub dan melakukan `push` dengan benar.",
      ],
    },
    {
      title: "11) Kriteria Lulus Hari 9",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu menginisialisasi repository Git, membuat commit yang rapi, menyiapkan `.gitignore`, dan mengunggah project ke GitHub dengan alur dasar yang benar.",
        "Penilaian utama Hari 9 adalah ketertiban workflow, keterbacaan riwayat commit, dan pemahaman dasar version control, bukan jumlah command yang dihafal.",
      ],
    },
  ],
  10: [
    {
      title: "1) Tujuan Hari 10: Mempercepat Produksi UI dengan Framework",
      paragraphs: [
        "Hari 10 memperkenalkan CSS framework sebagai alat percepatan. Setelah peserta memahami CSS dasar dan layout manual, mereka sekarang belajar bagaimana membangun UI lebih cepat tanpa menulis semuanya dari nol.",
        "Target utama Hari 10 adalah memahami kapan framework membantu, bagaimana cara memakainya secara sadar, dan bagaimana tetap menjaga kualitas layout serta konsistensi visual.",
      ],
    },
    {
      title: "2) Kenapa Framework Muncul setelah CSS Dasar",
      paragraphs: [
        "Framework tidak menggantikan pemahaman CSS. Justru framework baru berguna jika peserta sudah paham konsep dasar seperti spacing, hierarchy, box model, layout, dan responsive design.",
        "Jika framework dipakai terlalu awal tanpa fondasi, peserta cenderung hanya menghafal class dan sulit memperbaiki UI saat ada masalah.",
      ],
    },
    {
      title: "3) Bootstrap: Framework Berbasis Komponen",
      paragraphs: [
        "Bootstrap menyediakan sistem grid, utility class, dan banyak komponen siap pakai seperti navbar, button, card, modal, dan form.",
        "Keunggulan utamanya adalah kecepatan implementasi untuk UI yang umum. Peserta bisa membuat tampilan yang cukup rapi dengan struktur class yang relatif konsisten.",
      ],
    },
    {
      title: "3.1) Grid System Bootstrap",
      paragraphs: [
        "Grid Bootstrap memakai kombinasi `container`, `row`, dan `col-*`. Ini membantu peserta membangun layout responsif dengan aturan yang sudah terstruktur.",
        "Peserta tetap harus memahami bahwa class grid tersebut pada dasarnya mengatur layout kolom, bukan sekadar dekorasi HTML.",
      ],
    },
    {
      title: "3.2) Komponen Bootstrap",
      paragraphs: [
        "Bootstrap menyediakan komponen siap pakai yang bisa langsung dirakit, misalnya card produk, tombol CTA, dan form yang lebih cepat terlihat rapi.",
        "Yang penting bukan sekadar menempel class, tetapi memahami struktur HTML komponen tersebut agar bisa dimodifikasi jika dibutuhkan.",
      ],
    },
    {
      title: "4) Tailwind CSS: Framework Berbasis Utility",
      paragraphs: [
        "Tailwind mengambil pendekatan berbeda: ia tidak memberi banyak komponen jadi, tetapi memberi utility class kecil untuk menyusun style langsung pada elemen.",
        "Keunggulan utamanya adalah fleksibilitas. Peserta bisa mengontrol detail spacing, warna, radius, typography, dan responsive behavior langsung dari markup.",
      ],
    },
    {
      title: "4.1) Cara Berpikir Utility-First",
      paragraphs: [
        "Pada Tailwind, satu elemen biasanya memiliki banyak class yang masing-masing punya satu fungsi kecil: misalnya `p-4`, `rounded-xl`, `bg-white`, `shadow-md`.",
        "Peserta perlu memahami bahwa utility-first bukan berarti class ditempel sembarangan. Tetap harus ada logika visual: hierarchy, spacing, kontras, dan konsistensi.",
      ],
    },
    {
      title: "4.2) Responsive Utility di Tailwind",
      paragraphs: [
        "Tailwind memudahkan responsive design dengan prefix breakpoint seperti `sm:`, `md:`, `lg:`. Ini membuat perubahan layout di berbagai ukuran layar bisa ditulis langsung di class.",
        "Meskipun praktis, peserta tetap harus memahami tujuan tiap perubahan breakpoint agar UI tidak terasa acak atau sulit dipelihara.",
      ],
    },
    {
      title: "5) Bootstrap vs Tailwind: Beda Pendekatan, Beda Kegunaan",
      paragraphs: [
        "Bootstrap lebih cepat untuk membangun UI umum dengan komponen standar. Tailwind lebih fleksibel untuk membangun UI yang lebih custom dan lebih dekat ke identitas visual tertentu.",
        "Hari 10 bukan tentang memilih satu sebagai 'yang terbaik', tetapi memahami trade-off dan kapan masing-masing lebih masuk akal dipakai.",
      ],
    },
    {
      title: "6) Kapan Framework Membantu, Kapan Tidak",
      paragraphs: [
        "Framework sangat membantu saat butuh percepatan, konsistensi awal, dan struktur UI yang umum. Namun framework bukan solusi otomatis untuk desain yang buruk atau struktur HTML yang berantakan.",
        "Jika peserta belum paham dasar layout, memakai framework justru bisa membuat debugging lebih sulit karena masalah dasarnya tidak dipahami.",
      ],
    },
    {
      title: "7) Risiko Memakai Dua Framework Sekaligus",
      paragraphs: [
        "Menggabungkan Bootstrap dan Tailwind sekaligus tanpa aturan yang jelas bisa membuat project lebih berat, class menumpuk, dan style bentrok.",
        "Pada tahap belajar, lebih baik fokus memahami satu pendekatan dulu agar keputusan teknis lebih jelas dan UI lebih konsisten.",
      ],
    },
    {
      title: "8) Prinsip Kualitas UI tetap Berlaku",
      paragraphs: [
        "Walaupun memakai framework, prinsip desain tetap sama: hierarchy visual harus jelas, jarak harus konsisten, CTA harus menonjol, dan layout harus tetap nyaman di mobile.",
        "Framework hanya alat. Keputusan desain yang baik tetap datang dari pemahaman peserta terhadap kebutuhan user dan kualitas antarmuka.",
      ],
    },
    {
      title: "9) Kesalahan Umum di Hari 10",
      paragraphs: [
        "Menempel terlalu banyak class tanpa tahu fungsinya.",
        "Menganggap framework otomatis membuat desain jadi baik tanpa mengatur hierarchy dan spacing dengan benar.",
        "Mencampur Bootstrap dan Tailwind tanpa standar yang jelas.",
        "Mengabaikan responsive behavior karena merasa framework sudah 'otomatis' menangani semuanya.",
      ],
    },
    {
      title: "10) Checklist Evaluasi Diri Hari 10",
      paragraphs: [
        "Pastikan kamu bisa menjelaskan perbedaan pendekatan Bootstrap dan Tailwind.",
        "Pastikan kamu paham fungsi grid Bootstrap dan utility class dasar Tailwind.",
        "Pastikan kamu tetap bisa menilai kualitas spacing, hierarchy, dan responsive meski memakai framework.",
        "Pastikan class yang dipakai benar-benar punya tujuan, bukan sekadar ditempel karena contoh template.",
      ],
    },
    {
      title: "11) Kriteria Lulus Hari 10",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu memakai framework untuk mempercepat pembuatan UI, memahami perbedaan pendekatan Bootstrap dan Tailwind, serta tetap menjaga kualitas layout dan konsistensi visual.",
        "Penilaian utama Hari 10 adalah ketepatan penggunaan framework, bukan banyaknya class yang dipakai.",
      ],
    },
  ],
  11: [
    {
      title: "1) Tujuan Hari 11: Membuat Website Mengambil Data Nyata",
      paragraphs: [
        "Hari 11 membawa peserta dari data statis ke data dinamis. Untuk pertama kalinya, halaman belajar mengambil data dari sumber eksternal melalui API.",
        "Target utama Hari 11 adalah memahami alur request-response, membaca data JSON, menampilkan hasil ke halaman, dan menjaga UI tetap stabil saat data sedang dimuat atau gagal diambil.",
      ],
    },
    {
      title: "2) Apa Itu API dalam Konteks Frontend",
      paragraphs: [
        "API (Application Programming Interface) adalah cara sebuah aplikasi mengakses data atau layanan dari sistem lain. Dalam konteks frontend, API sering dipakai untuk mengambil data produk, user, artikel, atau status tertentu.",
        "Peserta perlu memahami bahwa API bukan sekadar 'link data', tetapi kontrak pertukaran data antara client dan server.",
      ],
    },
    {
      title: "2.1) Alur Request dan Response",
      paragraphs: [
        "Saat aplikasi melakukan `fetch`, browser mengirim request ke server. Server mengembalikan response yang berisi status dan data.",
        "Jika response berhasil, data bisa diproses dan dirender ke UI. Jika gagal, aplikasi harus menampilkan penanganan error yang jelas.",
      ],
    },
    {
      title: "3) `fetch()` sebagai Dasar Mengambil Data",
      paragraphs: [
        "`fetch()` adalah API bawaan browser untuk melakukan request HTTP. Untuk materi Hari 11, fokusnya ada pada request GET sederhana untuk mengambil data.",
        "Peserta perlu memahami bahwa `fetch()` berjalan asynchronous, sehingga hasilnya tidak langsung tersedia di baris berikutnya tanpa mekanisme yang benar.",
      ],
    },
    {
      title: "3.1) Kenapa `async/await` Dipakai",
      paragraphs: [
        "Karena request API memerlukan waktu, JavaScript tidak bisa memperlakukannya seperti data sinkron biasa. `async/await` membantu menulis alur asynchronous dengan sintaks yang lebih mudah dibaca.",
        "Ini penting agar kode fetch tidak cepat menjadi membingungkan, terutama untuk peserta yang baru belajar topik data eksternal.",
      ],
    },
    {
      title: "4) JSON: Format Data yang Paling Umum",
      paragraphs: [
        "Sebagian besar API modern mengirim data dalam format JSON. Karena itu, peserta harus paham bahwa data response perlu diubah dulu menjadi object JavaScript sebelum dipakai.",
        "`response.json()` adalah langkah penting untuk membaca body response agar data bisa diakses seperti object/array biasa.",
      ],
    },
    {
      title: "5) Mengecek Status Response",
      paragraphs: [
        "Tidak semua response berarti sukses. Request bisa tetap selesai, tetapi server mengembalikan status gagal seperti 404 atau 500.",
        "Karena itu, `response.ok` harus dicek agar aplikasi bisa membedakan data valid dan kondisi gagal sebelum mencoba memproses JSON.",
      ],
    },
    {
      title: "6) Menampilkan Data ke UI",
      paragraphs: [
        "Setelah data berhasil diambil, langkah berikutnya adalah merender data ke halaman. Ini menghubungkan kembali materi Hari 6-7: data diproses lalu diubah menjadi elemen DOM.",
        "Hari 11 menekankan bahwa fetch bukan tujuan akhir. Nilai sebenarnya ada pada bagaimana data itu ditampilkan secara jelas kepada user.",
      ],
    },
    {
      title: "7) Loading State, Empty State, dan Error State",
      paragraphs: [
        "Saat bekerja dengan API, UI harus punya beberapa kondisi: loading state saat menunggu data, empty state saat data kosong, dan error state saat request gagal.",
        "Tanpa ketiga state ini, halaman mudah terlihat rusak atau membingungkan, padahal masalahnya hanya karena data belum selesai dimuat atau sedang gagal diambil.",
      ],
    },
    {
      title: "7.1) Kenapa Loading State Penting",
      paragraphs: [
        "Loading state memberi sinyal ke user bahwa aplikasi sedang bekerja. Ini membuat pengalaman terasa lebih profesional dan mengurangi kebingungan saat data belum muncul.",
        "Peserta perlu membiasakan diri melihat loading state sebagai bagian dari fitur, bukan tambahan kosmetik.",
      ],
    },
    {
      title: "8) Error Handling dengan `try...catch`",
      paragraphs: [
        "Saat request atau parsing data gagal, aplikasi tidak boleh langsung crash. `try...catch` digunakan untuk menangkap error dan mengarahkan aplikasi ke alur yang lebih aman.",
        "Error handling penting bukan hanya untuk developer, tetapi juga untuk user, agar mereka mendapat feedback yang jelas saat terjadi masalah.",
      ],
    },
    {
      title: "9) Pola Kerja Hari 11 yang Benar",
      paragraphs: [
        "Urutan berpikir yang sehat adalah: tampilkan loading, lakukan fetch, cek status response, baca JSON, render data, lalu tangani kemungkinan empty atau error.",
        "Jika peserta memahami urutan ini, mereka akan lebih siap untuk integrasi API yang lebih kompleks di tahap berikutnya.",
      ],
    },
    {
      title: "10) Kesalahan Umum di Hari 11",
      paragraphs: [
        "Tidak mengecek `response.ok` lalu langsung memproses response gagal.",
        "Menganggap hasil `fetch()` langsung berupa data final padahal masih harus di-`await` dan diubah ke JSON.",
        "Tidak menampilkan loading atau error state, sehingga UI terlihat membingungkan saat data gagal dimuat.",
        "Berhasil mengambil data, tetapi tidak merender hasilnya ke halaman secara jelas.",
      ],
    },
    {
      title: "11) Checklist Evaluasi Diri Hari 11",
      paragraphs: [
        "Pastikan kamu bisa menjelaskan alur request dan response secara sederhana.",
        "Pastikan kamu paham kenapa `fetch()` butuh `async/await`.",
        "Pastikan kamu mengecek `response.ok` sebelum memproses JSON.",
        "Pastikan halaman memiliki minimal loading state dan error handling dasar.",
      ],
    },
    {
      title: "12) Kriteria Lulus Hari 11",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu mengambil data dari API, membaca response JSON, menampilkan data ke UI, dan menangani kondisi loading serta error dasar.",
        "Penilaian utama Hari 11 adalah ketepatan alur data, bukan kompleksitas endpoint atau banyaknya data yang diambil.",
      ],
    },
  ],
  12: [
    {
      title: "1) Tujuan Hari 12: Membawa Project ke Internet",
      paragraphs: [
        "Hari 12 adalah penutup fase modern tools. Fokusnya bukan lagi hanya membuat fitur, tetapi memastikan project bisa dibuild, dijalankan dalam mode production, dan diakses publik melalui link live.",
        "Target utama Hari 12 adalah peserta memahami perbedaan development vs production, pentingnya environment variable, dan proses verifikasi setelah deploy.",
      ],
    },
    {
      title: "2) Development vs Production",
      paragraphs: [
        "Mode development dibuat untuk kenyamanan saat coding: cepat berubah, banyak bantuan debugging, dan tidak selalu optimal untuk performa.",
        "Mode production dibuat untuk hasil akhir: file dioptimalkan, performa lebih baik, dan aplikasi disiapkan untuk diakses pengguna nyata.",
      ],
    },
    {
      title: "3) Kenapa Build Production Penting",
      paragraphs: [
        "Sebelum deploy, aplikasi biasanya harus melalui proses build. Build mengubah source code menjadi output yang siap dijalankan di lingkungan production.",
        "Peserta harus memahami bahwa kalau build gagal, aplikasi belum siap dipublikasikan. Error build adalah sinyal bahwa masih ada masalah yang harus dibereskan terlebih dahulu.",
      ],
    },
    {
      title: "3.1) Build Bukan Sekadar Formalitas",
      paragraphs: [
        "Banyak peserta mengira deploy hanya berarti memindahkan file ke hosting. Padahal build adalah tahap validasi teknis yang memaksa project lolos dari error compile, dependency, dan konfigurasi tertentu.",
        "Di project modern seperti Next.js, build juga menghasilkan output teroptimasi yang berbeda dari mode development. Karena itu, build adalah gerbang wajib sebelum project dianggap siap tayang.",
      ],
    },
    {
      title: "4) Environment Variable di Production",
      paragraphs: [
        "Saat project mulai memakai API, auth, atau layanan pihak ketiga, environment variable menjadi bagian penting dari deploy.",
        "Peserta harus membiasakan memisahkan konfigurasi seperti URL API, site URL, atau key tertentu ke environment variable, bukan menanamkannya langsung di source code.",
      ],
    },
    {
      title: "4.1) Kenapa Konfigurasi Harus Fleksibel",
      paragraphs: [
        "Nilai environment bisa berbeda antara lokal, staging, dan production. Jika semua di-hardcode, perpindahan environment akan sulit dan rawan error.",
        "Dengan konfigurasi yang terpisah, project lebih mudah dipindahkan dan lebih aman untuk dikelola.",
      ],
    },
    {
      title: "4.2) Mana yang Aman Ditampilkan, Mana yang Tidak",
      paragraphs: [
        "Pada banyak stack modern, ada variable yang boleh tampil di client (misalnya URL publik tertentu), dan ada variable yang hanya boleh dipakai di server (misalnya service role key atau secret token).",
        "Peserta harus disiplin membedakan konfigurasi publik dan rahasia. Kesalahan di titik ini bisa membuat data sensitif bocor meskipun fitur aplikasi terlihat berjalan normal.",
      ],
    },
    {
      title: "5) Opsi Hosting Modern",
      paragraphs: [
        "Di tahap ini peserta dikenalkan pada platform deployment modern seperti Vercel, Netlify, atau GitHub Pages, tergantung jenis project dan stack yang dipakai.",
        "Yang paling penting bukan nama platformnya, tetapi memahami alur umum: hubungkan repo, set environment, deploy, lalu verifikasi hasil.",
      ],
    },
    {
      title: "5.1) Kapan Platform Berbeda Dipakai",
      paragraphs: [
        "Vercel sering paling cocok untuk Next.js karena integrasinya kuat dan proses deploy lebih sederhana.",
        "Netlify umum dipakai untuk project frontend statis atau SPA sederhana. GitHub Pages cocok untuk site statis yang lebih ringan dan sederhana.",
      ],
    },
    {
      title: "5.2) Jika Project Dijalankan di VPS / Server Sendiri",
      paragraphs: [
        "Tidak semua deploy memakai platform managed seperti Vercel. Di beberapa kasus, project dijalankan di VPS sendiri dengan alur: install dependency, build, start, lalu dijaga oleh process manager seperti PM2.",
        "Peserta tidak harus menjadi ahli DevOps di Hari 12, tetapi perlu mengenal gambaran bahwa production bisa dikelola dengan lebih manual dan membutuhkan disiplin lebih tinggi pada restart, log, dan environment.",
      ],
    },
    {
      title: "6) Domain, URL Live, dan Akses Publik",
      paragraphs: [
        "Setelah deploy berhasil, peserta akan mendapatkan URL live. Pada level dasar, URL ini sudah cukup sebagai bukti bahwa project dapat diakses publik.",
        "Jika kelak memakai domain khusus, prinsipnya tetap sama: pastikan domain mengarah ke hosting yang benar dan halaman utama dapat diakses tanpa error.",
      ],
    },
    {
      title: "7) QA Setelah Deploy",
      paragraphs: [
        "Deploy tidak selesai ketika link berhasil dibuat. Peserta harus melakukan pengecekan dasar setelah situs live: apakah halaman utama terbuka, navigasi bekerja, form bisa dipakai, dan integrasi data tetap berjalan.",
        "Ini membangun kebiasaan profesional: release harus diikuti verifikasi, bukan hanya 'berhasil upload'.",
      ],
    },
    {
      title: "7.1) Checklist Minimum Pasca-Deploy",
      paragraphs: [
        "Buka halaman utama dan cek apakah UI tampil normal.",
        "Coba navigasi ke halaman penting.",
        "Uji form utama dan interaksi penting.",
        "Jika memakai API/auth, pastikan request benar-benar berjalan di environment live.",
        "Cek tampilan dasar di mobile dan desktop.",
      ],
    },
    {
      title: "7.2) Smoke Test: Kebiasaan Kecil yang Sangat Penting",
      paragraphs: [
        "Smoke test adalah pengecekan cepat untuk memastikan alur paling penting tetap hidup setelah release. Ini bukan pengujian mendalam, tetapi cukup untuk mendeteksi masalah fatal sebelum link dibagikan luas.",
        "Untuk bootcamp ini, smoke test minimal berarti: homepage terbuka, login berjalan jika ada auth, form utama bisa dipakai, data API tampil, dan tidak ada error mencolok di fitur inti.",
      ],
    },
    {
      title: "8) Masalah Umum di Hari 12",
      paragraphs: [
        "Build berhasil di lokal tetapi gagal di platform deploy karena environment variable tidak lengkap.",
        "Website online tetapi fitur penting tidak jalan karena konfigurasi URL atau API salah.",
        "Peserta tidak melakukan QA setelah deploy, sehingga bug baru diketahui setelah link dibagikan.",
        "Menganggap proses deploy selesai hanya karena halaman utama bisa dibuka, padahal fitur lain belum diuji.",
      ],
    },
    {
      title: "8.1) Masalah yang Sering Terlihat Sepele tetapi Fatal",
      paragraphs: [
        "Menaruh secret key di client-side env atau file yang ikut ter-push ke repository.",
        "Menggunakan URL callback, URL API, atau domain lama sehingga login atau fetch gagal hanya di production.",
        "Lupa restart process setelah mengubah env di server sendiri, sehingga aplikasi masih memakai konfigurasi lama.",
        "Tidak memeriksa console browser atau log server setelah deploy, padahal error sudah muncul jelas di sana.",
      ],
    },
    {
      title: "9) Checklist Evaluasi Diri Hari 12",
      paragraphs: [
        "Pastikan kamu bisa menjelaskan perbedaan mode development dan production.",
        "Pastikan kamu paham kenapa build production perlu dilakukan sebelum deploy.",
        "Pastikan kamu tahu env apa saja yang dibutuhkan project-mu.",
        "Pastikan setelah deploy kamu melakukan verifikasi fitur utama, bukan hanya membuka homepage.",
      ],
    },
    {
      title: "9.1) Checklist Go-Live yang Lebih Profesional",
      paragraphs: [
        "Build harus sukses tanpa warning penting yang diabaikan sembarangan.",
        "Semua environment variable production harus terisi dan sudah diverifikasi nilainya.",
        "URL live dan, jika ada, domain custom harus bisa diakses tanpa redirect yang salah.",
        "Login, request API, dan form penting harus diuji dengan skenario nyata.",
        "Jika memakai server sendiri, pastikan process manager, log, dan restart command sudah jelas.",
      ],
    },
    {
      title: "10) Kriteria Lulus Hari 12",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu membuild project, menyiapkan environment variable production, melakukan deploy ke hosting modern, dan memverifikasi fitur utama pada link live.",
        "Penilaian utama Hari 12 adalah kesiapan project untuk dipublikasikan, bukan sekadar berhasil menghasilkan URL deployment.",
      ],
    },
  ],
  13: [
    {
      title: "1) Tujuan Hari 13: Menentukan Arah Final Project",
      paragraphs: [
        "Hari 13 menandai masuknya fase final project. Fokus utamanya bukan langsung coding, tetapi memastikan peserta punya arah project yang jelas, realistis, dan bisa diselesaikan sesuai waktu yang tersedia.",
        "Target utama Hari 13 adalah menetapkan masalah yang ingin diselesaikan, menentukan kebutuhan inti user, membatasi scope, dan menyiapkan kerangka implementasi sebelum sprint development dimulai.",
      ],
    },
    {
      title: "2) Mulai dari Masalah, Bukan dari Efek Visual",
      paragraphs: [
        "Kesalahan umum saat masuk final project adalah langsung berpikir tentang animasi, warna, atau efek visual, padahal problem user belum jelas. Hari 13 menekankan bahwa website yang baik lahir dari tujuan yang jelas.",
        "Peserta perlu bisa menjawab: website ini dibuat untuk siapa, masalah apa yang ingin dibantu, dan tindakan apa yang diharapkan dari user saat membuka halaman.",
      ],
    },
    {
      title: "3) Project Brief: Dokumen Ringkas yang Menentukan Arah",
      paragraphs: [
        "Project brief adalah ringkasan inti project: nama brand, target user, masalah utama, tujuan website, halaman inti, dan CTA utama. Brief tidak harus panjang, tetapi harus jelas.",
        "Dengan brief yang rapi, peserta punya pegangan saat mengambil keputusan layout, konten, dan fitur. Ini mencegah project berubah-ubah hanya karena ide baru muncul di tengah jalan.",
      ],
    },
    {
      title: "3.1) Scope Harus Realistis",
      paragraphs: [
        "Final project bootcamp bukan tempat untuk menumpuk semua ide sekaligus. Yang dinilai adalah kemampuan menyelesaikan project yang fungsional, rapi, dan sesuai kebutuhan utama, bukan banyaknya fitur tambahan.",
        "Karena itu, peserta harus belajar membedakan fitur wajib, fitur bagus jika sempat, dan fitur yang sebaiknya ditunda. Ini adalah dasar berpikir produk yang sangat penting.",
      ],
    },
    {
      title: "4) MVP: Fokus pada Nilai Inti",
      paragraphs: [
        "MVP (Minimum Viable Product) berarti versi minimum yang sudah bisa dipakai dan sudah menyelesaikan kebutuhan inti user. Pada konteks website UMKM, MVP bisa berarti homepage yang jelas, katalog produk, dan CTA kontak yang bekerja.",
        "Hari 13 melatih peserta agar tidak tenggelam pada fitur tambahan seperti filter canggih, animasi berlebihan, atau banyak halaman yang tidak esensial, jika fitur inti saja belum siap.",
      ],
    },
    {
      title: "5) Sitemap: Menjaga Struktur Halaman Tetap Terkontrol",
      paragraphs: [
        "Setelah brief dan scope jelas, peserta perlu menyusun sitemap: halaman apa saja yang dibutuhkan dan apa fungsi setiap halaman itu. Sitemap membantu melihat struktur project dari level besar sebelum masuk ke detail per section.",
        "Dengan sitemap, peserta lebih mudah menentukan navigasi, hubungan antar halaman, dan prioritas implementasi saat sprint dimulai.",
      ],
    },
    {
      title: "6) Wireframe: Menentukan Urutan Konten sebelum Styling",
      paragraphs: [
        "Wireframe adalah sketsa susunan elemen dan section. Tujuannya bukan membuat desain cantik, tetapi mengatur urutan konten dan alur baca user agar tujuan halaman tercapai.",
        "Peserta perlu memahami bahwa wireframe yang baik membuat proses coding lebih cepat karena struktur section sudah dipikirkan terlebih dahulu.",
      ],
    },
    {
      title: "6.1) Apa yang Harus Terlihat di Wireframe",
      paragraphs: [
        "Minimal wireframe harus menunjukkan hierarchy: hero, informasi utama, daftar produk/layanan, bukti sosial jika ada, dan CTA atau kontak.",
        "Jika peserta belum bisa menjelaskan urutan section secara logis, biasanya itu tanda bahwa strategi konten dan tujuan halaman masih belum matang.",
      ],
    },
    {
      title: "7) Persiapan Konten: Sering Diremehkan, Padahal Sangat Menentukan",
      paragraphs: [
        "Project sering tertahan bukan karena code terlalu sulit, tetapi karena konten belum siap: headline belum ada, deskripsi masih kosong, foto produk belum dikumpulkan, atau CTA belum jelas.",
        "Hari 13 menuntut peserta memeriksa kesiapan konten sejak awal agar sprint development tidak habis hanya untuk mencari bahan yang seharusnya sudah disiapkan sebelumnya.",
      ],
    },
    {
      title: "8) Memecah Project Menjadi Tahap Kerja",
      paragraphs: [
        "Project yang baik tidak dikerjakan sebagai satu blok besar. Peserta harus belajar memecah pekerjaan: struktur halaman, styling inti, komponen berulang, data/konten, interaksi, lalu polishing.",
        "Dengan pembagian kerja seperti ini, kemajuan project lebih mudah diukur dan risiko tertinggal bisa terlihat lebih cepat.",
      ],
    },
    {
      title: "9) Dokumentasi Singkat untuk Menjaga Arah",
      paragraphs: [
        "Hari 13 juga memperkenalkan kebiasaan dokumentasi singkat: catatan scope, daftar halaman, aset yang dibutuhkan, dan prioritas pekerjaan. Dokumentasi ini tidak harus formal, tetapi harus cukup jelas untuk memandu eksekusi.",
        "Kebiasaan ini penting agar saat masuk Hari 14 dan 15, peserta tidak kembali kebingungan tentang apa yang harus dibangun lebih dulu.",
      ],
    },
    {
      title: "10) Kesalahan Umum di Hari 13",
      paragraphs: [
        "Langsung membuka editor dan coding tanpa menentukan brief dan scope.",
        "Memilih fitur terlalu banyak sehingga fitur inti justru tidak selesai.",
        "Membuat wireframe terlalu detail secara visual tetapi tidak jelas dari sisi struktur konten.",
        "Mengabaikan kesiapan konten dan aset, sehingga development terhenti di tengah jalan.",
      ],
    },
    {
      title: "11) Checklist Evaluasi Diri Hari 13",
      paragraphs: [
        "Pastikan kamu bisa menjelaskan siapa user utamamu dan tujuan website yang dibuat.",
        "Pastikan project brief dan CTA utama sudah jelas.",
        "Pastikan kamu sudah menentukan halaman inti dan urutan section penting.",
        "Pastikan scope project masih realistis untuk diselesaikan sesuai waktu sprint.",
        "Pastikan konten inti sudah mulai disiapkan sebelum development dimulai.",
      ],
    },
    {
      title: "12) Kriteria Lulus Hari 13",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu menyusun project brief, menentukan MVP, membuat sitemap/wireframe dasar, dan menyiapkan rencana kerja yang realistis untuk sprint development.",
        "Penilaian utama Hari 13 adalah kejernihan arah project dan kesiapan eksekusi, bukan seberapa jauh coding sudah dimulai.",
      ],
    },
  ],
  14: [
    {
      title: "1) Tujuan Hari 14: Mengubah Rencana Menjadi Build Nyata",
      paragraphs: [
        "Hari 14 adalah awal sprint development final project. Setelah Hari 13 fokus pada arah, scope, dan persiapan, sekarang peserta mulai mengeksekusi halaman dan komponen inti secara nyata.",
        "Target utamanya adalah membangun fondasi implementasi: struktur halaman utama, komponen yang bisa dipakai ulang, navigasi dasar, dan konten inti yang sudah terpasang dengan rapi.",
      ],
    },
    {
      title: "2) Mulai dari Fondasi, Bukan Langsung Polishing",
      paragraphs: [
        "Kesalahan umum di awal sprint adalah terlalu cepat mengejar detail visual kecil sebelum struktur utama selesai. Hari 14 menekankan bahwa fondasi harus kuat dulu: layout utama, section penting, dan alur halaman yang jelas.",
        "Jika fondasi belum stabil, polishing justru membuang waktu karena perubahan struktur di tengah jalan akan memaksa banyak bagian dirombak ulang.",
      ],
    },
    {
      title: "3) Pecah Halaman Menjadi Komponen",
      paragraphs: [
        "Saat final project mulai membesar, menulis semua isi halaman di satu file membuat kode cepat berantakan. Karena itu, Hari 14 menekankan pemecahan halaman menjadi komponen seperti header, hero, product section, contact section, dan footer.",
        "Tujuannya bukan sekadar terlihat modern, tetapi agar code lebih mudah dibaca, diuji, dan diperbaiki saat ada perubahan.",
      ],
    },
    {
      title: "3.1) Komponen Reusable = Kecepatan + Konsistensi",
      paragraphs: [
        "Komponen reusable membantu peserta memakai pola UI yang sama di beberapa tempat tanpa menyalin kode berulang-ulang. Ini membuat sprint lebih cepat dan tampilan lebih konsisten.",
        "Pada tahap ini, peserta harus mulai membiasakan diri berpikir: bagian mana yang cukup sekali dibuat lalu bisa dipakai ulang di beberapa halaman.",
      ],
    },
    {
      title: "4) Struktur Folder Harus Mulai Terkontrol",
      paragraphs: [
        "Hari 14 juga menjadi titik penting untuk menata struktur project. Folder komponen, data, assets, dan halaman perlu dipisah dengan jelas agar project tetap sehat saat file semakin banyak.",
        "Struktur yang rapi akan sangat membantu di Hari 15 ketika polishing dan debugging dimulai, karena developer tidak membuang waktu mencari file yang tersebar tanpa pola.",
      ],
    },
    {
      title: "5) Fokus Sprint Hari 14: Selesaikan Halaman Inti Dulu",
      paragraphs: [
        "Tidak semua halaman harus selesai sekaligus. Prioritas Hari 14 adalah menyelesaikan homepage atau alur utama yang paling menentukan nilai project: hero, value proposition, daftar produk/layanan, dan CTA inti.",
        "Dengan strategi ini, meskipun waktu terbatas, project tetap punya bagian yang benar-benar bisa didemokan dan dievaluasi.",
      ],
    },
    {
      title: "6) Hubungkan Konten Nyata, Jangan Terlalu Lama Pakai Placeholder",
      paragraphs: [
        "Placeholder boleh dipakai di awal, tetapi Hari 14 sebaiknya sudah mulai menghubungkan konten yang cukup realistis: nama brand, deskripsi usaha, daftar produk, kontak, dan CTA yang benar-benar relevan.",
        "Semakin cepat konten nyata masuk, semakin akurat peserta menilai kualitas layout dan hierarki visual project-nya.",
      ],
    },
    {
      title: "7) Sprint Task Harus Terukur",
      paragraphs: [
        "Sprint development yang baik harus punya target harian yang jelas. Misalnya: selesaikan homepage, pasang navigasi, pecah tiga komponen utama, lalu pastikan build masih berjalan.",
        "Tanpa target terukur, peserta mudah merasa sibuk tetapi sulit membuktikan progres yang benar-benar selesai.",
      ],
    },
    {
      title: "8) Jaga Build Tetap Stabil Saat Bergerak Cepat",
      paragraphs: [
        "Ketika banyak perubahan dilakukan dalam waktu singkat, risiko error build meningkat. Karena itu, Hari 14 menuntut kebiasaan mengecek build secara berkala, bukan menunggu semua fitur selesai dulu.",
        "Build yang tetap hijau adalah tanda bahwa sprint berjalan sehat dan perubahan yang dibuat masih dalam jalur yang terkendali.",
      ],
    },
    {
      title: "9) Sprint Review Kecil di Akhir Hari",
      paragraphs: [
        "Hari 14 sebaiknya ditutup dengan sprint review singkat: apa yang sudah selesai, apa yang masih setengah jadi, issue apa yang menghambat, dan apa prioritas besok.",
        "Kebiasaan review kecil ini penting agar Hari 15 tidak dimulai dari kebingungan dan project tidak kehilangan arah di tengah tekanan waktu.",
      ],
    },
    {
      title: "10) Kesalahan Umum di Hari 14",
      paragraphs: [
        "Terlalu banyak waktu habis untuk detail kecil sebelum fondasi halaman selesai.",
        "Semua kode diletakkan di satu file sehingga project cepat sulit dirawat.",
        "Tidak menata struktur folder saat project mulai membesar.",
        "Tidak memiliki target sprint yang jelas, sehingga progres terasa jalan tetapi tidak ada bagian yang benar-benar tuntas.",
      ],
    },
    {
      title: "11) Checklist Evaluasi Diri Hari 14",
      paragraphs: [
        "Pastikan halaman inti sudah mulai terbentuk dan bisa dibuka.",
        "Pastikan section penting sudah dipisah ke komponen yang masuk akal.",
        "Pastikan struktur folder project tetap rapi dan mudah dipahami.",
        "Pastikan konten inti sudah mulai menggantikan placeholder.",
        "Pastikan build masih berjalan dan sprint task hari ini benar-benar menghasilkan deliverable nyata.",
      ],
    },
    {
      title: "12) Kriteria Lulus Hari 14",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu memulai final project dengan fondasi implementasi yang jelas: halaman inti terbentuk, komponen mulai reusable, struktur project tertata, dan progres sprint bisa ditunjukkan.",
        "Penilaian utama Hari 14 adalah kualitas fondasi development dan kejelasan progres, bukan banyaknya fitur tambahan yang belum selesai rapi.",
      ],
    },
  ],
  15: [
    {
      title: "1) Tujuan Hari 15: Menyelesaikan, Menstabilkan, dan Memoles Project",
      paragraphs: [
        "Hari 15 adalah sprint penutup sebelum presentasi final. Fokusnya bukan lagi memulai fondasi, tetapi memastikan fitur inti benar-benar selesai, bug penting diperbaiki, dan project terasa siap ditunjukkan.",
        "Target utama Hari 15 adalah meningkatkan stabilitas, merapikan pengalaman pengguna, dan menyiapkan project agar layak dipresentasikan tanpa terlihat setengah jadi.",
      ],
    },
    {
      title: "2) Bedakan Antara Fitur Baru dan Penyelesaian Fitur",
      paragraphs: [
        "Di tahap akhir, banyak peserta tergoda menambah fitur baru padahal fitur inti yang sudah ada masih belum rapi. Hari 15 menekankan bahwa penyelesaian lebih penting daripada penambahan yang tidak sempat dituntaskan.",
        "Project yang sederhana tetapi stabil akan selalu lebih kuat daripada project yang penuh ide tambahan tetapi banyak bagian rusak atau setengah jadi.",
      ],
    },
    {
      title: "3) QA sebagai Bagian dari Development, Bukan Tugas Tambahan",
      paragraphs: [
        "Quality assurance di Hari 15 bukan pekerjaan sampingan. QA adalah bagian inti dari proses menyelesaikan project, karena fitur belum benar-benar selesai jika belum diuji secara wajar.",
        "Peserta perlu menguji jalur paling penting: navigasi, form, CTA, data, responsive behavior, dan error yang mungkin muncul saat user memakai project secara nyata.",
      ],
    },
    {
      title: "3.1) Prioritaskan Bug yang Paling Mengganggu User",
      paragraphs: [
        "Tidak semua bug punya dampak yang sama. Bug pada navigasi, form submit, CTA, atau layout mobile biasanya harus diperbaiki lebih dulu karena langsung memengaruhi fungsi utama project.",
        "Hari 15 mengajarkan peserta untuk menentukan prioritas: bug kritis, bug sedang, lalu hal-hal kosmetik yang bisa ditunda jika waktu tidak cukup.",
      ],
    },
    {
      title: "4) Polishing Bukan Hanya Tentang Cantik",
      paragraphs: [
        "Polishing berarti merapikan hal-hal yang membuat project terasa matang: jarak antar section, hierarki teks, konsistensi tombol, kejelasan copy, dan interaksi kecil yang nyaman.",
        "Banyak project terlihat 'belum selesai' bukan karena fitur kurang, tetapi karena detail-detail ini diabaikan. Hari 15 membantu peserta melihat bahwa kualitas akhir datang dari akumulasi detail kecil yang rapi.",
      ],
    },
    {
      title: "5) Cek Kembali Kualitas UX Dasar",
      paragraphs: [
        "Sebelum presentasi, peserta harus menilai lagi: apakah headline mudah dipahami, CTA terlihat jelas, alur halaman masuk akal, dan user tahu harus melakukan apa setelah membuka website.",
        "UX dasar yang jelas sering lebih berpengaruh daripada efek visual yang rumit tetapi membingungkan user.",
      ],
    },
    {
      title: "6) Build dan Console Harus Tetap Bersih",
      paragraphs: [
        "Menjelang akhir sprint, peserta sering fokus pada tampilan lalu lupa memeriksa warning atau error di build dan console browser. Ini berbahaya karena masalah kecil yang diabaikan bisa muncul tepat saat demo.",
        "Hari 15 menuntut disiplin untuk tetap mengecek build, console, dan alur runtime agar project tidak hanya terlihat rapi di permukaan.",
      ],
    },
    {
      title: "7) Dokumentasikan Sisa Issue dan Trade-Off",
      paragraphs: [
        "Tidak semua hal harus sempurna. Jika ada bagian yang belum selesai penuh, peserta sebaiknya mencatat dengan jujur: apa yang masih kurang, kenapa diprioritaskan nanti, dan apa trade-off yang diambil.",
        "Kebiasaan ini penting karena menunjukkan kematangan berpikir engineering: project bukan hanya soal hasil akhir, tetapi juga keputusan yang dibuat selama prosesnya.",
      ],
    },
    {
      title: "8) Persiapan Demo Dimulai dari Project yang Stabil",
      paragraphs: [
        "Presentasi yang baik tidak dimulai pada Hari 16. Fondasinya dibangun di Hari 15, yaitu ketika peserta menyiapkan alur yang akan didemokan dan memastikan bagian itu benar-benar stabil.",
        "Jika flow utama sudah bisa dijalankan dengan tenang di Hari 15, Hari 16 akan jauh lebih fokus pada penyampaian, bukan panik memperbaiki bug terakhir.",
      ],
    },
    {
      title: "9) Kesalahan Umum di Hari 15",
      paragraphs: [
        "Masih menambah fitur baru padahal fitur inti belum stabil.",
        "Menganggap project selesai hanya karena tampak bagus secara visual, padahal jalur penting belum diuji.",
        "Tidak membedakan bug kritis dan polishing tambahan.",
        "Mengabaikan build atau console warning menjelang akhir sprint.",
      ],
    },
    {
      title: "10) Checklist Evaluasi Diri Hari 15",
      paragraphs: [
        "Pastikan fitur inti project benar-benar bisa dipakai dari awal sampai akhir alur utama.",
        "Pastikan bug yang paling terlihat user sudah diprioritaskan dan diperbaiki.",
        "Pastikan spacing, hierarchy, CTA, dan copy utama sudah cukup rapi.",
        "Pastikan build dan console tidak menyimpan masalah penting yang diabaikan.",
        "Pastikan kamu sudah tahu bagian mana yang akan didemokan dan bagian mana yang masih jadi catatan.",
      ],
    },
    {
      title: "11) Kriteria Lulus Hari 15",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu menyelesaikan fitur inti, melakukan QA, memoles kualitas project, dan menyiapkan build yang cukup stabil untuk presentasi akhir.",
        "Penilaian utama Hari 15 adalah kematangan penyelesaian project: seberapa siap project dipakai dan didemokan, bukan seberapa banyak fitur baru yang berhasil ditambahkan.",
      ],
    },
  ],
  16: [
    {
      title: "1) Tujuan Hari 16: Menutup Project dengan Presentasi yang Meyakinkan",
      paragraphs: [
        "Hari 16 adalah puncak program: peserta mempresentasikan final project, mendemokan hasil kerja, dan menerima evaluasi akhir. Fokusnya bukan lagi menambah fitur, tetapi menunjukkan hasil dengan jelas dan profesional.",
        "Target utama Hari 16 adalah memastikan peserta bisa menyampaikan konteks project, mendemokan alur utama, menjelaskan keputusan teknis penting, dan menutup presentasi dengan refleksi yang matang.",
      ],
    },
    {
      title: "2) Presentasi Bukan Sekadar Membaca Fitur",
      paragraphs: [
        "Kesalahan umum saat demo adalah hanya menyebut daftar fitur tanpa menjelaskan masalah yang diselesaikan. Padahal presentasi yang baik dimulai dari konteks: untuk siapa project dibuat, apa tujuan utamanya, lalu bagaimana solusi yang dibangun menjawab kebutuhan itu.",
        "Hari 16 menekankan bahwa demo harus punya narasi, bukan hanya tur acak ke berbagai halaman.",
      ],
    },
    {
      title: "3) Susun Alur Demo yang Aman dan Mudah Diikuti",
      paragraphs: [
        "Urutan demo harus dipikirkan: mulai dari opening singkat, lalu homepage, alur utama, fitur paling penting, penjelasan teknis ringkas, kemudian penutup. Dengan urutan seperti ini, penonton lebih mudah memahami project dan peserta lebih tenang saat membawakan materi.",
        "Alur yang baik juga mengurangi risiko lupa poin penting atau menghabiskan waktu pada bagian yang kurang relevan.",
      ],
    },
    {
      title: "3.1) Demo Flow Harus Fokus pada Nilai Project",
      paragraphs: [
        "Peserta tidak perlu menunjukkan semua detail kecil. Hari 16 mengajarkan fokus pada flow yang paling membuktikan nilai project: fitur utama, CTA, alur user, dan bagian yang paling menunjukkan kualitas hasil kerja.",
        "Semakin jelas flow utama, semakin kuat kesan bahwa project benar-benar selesai dan punya tujuan yang dipahami.",
      ],
    },
    {
      title: "4) Stabilitas Demo Lebih Penting daripada Banyaknya Scene",
      paragraphs: [
        "Demo yang sederhana tetapi stabil jauh lebih baik daripada mencoba banyak scene yang berisiko gagal di tengah jalan. Karena itu, peserta harus memilih jalur presentasi yang paling aman dan paling kuat nilainya.",
        "Jika ada bagian yang masih rawan, lebih baik diakui sebagai catatan pengembangan daripada dipaksa dan merusak alur demo.",
      ],
    },
    {
      title: "5) Siapkan Fallback untuk Risiko Teknis",
      paragraphs: [
        "Hari 16 juga menekankan kesiapan menghadapi hal yang tidak ideal: internet bermasalah, auth gagal, API lambat, atau build live tidak merespons seperti yang diharapkan.",
        "Peserta sebaiknya menyiapkan fallback seperti screenshot, rekaman singkat, atau jalur demo alternatif agar presentasi tetap bisa berjalan meskipun ada kendala teknis.",
      ],
    },
    {
      title: "6) Jelaskan Keputusan Teknis Secara Singkat dan Jelas",
      paragraphs: [
        "Mentor tidak hanya menilai hasil visual, tetapi juga cara berpikir teknis. Karena itu, peserta harus bisa menjelaskan mengapa memakai struktur tertentu, mengapa komponen dipecah, atau mengapa suatu solusi dipilih.",
        "Penjelasan teknis yang baik tidak harus panjang. Yang penting masuk akal, relevan, dan menunjukkan bahwa keputusan dibuat dengan sadar, bukan kebetulan.",
      ],
    },
    {
      title: "7) Tunjukkan Apa yang Sudah Selesai, dan Jujur tentang Batasannya",
      paragraphs: [
        "Project yang matang tidak berarti sempurna tanpa kekurangan. Hari 16 menekankan sikap profesional: peserta menunjukkan apa yang sudah berhasil, lalu dengan jujur menyebut bagian yang masih bisa ditingkatkan.",
        "Sikap ini justru memperkuat presentasi karena menunjukkan peserta paham kondisi project secara realistis.",
      ],
    },
    {
      title: "8) Dokumentasi dan Refleksi Menutup Project dengan Baik",
      paragraphs: [
        "Selain demo, peserta perlu bisa menutup presentasi dengan ringkasan: apa yang dipelajari, tantangan utama, dan jika project dikembangkan lagi, apa prioritas berikutnya.",
        "Refleksi seperti ini penting karena menunjukkan bahwa peserta tidak hanya menyelesaikan tugas, tetapi juga memahami proses belajar yang sudah dilalui.",
      ],
    },
    {
      title: "9) Kesalahan Umum di Hari 16",
      paragraphs: [
        "Demo tidak punya alur sehingga presentasi terasa loncat-loncat.",
        "Terlalu fokus pada detail kecil, tetapi flow utama user tidak didemokan dengan jelas.",
        "Tidak menyiapkan fallback saat ada gangguan teknis.",
        "Tidak bisa menjelaskan alasan keputusan teknis di balik implementasi yang dibuat.",
      ],
    },
    {
      title: "10) Checklist Evaluasi Diri Hari 16",
      paragraphs: [
        "Pastikan kamu punya urutan demo yang jelas dari pembukaan sampai penutup.",
        "Pastikan flow utama project bisa dijalankan dengan stabil.",
        "Pastikan kamu bisa menjelaskan stack, fitur inti, dan keputusan teknis utama secara singkat.",
        "Pastikan kamu menyiapkan fallback jika demo live terganggu.",
        "Pastikan penutup presentasi menyertakan hasil, batasan, dan peluang pengembangan berikutnya.",
      ],
    },
    {
      title: "11) Kriteria Lulus Hari 16",
      paragraphs: [
        "Peserta dianggap tuntas jika mampu mempresentasikan final project dengan alur yang jelas, demo yang cukup stabil, penjelasan teknis yang masuk akal, dan refleksi akhir yang matang.",
        "Penilaian utama Hari 16 adalah kualitas penyampaian dan pemahaman menyeluruh terhadap project yang dibuat, bukan hanya tampilan visual saat demo.",
      ],
    },
  ],
  4: [
    {
      title: "1) Tujuan Hari 4: Dari Styling ke Layout Nyata",
      paragraphs: [
        "Setelah Hari 3 fokus pada warna, tipografi, dan box model, Hari 4 berfokus pada tata letak halaman secara utuh. Materi ini menjadi jembatan dari halaman statis menuju halaman siap pakai di berbagai ukuran layar.",
        "Output utama Hari 4 adalah landing page UMKM yang rapi, responsif, dan nyaman dipakai di mobile maupun desktop.",
      ],
    },
    {
      title: "2) Konsep Dasar Layout: Display dan Positioning",
      paragraphs: [
        "Sebelum masuk Flexbox, pahami dulu `display` dan `position`. `display` menentukan perilaku elemen (block, inline, flex), sedangkan `position` mengontrol cara elemen ditempatkan relatif terhadap alur dokumen atau parent.",
        "Kombinasi `position: relative` di parent dan `position: absolute` di child umum digunakan untuk badge promo, tooltip, label diskon, atau overlay teks pada gambar.",
        "Hindari penggunaan positioning berlebihan untuk seluruh layout utama. Untuk kerangka besar halaman, gunakan Flexbox agar struktur tetap fleksibel dan mudah dipelihara.",
      ],
    },
    {
      title: "3) Flexbox untuk Layout Satu Dimensi",
      paragraphs: [
        "Flexbox dirancang untuk mengatur item sepanjang satu sumbu: horizontal (row) atau vertikal (column). Ini sangat cocok untuk navbar, hero dua kolom, baris tombol, serta kumpulan card.",
        "Properti penting yang wajib dikuasai: `display: flex`, `flex-direction`, `justify-content`, `align-items`, `gap`, `flex-wrap`, dan shorthand `flex` pada item.",
        "Prinsip praktis: gunakan `gap` untuk jarak antar item, bukan margin acak di tiap elemen. Hasilnya layout lebih konsisten dan mudah diatur ulang.",
      ],
    },
    {
      title: "3.1) Fondasi Flexbox: Main Axis dan Cross Axis",
      paragraphs: [
        "Saat `flex-direction: row`, sumbu utama (main axis) bergerak kiri-kanan, sedangkan sumbu silang (cross axis) atas-bawah. Saat `flex-direction: column`, kebalikannya.",
        "`justify-content` selalu bekerja di sumbu utama. `align-items` selalu bekerja di sumbu silang. Banyak kesalahan layout terjadi karena dua properti ini tertukar.",
        "Contoh cepat: jika item ingin diratakan vertikal tengah pada layout `row`, gunakan `align-items: center`, bukan `justify-content: center`.",
      ],
    },
    {
      title: "3.2) Properti Wajib di Container Flex",
      paragraphs: [
        "`display: flex` mengaktifkan konteks flex untuk child langsung. Tanpa ini, semua properti flex lain tidak akan berfungsi.",
        "`flex-direction` menentukan arah aliran item: `row`, `row-reverse`, `column`, `column-reverse`.",
        "`justify-content` mengatur distribusi item di sumbu utama (`flex-start`, `center`, `space-between`, `space-around`, `space-evenly`).",
        "`align-items` mengatur item di sumbu silang (`stretch`, `flex-start`, `center`, `flex-end`, `baseline`).",
        "`flex-wrap` mengatur apakah item boleh turun baris (`nowrap`, `wrap`, `wrap-reverse`). Untuk card grid responsif, `wrap` biasanya wajib.",
        "`gap` adalah cara paling bersih untuk memberi jarak antar item flex. Prioritaskan `gap` dibanding margin manual untuk menjaga konsistensi.",
      ],
    },
    {
      title: "3.3) Properti Wajib di Item Flex",
      paragraphs: [
        "`flex-grow` menentukan kemampuan item membesar ketika ada ruang kosong.",
        "`flex-shrink` menentukan kemampuan item mengecil ketika ruang kurang.",
        "`flex-basis` menentukan ukuran awal item sebelum proses grow/shrink.",
        "Shorthand `flex: 1 1 220px` berarti item boleh membesar, boleh mengecil, dan memiliki ukuran dasar 220px. Ini pola paling umum untuk card responsif.",
        "Gunakan `min-width: 0` pada item yang berisi teks panjang agar konten tidak memaksa layout melebar dan merusak tampilan mobile.",
      ],
    },
    {
      title: "3.4) Pola Nyata Penggunaan Flexbox",
      paragraphs: [
        "Navbar: `display:flex`, `justify-content: space-between`, `align-items:center` untuk membagi area brand-menu-action secara cepat.",
        "Hero dua kolom: teks dan gambar disusun dengan flex lalu diubah menjadi kolom tunggal di mobile menggunakan media query.",
        "Deretan card produk: parent memakai `flex-wrap: wrap`, child memakai `flex: 1 1 220px` agar jumlah kolom menyesuaikan lebar layar.",
      ],
    },
    {
      title: "4) Responsive Design dan Breakpoint",
      paragraphs: [
        "Responsive design berarti layout beradaptasi terhadap berbagai ukuran layar tanpa mengorbankan keterbacaan. Fokus bukan sekadar 'muat', tetapi tetap nyaman digunakan.",
        "Gunakan media query untuk mengubah perilaku layout di ukuran tertentu. Contoh umum: hero yang awalnya `column` di mobile menjadi `row` di tablet/desktop.",
        "Tentukan breakpoint berdasarkan kebutuhan konten, bukan angka acak. Uji minimal di tiga skenario: mobile kecil, tablet, desktop.",
      ],
    },
    {
      title: "4.1) Strategi Menentukan Breakpoint",
      paragraphs: [
        "Mulai dari mobile default tanpa media query. Setelah layout terasa sempit, baru tambahkan breakpoint pertama (`min-width`) untuk memperbaiki susunan.",
        "Hindari terlalu banyak breakpoint. Umumnya cukup 2-3 titik penting jika struktur layout sejak awal sudah benar.",
        "Untuk bootcamp ini, baseline praktis: mobile (<768), tablet (>=768), desktop (>=1024), lalu sesuaikan jika konten butuh penyesuaian khusus.",
      ],
    },
    {
      title: "4.2) Kesalahan Umum Saat Belajar Flex dan Responsive",
      paragraphs: [
        "Mengatur lebar fixed terlalu besar pada card sehingga mobile overflow. Solusi: gunakan `flex-basis` + `max-width` seperlunya.",
        "Menggunakan `justify-content` untuk meratakan vertikal pada `row`. Solusi: pahami sumbu lalu pakai `align-items` jika perlu.",
        "Tidak mengaktifkan `flex-wrap` pada container card. Akibatnya item memaksa satu baris dan merusak layout kecil.",
        "Spacing tidak konsisten karena campur aduk margin antar komponen. Solusi: standarkan jarak dengan `gap` dan skala spacing tetap.",
      ],
    },
    {
      title: "5) Mobile-First sebagai Standar Kerja",
      paragraphs: [
        "Pendekatan mobile-first berarti style dasar ditulis untuk layar kecil terlebih dahulu, lalu ditingkatkan dengan `@media (min-width: ...)` untuk layar lebih besar.",
        "Keuntungan pendekatan ini: prioritas konten lebih jelas, CSS cenderung lebih ringkas, dan pengalaman pengguna mobile lebih terjamin sejak awal.",
      ],
    },
    {
      title: "6) Struktur Layout Landing Page yang Direkomendasikan",
      paragraphs: [
        "Untuk project assessment #1, gunakan struktur section sederhana namun kuat: `hero`, `fitur/keunggulan`, `produk`, `testimoni` (opsional), dan `kontak/CTA`.",
        "Pastikan setiap section punya tujuan jelas. Misalnya hero untuk value utama, fitur untuk alasan memilih brand, dan kontak untuk konversi.",
        "Jaga konsistensi lebar kontainer, skala heading, dan whitespace antar section agar halaman terlihat profesional.",
      ],
    },
    {
      title: "7) Checklist Evaluasi Diri Sebelum Submit",
      paragraphs: [
        "Cek apakah halaman bisa dibaca nyaman di layar ponsel tanpa zoom horizontal.",
        "Cek apakah navigasi/CTA mudah diklik dan tidak terlalu rapat.",
        "Cek apakah card/kolom turun baris dengan rapi saat ruang sempit.",
        "Cek apakah gambar tidak pecah atau meluber keluar container.",
        "Cek apakah tidak ada section yang terlihat 'menempel' karena spacing tidak konsisten.",
      ],
    },
    {
      title: "8) Kriteria Lulus Hari 4 (Assessment #1)",
      paragraphs: [
        "Peserta dinyatakan memenuhi target jika mampu menghasilkan landing page UMKM responsif dengan struktur section jelas, penggunaan Flexbox yang tepat, dan penyesuaian layout antar breakpoint.",
        "Penilaian utama menitikberatkan pada usability lintas perangkat, kerapian visual, dan konsistensi implementasi CSS layout.",
      ],
    },
  ],
};

function buildChapters(day: number, note: ModuleNote): MaterialChapter[] {
  const override = DAY_CHAPTERS[day];
  if (override) return override;

  return [
    {
      title: "Konsep Inti",
      paragraphs: [
        note.summary,
        `Pada Hari ${day}, fokus pembelajaran ada pada penguasaan fondasi sebelum lanjut ke sesi berikutnya.`,
      ],
    },
    {
      title: "Kenapa Materi Ini Penting",
      paragraphs: [
        "Topik ini dipakai terus di sesi lanjutan dan final project, jadi pahami konsep dasar sekaligus praktiknya.",
        "Setiap deliverable pada sesi ini akan menjadi bukti progres untuk proses penilaian mentor.",
      ],
    },
    {
      title: "Strategi Mengerjakan Praktik",
      paragraphs: [
        "Kerjakan dari versi paling sederhana dulu, lalu tambahkan fitur satu per satu.",
        "Biasakan commit progress kecil dan tulis catatan singkat apa yang sudah berhasil/masih error.",
      ],
    },
  ];
}

function buildStaticMaterials(): MaterialItem[] {
  return PROGRAM_SESSIONS.map((session) => {
    const note = MODULE_NOTES[session.day];
    const safeNote: ModuleNote = note ?? {
      title: session.moduleTitle,
      description: session.focus,
      summary: session.focus,
      key_topics: [session.focus],
      practice: "Praktik mengikuti arahan mentor.",
      assessment_note: session.assessment ? "Assessment session" : null,
    };

    return {
      id: `module-day-${session.day}`,
      title: safeNote.title,
      description: safeNote.description,
      summary: safeNote.summary,
      pdf_download_url: getMaterialPdfDownloadPath(session.day),
      key_topics: safeNote.key_topics,
      learning_objectives: DAY_LEARNING_OBJECTIVES[session.day] ?? ["Memahami materi inti sesi."],
      study_steps: DAY_STUDY_STEPS[session.day] ?? ["Ikuti penjelasan mentor", "Kerjakan praktik sesi"],
      practice: safeNote.practice,
      deliverables: DAY_DELIVERABLES[session.day] ?? ["Output tugas sesuai instruksi sesi"],
      assessment_note:
        safeNote.assessment_note ?? (session.assessment ? "Assessment session" : null),
      references: DAY_REFERENCES[session.day] ?? [],
      chapters: buildChapters(session.day, safeNote),
      code_examples: DAY_CODE_EXAMPLES[session.day] ?? [],
      common_errors: DAY_COMMON_ERRORS[session.day] ?? [],
      case_study: DAY_CASE_STUDY[session.day] ?? {
        title: "Studi Kasus Sesi",
        context: "Gunakan materi sesi ini untuk menyelesaikan kebutuhan UMKM sederhana.",
        tasks: ["Pahami kebutuhan", "Implementasi solusi", "Review hasil dengan mentor"],
        expected_outcome: "Output sesuai tujuan belajar sesi.",
      },
      mini_quiz: DAY_MINI_QUIZ[session.day] ?? [],
      session: {
        day_number: session.day,
        session_date: session.date,
        module_title: session.moduleTitle,
        phase: session.phase,
        is_assessment: session.assessment,
      },
    };
  });
}

function getTodayDateInJakarta() {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value ?? "1970";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

function isReleased(sessionDate: string, today: string) {
  return sessionDate <= today;
}

function applyFilters(items: MaterialItem[], filters: MaterialFilters = {}) {
  let result = items;

  if (filters.day) {
    result = result.filter((item) => item.session.day_number === filters.day);
  }

  if (filters.assessmentOnly) {
    result = result.filter((item) => item.session.is_assessment);
  }

  if (filters.q) {
    const needle = filters.q.toLowerCase();
    result = result.filter((item) => {
      const haystack = [
        item.title,
        item.description,
        item.summary,
        item.session.module_title,
        item.practice,
        ...item.learning_objectives,
        ...item.study_steps,
        ...item.deliverables,
        ...item.references.map((reference) => `${reference.label} ${reference.url}`),
        item.case_study.title,
        item.case_study.context,
        item.case_study.expected_outcome,
        ...item.case_study.tasks,
        ...item.mini_quiz.map((quiz) => `${quiz.question} ${quiz.answer_guide}`),
        ...item.key_topics,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }

  return result;
}

export async function getMaterialSessions() {
  return PROGRAM_SESSIONS.map((session) => ({
    id: `session-day-${session.day}`,
    day_number: session.day,
    session_date: session.date,
    module_title: session.moduleTitle,
    phase: session.phase,
    is_assessment: session.assessment,
  }));
}

export async function getPesertaMaterialSessions() {
  const today = getTodayDateInJakarta();
  return PROGRAM_SESSIONS.filter((session) => isReleased(session.date, today)).map((session) => ({
    id: `session-day-${session.day}`,
    day_number: session.day,
    session_date: session.date,
    module_title: session.moduleTitle,
    phase: session.phase,
    is_assessment: session.assessment,
  }));
}

export async function getMentorMaterials(filters: MaterialFilters = {}) {
  return applyFilters(buildStaticMaterials(), filters);
}

export async function getPesertaMaterials(filters: MaterialFilters = {}) {
  const today = getTodayDateInJakarta();
  const releasedOnly = buildStaticMaterials().filter((item) =>
    isReleased(item.session.session_date, today),
  );
  return applyFilters(releasedOnly, filters);
}

export async function getMentorMaterialByDay(day: number) {
  const materials = buildStaticMaterials();
  return materials.find((item) => item.session.day_number === day) ?? null;
}

export async function getPesertaMaterialByDay(day: number) {
  const today = getTodayDateInJakarta();
  const material = buildStaticMaterials().find((item) => item.session.day_number === day) ?? null;
  if (!material) return null;
  if (!isReleased(material.session.session_date, today)) return null;
  return material;
}
