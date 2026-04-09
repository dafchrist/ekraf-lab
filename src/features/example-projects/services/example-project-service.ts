export type ExampleProjectFile = {
  path: string;
  name: string;
  type: "file";
  language: "html" | "css" | "javascript" | "json" | "txt";
  content: string;
  description?: string;
  available_from_day?: number;
  available_until_day?: number;
};

export type ExampleProjectFolder = {
  path: string;
  name: string;
  type: "folder";
  children: Array<ExampleProjectFolder | ExampleProjectFile>;
};

export type ExampleProjectStep = {
  day: number;
  title: string;
  summary: string;
};

export type ExampleProject = {
  id: string;
  title: string;
  description: string;
  learning_notes: string[];
  teaching_steps: ExampleProjectStep[];
  root: ExampleProjectFolder;
};

function file(
  path: string,
  language: ExampleProjectFile["language"],
  content: string,
  description?: string,
): ExampleProjectFile {
  const parts = path.split("/");
  return {
    path,
    name: parts[parts.length - 1] ?? path,
    type: "file",
    language,
    content,
    description,
  };
}

function folder(path: string, children: Array<ExampleProjectFolder | ExampleProjectFile>): ExampleProjectFolder {
  const parts = path.split("/");
  return {
    path,
    name: parts[parts.length - 1] ?? path,
    type: "folder",
    children,
  };
}

function withDay<T extends ExampleProjectFile>(node: T, day: number, untilDay?: number): T {
  node.available_from_day = day;
  if (typeof untilDay === "number") {
    node.available_until_day = untilDay;
  }
  return node;
}

const EXAMPLE_PROJECT_FOUNDATION: ExampleProject = {
  id: "umkm-profile-starter",
  title: "Contoh Project UMKM (HTML + CSS + JS Dasar)",
  description:
    "Contoh struktur project untuk guide mentor dari awal sampai akhir sesi foundation/interactivity. Disusun bertahap per hari agar peserta memahami evolusi project, bukan hanya hasil akhirnya.",
  learning_notes: [
    "Tunjukkan progres file per hari: mulai HTML dulu, lalu CSS, lalu JS, lalu struktur komponen reusable.",
    "Halaman dibuat multi-page (`index`, `pages/produk`, `pages/kontak`) agar peserta memahami navigasi situs kecil.",
    "Header dan footer dibuat reusable melalui `scripts/components/layout.js` (render komponen ke semua halaman).",
    "Gunakan `scripts/data/` untuk memisahkan data dummy dari logika UI ketika masuk JavaScript.",
    "Struktur ini sengaja sederhana agar bisa diikuti peserta file-based sebelum masuk Git/final project.",
  ],
  teaching_steps: [
    { day: 1, title: "Hari 1 - Struktur HTML Dasar", summary: "Fokus ke kerangka HTML, semantic tags dasar, heading, paragraf, list, dan link antar halaman." },
    { day: 2, title: "Hari 2 - Form, Tabel, Multimedia", summary: "Lengkapi halaman produk/kontak dengan tabel produk, form pemesanan, gambar, dan struktur konten lebih realistis." },
    { day: 3, title: "Hari 3 - CSS Dasar", summary: "Hubungkan file CSS eksternal, buat reset sederhana, typography, warna, box model, dan komponen tombol/card." },
    { day: 4, title: "Hari 4 - Layout & Responsive", summary: "Tambahkan layout Flex/Grid, navbar, hero section, card grid, dan media query mobile-first sederhana." },
    { day: 5, title: "Hari 5 - JavaScript Dasar", summary: "Masuk JavaScript: data array produk, render DOM, event tombol, dan validasi submit sederhana." },
    { day: 8, title: "Hari 8 - Integrasi Mini Project", summary: "Struktur final contoh foundation/interactivity lengkap untuk referensi peserta sebelum masuk fase lanjutan." },
  ],
  root: folder("project-umkm-contoh", [
    withDay(
      file(
        "project-umkm-contoh/index.html",
        "html",
        `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Kopi Kampung Bojonegoro - Beranda</title>
    <link rel="stylesheet" href="./styles/reset.css" />
    <link rel="stylesheet" href="./styles/main.css" />
    <link rel="stylesheet" href="./styles/components.css" />
  </head>
  <body data-page="beranda">
    <div id="siteHeader"></div>

    <main>
      <section class="hero container">
        <div>
          <p class="eyebrow">UMKM Lokal Bojonegoro</p>
          <h1>Kopi fresh roast untuk rumah dan kantor</h1>
          <p class="lead">
            Ini adalah halaman beranda contoh project peserta. Struktur dibuat bertahap agar mudah
            dipelajari mulai dari HTML dasar sampai JavaScript interaktif.
          </p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="./pages/produk.html">Lihat Produk</a>
            <a class="btn btn-secondary" href="./pages/kontak.html">Hubungi Kami</a>
          </div>
        </div>
        <img
          src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=900&auto=format&fit=crop"
          alt="Cangkir kopi hitam di meja kayu"
        />
      </section>

      <section class="section container">
        <h2>Tentang Usaha</h2>
        <p>
          Kopi Kampung adalah UMKM kopi lokal dengan fokus roasting harian dan pengiriman cepat
          untuk pelanggan retail maupun kantor. File ini menjadi contoh halaman utama dengan konten
          ringkas, navigasi jelas, dan CTA menuju halaman lain.
        </p>
      </section>

      <section class="section container">
        <h2>Kenapa contoh project ini penting?</h2>
        <ul class="feature-list">
          <li>Peserta melihat struktur folder yang rapi sejak awal.</li>
          <li>Mentor bisa menunjukkan progres coding dari hari ke hari.</li>
          <li>Contoh multi-page membantu peserta memahami navigasi website.</li>
        </ul>
      </section>
    </main>

    <div id="siteFooter"></div>

    <script src="./scripts/components/layout.js"></script>
    <script src="./scripts/main.js"></script>
  </body>
</html>`,
        "Halaman beranda (entry point) yang menampilkan navigasi ke halaman produk dan kontak.",
      ),
      1,
    ),
    folder("project-umkm-contoh/pages", [
      withDay(
        file(
          "project-umkm-contoh/pages/produk.html",
          "html",
          `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Kopi Kampung Bojonegoro - Produk</title>
    <link rel="stylesheet" href="../styles/reset.css" />
    <link rel="stylesheet" href="../styles/main.css" />
    <link rel="stylesheet" href="../styles/components.css" />
  </head>
  <body data-page="produk">
    <div id="siteHeader"></div>

    <main>
      <section class="section container page-hero">
        <p class="eyebrow">Halaman Produk</p>
        <h1>Daftar Produk Kopi</h1>
        <p class="lead">
          Halaman ini menjadi contoh penggunaan tabel data, card produk, dan interaksi tombol untuk
          menampilkan/menyembunyikan harga menggunakan JavaScript.
        </p>
      </section>

      <section class="section container">
        <div class="section-head">
          <h2>Produk Unggulan</h2>
          <button id="toggleHarga" class="btn btn-secondary" type="button">Sembunyikan Harga</button>
        </div>
        <div id="productGrid" class="product-grid"></div>
      </section>

      <section class="section container">
        <h2>Tabel Ringkasan Produk</h2>
        <table class="product-table">
          <caption>Ringkasan produk kopi yang tersedia</caption>
          <thead>
            <tr>
              <th>Produk</th>
              <th>Ukuran</th>
              <th>Harga</th>
              <th>Karakter</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Robusta</td>
              <td>250 gr</td>
              <td>Rp28.000</td>
              <td>Bold, cocok kopi susu</td>
            </tr>
            <tr>
              <td>Arabika</td>
              <td>250 gr</td>
              <td>Rp35.000</td>
              <td>Fruity, acidity ringan</td>
            </tr>
            <tr>
              <td>Blend House</td>
              <td>250 gr</td>
              <td>Rp32.000</td>
              <td>Balanced untuk harian</td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>

    <div id="siteFooter"></div>

    <script src="../scripts/components/layout.js"></script>
    <script src="../scripts/data/products.js"></script>
    <script src="../scripts/main.js"></script>
  </body>
</html>`,
          "Halaman produk untuk contoh navigasi multi-page + tabel + card + interaksi JS.",
        ),
        2,
      ),
      withDay(
        file(
          "project-umkm-contoh/pages/kontak.html",
          "html",
          `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Kopi Kampung Bojonegoro - Kontak & Pemesanan</title>
    <link rel="stylesheet" href="../styles/reset.css" />
    <link rel="stylesheet" href="../styles/main.css" />
    <link rel="stylesheet" href="../styles/components.css" />
  </head>
  <body data-page="kontak">
    <div id="siteHeader"></div>

    <main>
      <section class="section container page-hero">
        <p class="eyebrow">Kontak & Pemesanan</p>
        <h1>Form Pemesanan Sederhana</h1>
        <p class="lead">
          Halaman ini menjadi contoh semantic form, label-input yang terhubung, dan konten multimedia.
        </p>
      </section>

      <section class="section container media-layout">
        <figure class="media-card">
          <img
            src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=900&auto=format&fit=crop"
            alt="Barista sedang menuang kopi di kedai"
          />
          <figcaption>Produksi harian di workshop Kopi Kampung.</figcaption>
        </figure>

        <form class="order-form">
          <label for="nama">Nama Lengkap</label>
          <input id="nama" type="text" placeholder="Nama pelanggan" required />

          <label for="wa">Nomor WhatsApp</label>
          <input id="wa" type="tel" placeholder="08xxxxxxxxxx" required />

          <label for="produkSelect">Pilih Produk</label>
          <select id="produkSelect" required>
            <option value="">-- pilih produk --</option>
            <option value="Robusta">Robusta</option>
            <option value="Arabika">Arabika</option>
            <option value="Blend House">Blend House</option>
          </select>

          <label for="jumlah">Jumlah Pack</label>
          <input id="jumlah" type="number" min="1" value="1" />

          <label for="catatan">Catatan</label>
          <textarea id="catatan" rows="4" placeholder="Contoh: giling halus"></textarea>

          <button class="btn btn-primary" type="submit">Kirim Permintaan</button>
        </form>
      </section>
    </main>

    <div id="siteFooter"></div>

    <script src="../scripts/components/layout.js"></script>
    <script src="../scripts/main.js"></script>
  </body>
</html>`,
          "Halaman kontak/pemesanan untuk menunjukkan form dan multimedia pada halaman terpisah.",
        ),
        2,
      ),
    ]),
    folder("project-umkm-contoh/styles", [
      withDay(
        file(
          "project-umkm-contoh/styles/reset.css",
          "css",
          `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

img {
  max-width: 100%;
  display: block;
}

button,
input,
select,
textarea {
  font: inherit;
}

a {
  color: inherit;
}`,
          "Reset dasar agar spacing dan box model lebih konsisten antar browser.",
        ),
        3,
      ),
      withDay(
        file(
          "project-umkm-contoh/styles/main.css",
          "css",
          `:root {
  --bg: #f6f8fb;
  --surface: #ffffff;
  --text: #162132;
  --muted: #536781;
  --brand: #1f5d9a;
  --brand-soft: #edf5ff;
  --border: #dbe5f1;
}

body {
  font-family: "Avenir Next", "Segoe UI", sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
}

.container {
  width: min(1080px, calc(100% - 2rem));
  margin-inline: auto;
}

.section {
  margin-top: 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 18px;
}

.section h1,
.section h2 {
  line-height: 1.2;
}

.section h2 {
  font-size: 1.25rem;
  margin-bottom: 8px;
}

.page-hero h1 {
  font-size: clamp(1.4rem, 3vw, 2rem);
}

.eyebrow {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--brand);
  font-weight: 700;
}

.lead {
  color: var(--muted);
  margin-top: 8px;
}

.feature-list {
  margin-left: 18px;
  display: grid;
  gap: 6px;
}

.site-footer {
  margin-top: 24px;
  padding: 18px 0 32px;
  color: var(--muted);
}`,
          "CSS utama: variabel warna, typography, spacing global, dan struktur section.",
        ),
        3,
      ),
      withDay(
        file(
          "project-umkm-contoh/styles/components.css",
          "css",
          `.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #e5ecf5;
}

.navbar {
  min-height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  font-size: 1.05rem;
  color: #143f67;
}

.nav-list {
  list-style: none;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.nav-list a {
  color: #36527a;
  text-decoration: none;
  padding: 6px 8px;
  border-radius: 8px;
}

.nav-list a[aria-current="page"] {
  background: #edf5ff;
  color: #143f67;
  font-weight: 700;
}

.hero {
  margin-top: 16px;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 16px;
  align-items: center;
  background: #fff;
  border: 1px solid #dbe5f1;
  border-radius: 18px;
  padding: 20px;
}

.hero-actions {
  margin-top: 12px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 1px solid transparent;
  padding: 10px 12px;
  cursor: pointer;
  text-decoration: none;
}

.btn-primary {
  background: #1f5d9a;
  color: #fff;
}

.btn-secondary {
  background: #edf5ff;
  color: #1f5d9a;
  border-color: #cfe0f5;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.product-grid {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.product-card {
  border: 1px solid #dbe5f1;
  border-radius: 14px;
  padding: 12px;
  background: #fff;
}

.product-card h3 {
  font-size: 1rem;
}

.product-card p {
  color: #536781;
  margin-top: 4px;
}

.product-card .price {
  margin-top: 6px;
  font-weight: 700;
  color: #143f67;
}

.product-table {
  margin-top: 10px;
  width: 100%;
  border-collapse: collapse;
}

.product-table th,
.product-table td {
  border: 1px solid #dbe5f1;
  padding: 8px 10px;
  text-align: left;
}

.media-layout {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 14px;
  align-items: start;
}

.media-card {
  border: 1px solid #dbe5f1;
  border-radius: 14px;
  overflow: hidden;
  background: #fff;
}

.media-card figcaption {
  padding: 10px 12px;
  color: #536781;
  font-size: 0.9rem;
}

.order-form {
  display: grid;
  gap: 8px;
}

.order-form input,
.order-form select,
.order-form textarea {
  border: 1px solid #cfe0f5;
  border-radius: 10px;
  padding: 10px;
}

.site-footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.site-footer-links {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.site-footer-links a {
  color: #36527a;
  text-decoration: none;
}

@media (max-width: 900px) {
  .hero,
  .media-layout {
    grid-template-columns: 1fr;
  }

  .product-grid {
    grid-template-columns: 1fr;
  }
}`,
          "Komponen UI reusable: navbar, hero, card, table, form, footer links, dan responsive layout.",
        ),
        4,
      ),
    ]),
    folder("project-umkm-contoh/scripts", [
      folder("project-umkm-contoh/scripts/components", [
        withDay(
          file(
            "project-umkm-contoh/scripts/components/layout.js",
            "javascript",
            `function getBasePath() {
  const isPagesDirectory = window.location.pathname.includes("/pages/");
  return isPagesDirectory ? "../" : "./";
}

function createHeader(currentPage) {
  const base = getBasePath();
  const navItems = [
    { key: "beranda", label: "Beranda", href: \`\${base}index.html\` },
    { key: "produk", label: "Produk", href: \`\${base}pages/produk.html\` },
    { key: "kontak", label: "Kontak", href: \`\${base}pages/kontak.html\` }
  ];

  const navLinks = navItems
    .map((item) => {
      const isActive = item.key === currentPage;
      return \`<li><a href="\${item.href}" \${isActive ? 'aria-current="page"' : ""}>\${item.label}</a></li>\`;
    })
    .join("");

  return \`
    <header class="site-header">
      <div class="container navbar">
        <strong class="brand">Kopi Kampung</strong>
        <nav aria-label="Navigasi utama">
          <ul class="nav-list">\${navLinks}</ul>
        </nav>
      </div>
    </header>
  \`;
}

function createFooter() {
  const base = getBasePath();
  return \`
    <footer class="site-footer">
      <div class="container site-footer-inner">
        <p>&copy; 2026 Kopi Kampung Bojonegoro</p>
        <div class="site-footer-links">
          <a href="\${base}index.html">Beranda</a>
          <a href="\${base}pages/produk.html">Produk</a>
          <a href="\${base}pages/kontak.html">Kontak</a>
        </div>
      </div>
    </footer>
  \`;
}

function renderSharedLayout() {
  const currentPage = document.body.dataset.page || "beranda";
  const headerMount = document.querySelector("#siteHeader");
  const footerMount = document.querySelector("#siteFooter");

  if (headerMount) headerMount.innerHTML = createHeader(currentPage);
  if (footerMount) footerMount.innerHTML = createFooter();
}

renderSharedLayout();`,
            "Komponen reusable untuk header/navbar dan footer. Semua halaman tinggal import file ini.",
          ),
          4,
        ),
      ]),
      withDay(
        file(
          "project-umkm-contoh/scripts/main.js",
          "javascript",
          `const productGrid = document.querySelector("#productGrid");
const toggleHargaButton = document.querySelector("#toggleHarga");

let showPrice = true;

function formatPriceText(item) {
  return showPrice ? item.price : "Harga disembunyikan";
}

function renderProducts() {
  if (!productGrid || !window.PRODUCTS) return;

  productGrid.innerHTML = "";
  window.PRODUCTS.forEach((item) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const desc = document.createElement("p");
    desc.textContent = item.description;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = formatPriceText(item);

    card.append(title, desc, price);
    productGrid.append(card);
  });
}

toggleHargaButton?.addEventListener("click", () => {
  showPrice = !showPrice;
  toggleHargaButton.textContent = showPrice ? "Sembunyikan Harga" : "Tampilkan Harga";
  renderProducts();
});

document.querySelector(".order-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  alert("Contoh submit form: integrasi backend/WhatsApp dilakukan di tahap lanjut.");
});

renderProducts();`,
          "JavaScript utama untuk interaksi halaman produk dan submit form contoh.",
        ),
        5,
      ),
      folder("project-umkm-contoh/scripts/data", [
        withDay(
          file(
            "project-umkm-contoh/scripts/data/products.js",
            "javascript",
            `window.PRODUCTS = [
  {
    name: "Robusta",
    description: "Karakter kuat, cocok untuk kopi susu.",
    price: "Rp28.000 / 250 gr"
  },
  {
    name: "Arabika",
    description: "Aroma fruity dan acidity ringan.",
    price: "Rp35.000 / 250 gr"
  },
  {
    name: "Blend House",
    description: "Campuran balanced untuk harian.",
    price: "Rp32.000 / 250 gr"
  }
];`,
            "Contoh pemisahan data sederhana agar mentor bisa menunjukkan struktur JS yang lebih rapi.",
          ),
          5,
        ),
      ]),
    ]),
    folder("project-umkm-contoh/docs", [
      withDay(
        file(
          "project-umkm-contoh/docs/README.txt",
          "txt",
          `Panduan Mentor (Step-by-Step):

Hari 1:
- Fokus ke struktur HTML dasar dan link antar halaman.
- Tunjukkan perbedaan beranda, produk, dan kontak secara konten.

Hari 2:
- Lengkapi tabel produk, multimedia, dan form pemesanan.
- Bahas semantic HTML dan atribut label/input.

Hari 3:
- Sambungkan CSS eksternal: reset.css, main.css, components.css.
- Bahas selector class, typography, spacing, dan box model.

Hari 4:
- Bahas layout navbar, hero, grid produk, media-layout.
- Jelaskan responsive dengan media query.
- Tunjukkan header/footer reusable via scripts/components/layout.js.

Hari 5:
- Jelaskan products.js (data) dan main.js (logic UI).
- Tunjukkan event click, render DOM, dan submit form dummy.

Tujuan:
Peserta tidak hanya melihat hasil jadi, tetapi memahami tahapan membangun project yang terstruktur.`,
          "Catatan mentor untuk menjelaskan progres file berdasarkan hari pembelajaran.",
        ),
        1,
      ),
    ]),
  ]),
};

const EXAMPLE_PROJECT_FINAL: ExampleProject = {
  id: "final-project-nextjs-supabase",
  title: "Contoh Final Project (Next.js + Supabase App Router)",
  description:
    "Contoh struktur project yang lebih mendekati tahap akhir bootcamp: folder app, feature modules, lib helpers, dan pemisahan concern untuk scaling project.",
  learning_notes: [
    "Pisahkan route (`app/`) dan business logic (`features/`).",
    "Simpan helper reusable di `lib/` untuk env, client, dan util umum.",
    "Pakai naming konsisten per feature: `actions`, `services`, `components`.",
    "Jaga file page tetap tipis, logika data ambil di service/action.",
    "Struktur ini cocok dijadikan target kualitas final project peserta.",
  ],
  teaching_steps: [
    { day: 13, title: "Hari 13 - Struktur Final Project", summary: "Pengenalan struktur folder, route App Router, feature modules, dan design target final project." },
    { day: 14, title: "Hari 14 - Implementasi Halaman", summary: "Susun route dan komponen feature untuk home/produk serta struktur codebase yang konsisten." },
    { day: 15, title: "Hari 15 - Integrasi Data", summary: "Service layer, helper Supabase, dan alur query data yang rapi." },
    { day: 16, title: "Hari 16 - Review & Presentasi", summary: "Cek konsistensi struktur, dokumentasi, dan kesiapan demo final." },
  ],
  root: folder("ekraf-lab-final-example", [
    withDay(
      file(
      "ekraf-lab-final-example/package.json",
      "json",
      `{
  "name": "umkm-final-project",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}`,
      "Contoh package minimal untuk project Next.js final.",
    ), 13),
    folder("ekraf-lab-final-example/src", [
      folder("ekraf-lab-final-example/src/app", [
        withDay(file(
          "ekraf-lab-final-example/src/app/layout.tsx",
          "javascript",
          `import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}`,
          "Root layout App Router: tempat global style dan wrapper utama.",
        ), 13),
        withDay(file(
          "ekraf-lab-final-example/src/app/page.tsx",
          "javascript",
          `import { HeroSection } from "@/features/home/components/hero-section";
import { ProductSection } from "@/features/products/components/product-section";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <ProductSection />
    </main>
  );
}`,
          "Halaman utama tetap tipis, hanya menyusun komponen feature.",
        ), 14),
        withDay(file(
          "ekraf-lab-final-example/src/app/globals.css",
          "css",
          `:root {
  --bg: #f6f8fb;
  --text: #162132;
  --brand: #1f5d9a;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: "Avenir Next", sans-serif;
}`,
          "Global style dan design tokens sederhana.",
        ), 14),
      ]),
      folder("ekraf-lab-final-example/src/features", [
        folder("ekraf-lab-final-example/src/features/home/components", [
          withDay(file(
            "ekraf-lab-final-example/src/features/home/components/hero-section.tsx",
            "javascript",
            `export function HeroSection() {
  return (
    <section>
      <h1>Website UMKM Modern</h1>
      <p>Contoh struktur final project yang modular dan mudah dikembangkan.</p>
    </section>
  );
}`,
            "Komponen feature terpisah agar mudah reuse/test.",
          ), 14),
        ]),
        folder("ekraf-lab-final-example/src/features/products/components", [
          withDay(file(
            "ekraf-lab-final-example/src/features/products/components/product-section.tsx",
            "javascript",
            `import { getFeaturedProducts } from "../services/product-service";

export async function ProductSection() {
  const products = await getFeaturedProducts();

  return (
    <section>
      <h2>Produk</h2>
      <ul>
        {products.map((item) => (
          <li key={item.id}>{item.name} - Rp{item.price}</li>
        ))}
      </ul>
    </section>
  );
}`,
            "Contoh server component yang mengambil data via service.",
          ), 14),
        ]),
        folder("ekraf-lab-final-example/src/features/products/services", [
          withDay(file(
            "ekraf-lab-final-example/src/features/products/services/product-service.ts",
            "javascript",
            `import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getFeaturedProducts() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, price")
    .eq("is_featured", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}`,
            "Service layer untuk query data: page/component tidak langsung query mentah jika bisa dipisahkan.",
          ), 15),
        ]),
      ]),
      folder("ekraf-lab-final-example/src/lib/supabase", [
        withDay(file(
          "ekraf-lab-final-example/src/lib/supabase/server.ts",
          "javascript",
          `import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => {}
      }
    }
  );
}`,
          "Helper Supabase server agar dipakai konsisten di seluruh feature.",
        ), 15),
      ]),
    ]),
    folder("ekraf-lab-final-example/docs", [
      withDay(file(
        "ekraf-lab-final-example/docs/MENTOR_GUIDE.txt",
        "txt",
        `Gunakan contoh ini saat sesi akhir:

1. Jelaskan pemisahan route vs feature.
2. Tunjukkan alur data: page -> component -> service.
3. Tunjukkan helper Supabase tersentral.
4. Jelaskan kenapa struktur ini memudahkan maintenance.

Tujuan:
Peserta memahami bahwa final project bukan hanya "jalan", tapi juga terstruktur.`,
        "Guide mentor untuk menjelaskan struktur final project modular.",
      ), 13),
    ]),
  ]),
};

const EXAMPLE_PROJECTS: ExampleProject[] = [EXAMPLE_PROJECT_FOUNDATION, EXAMPLE_PROJECT_FINAL];

function flattenFiles(node: ExampleProjectFolder | ExampleProjectFile): ExampleProjectFile[] {
  if (node.type === "file") return [node];
  return node.children.flatMap((child) => flattenFiles(child));
}

function isFileVisibleOnDay(fileNode: ExampleProjectFile, day?: number) {
  if (!day) return true;
  const fromDay = fileNode.available_from_day ?? 1;
  const untilDay = fileNode.available_until_day;
  if (day < fromDay) return false;
  if (typeof untilDay === "number" && day > untilDay) return false;
  return true;
}

export function listMentorExampleProjects() {
  return EXAMPLE_PROJECTS;
}

export function getMentorExampleProject(projectId?: string) {
  if (!projectId) return EXAMPLE_PROJECTS[0];
  return EXAMPLE_PROJECTS.find((project) => project.id === projectId) ?? EXAMPLE_PROJECTS[0];
}

export function getMentorExampleProjectStep(projectId: string, day?: number) {
  const project = getMentorExampleProject(projectId);
  if (!day) return null;
  return project.teaching_steps.find((step) => step.day === day) ?? null;
}

export function listMentorExampleFiles(projectId?: string) {
  return flattenFiles(getMentorExampleProject(projectId).root);
}

export function listMentorExampleFilesVisibleByDay(projectId?: string, day?: number) {
  return listMentorExampleFiles(projectId).filter((fileNode) => isFileVisibleOnDay(fileNode, day));
}

export function getMentorExampleFileByPath(path: string, projectId?: string) {
  const normalized = path.trim();
  return listMentorExampleFiles(projectId).find((fileNode) => fileNode.path === normalized) ?? null;
}

export function getMentorExampleFileByPathVisibleByDay(path: string, projectId?: string, day?: number) {
  const fileNode = getMentorExampleFileByPath(path, projectId);
  if (!fileNode) return null;
  return isFileVisibleOnDay(fileNode, day) ? fileNode : null;
}

export function getMentorExampleDownloadFiles(projectId?: string, day?: number) {
  return listMentorExampleFilesVisibleByDay(projectId, day).map((fileNode) => ({
    path: fileNode.path,
    content: fileNode.content,
  }));
}

export function isMentorExampleFileNewOnDay(fileNode: ExampleProjectFile, day?: number) {
  if (!day) return false;
  return (fileNode.available_from_day ?? 1) === day;
}

export function getMentorExampleStepNewFiles(projectId?: string, day?: number) {
  if (!day) return [];
  return listMentorExampleFilesVisibleByDay(projectId, day).filter((fileNode) =>
    isMentorExampleFileNewOnDay(fileNode, day),
  );
}

export function buildMentorExampleStepReadme(projectId?: string, day?: number) {
  const project = getMentorExampleProject(projectId);
  if (!day) return null;

  const step = getMentorExampleProjectStep(project.id, day);
  const visibleFiles = listMentorExampleFilesVisibleByDay(project.id, day);
  const newFiles = getMentorExampleStepNewFiles(project.id, day);

  const lines = [
    `# ${project.title} - Hari ${day}`,
    "",
    step?.title ?? `Mode Hari ${day}`,
    "",
    step?.summary ?? "Panduan tahap pengembangan contoh project untuk sesi hari ini.",
    "",
    "## Cara Pakai Template",
    "1. Buka file `index.html` di browser (atau halaman lain di folder `pages/`).",
    "2. Gunakan file yang tersedia sebagai baseline materi sampai hari ini.",
    "3. File yang belum muncul berarti sengaja disimpan untuk sesi berikutnya.",
    "",
    `## Ringkasan File (tersedia sampai hari ${day})`,
    `Total file: ${visibleFiles.length}`,
    "",
    "## File Baru Hari Ini",
  ];

  if (newFiles.length === 0) {
    lines.push("- Tidak ada file baru (hari ini fokus penyempurnaan/penjelasan).");
  } else {
    for (const fileNode of newFiles) {
      lines.push(`- \`${fileNode.path}\` (${fileNode.language})`);
      if (fileNode.description) {
        lines.push(`  ${fileNode.description}`);
      }
    }
  }

  lines.push("", "## Catatan Mentor", ...project.learning_notes.map((note) => `- ${note}`), "");

  return {
    path: `${project.root.path}/docs/README-HARI-${day}.txt`,
    content: lines.join("\n"),
  };
}
