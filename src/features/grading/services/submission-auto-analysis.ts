import type { SubmissionViewerData, ViewerFileEntry } from "@/features/assignments/services/submission-viewer-service";

export type SubmissionAnalysisCheck = {
  key: string;
  rubricKey: string;
  label: string;
  passed: boolean;
  weight: number;
  detail: string;
  evidencePaths: string[];
  evidenceSnippets: string[];
  confidence: number;
};

export type SubmissionAnalysisResult = {
  day: number | null;
  score: number;
  summary: string;
  checks: SubmissionAnalysisCheck[];
  rubricScores: Array<{
    rubricKey: string;
    label: string;
    weight: number;
    score: number;
    passedChecks: number;
    totalChecks: number;
    status: "baik" | "cukup" | "perlu-perbaikan";
    recommendation: string;
    evidencePaths: string[];
    confidence: number;
  }>;
  recommendations: string[];
};

function clamp(n: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, n));
}

function textEntries(entries: ViewerFileEntry[], ext: string[]) {
  return entries.filter((entry) => entry.isText && ext.includes(entry.extension) && entry.textContent);
}

function findSnippet(text: string, pattern: RegExp) {
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    if (pattern.test(line)) {
      return line.trim().slice(0, 220);
    }
  }
  return null;
}

function hasInEntries(entries: ViewerFileEntry[], pattern: RegExp) {
  const matched: string[] = [];
  const snippets: string[] = [];

  for (const entry of entries) {
    const text = entry.textContent ?? "";
    if (!pattern.test(text)) continue;
    matched.push(entry.path);
    const snippet = findSnippet(text, pattern);
    if (snippet) {
      snippets.push(`${entry.path}: ${snippet}`);
    }
  }
  return {
    passed: matched.length > 0,
    matched,
    snippets,
  };
}

function addCheck(
  checks: SubmissionAnalysisCheck[],
  input: Omit<SubmissionAnalysisCheck, "passed" | "evidencePaths" | "evidenceSnippets" | "confidence"> & {
    matchedPaths: string[];
    matchedSnippets?: string[];
  },
) {
  const passed = input.matchedPaths.length > 0;
  checks.push({
    key: input.key,
    rubricKey: input.rubricKey,
    label: input.label,
    weight: input.weight,
    detail: input.detail,
    passed,
    evidencePaths: input.matchedPaths,
    evidenceSnippets: input.matchedSnippets ?? [],
    confidence: passed ? 90 : 35,
  });
}

function analyzeDay1(entries: ViewerFileEntry[]) {
  const htmlEntries = textEntries(entries, ["html", "htm"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const doctype = hasInEntries(htmlEntries, /<!doctype html>/i);
  const body = hasInEntries(htmlEntries, /<body[\s>]/i);
  addCheck(checks, {
    key: "html_document",
    rubricKey: "structure_semantic",
    label: "Struktur dokumen HTML",
    weight: 40,
    detail: "Dokumen memiliki doctype dan body.",
    matchedPaths: doctype.passed && body.passed ? [...new Set([...doctype.matched, ...body.matched])] : [],
    matchedSnippets: [...doctype.snippets, ...body.snippets],
  });

  const content = [
    hasInEntries(htmlEntries, /<h1[\s>]/i),
    hasInEntries(htmlEntries, /<img[\s>]/i),
    hasInEntries(htmlEntries, /<a[\s>]/i),
    hasInEntries(htmlEntries, /<(ul|ol)[\s>]/i),
  ];
  const contentPaths = [...new Set(content.flatMap((item) => item.matched))];
  addCheck(checks, {
    key: "content_completeness",
    rubricKey: "content_completeness",
    label: "Kelengkapan konten dasar",
    weight: 35,
    detail: "Ada heading, gambar, tautan, dan list.",
    matchedPaths: contentPaths.length >= 3 ? contentPaths : [],
    matchedSnippets: content.flatMap((item) => item.snippets),
  });

  const head = hasInEntries(htmlEntries, /<head[\s>]/i);
  const title = hasInEntries(htmlEntries, /<title>[\s\S]*?<\/title>/i);
  addCheck(checks, {
    key: "readability",
    rubricKey: "readability_documentation",
    label: "Kerapian dokumen dasar",
    weight: 25,
    detail: "Head dan title terdeteksi sehingga struktur dokumen lebih rapi.",
    matchedPaths: head.passed && title.passed ? [...new Set([...head.matched, ...title.matched])] : [],
    matchedSnippets: [...head.snippets, ...title.snippets],
  });

  return checks;
}

function analyzeDay2(entries: ViewerFileEntry[]) {
  const htmlEntries = textEntries(entries, ["html", "htm"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const semantic = hasInEntries(htmlEntries, /<(main|section|header|footer|article|figure)[\s>]/i);
  addCheck(checks, {
    key: "semantic_structure",
    rubricKey: "semantic_structure",
    label: "Struktur & semantic HTML",
    weight: 25,
    detail: "Tag semantik utama terdeteksi.",
    matchedPaths: semantic.matched,
    matchedSnippets: semantic.snippets,
  });

  const form = hasInEntries(htmlEntries, /<form[\s>]/i);
  const label = hasInEntries(htmlEntries, /<label[\s>]/i);
  const fields = hasInEntries(htmlEntries, /<(input|select|textarea)[\s>]/i);
  addCheck(checks, {
    key: "form_accessibility",
    rubricKey: "form_accessibility",
    label: "Form & aksesibilitas dasar",
    weight: 25,
    detail: "Form, label, dan field input terdeteksi.",
    matchedPaths: form.passed && label.passed && fields.passed ? [...new Set([...form.matched, ...label.matched, ...fields.matched])] : [],
    matchedSnippets: [...form.snippets, ...label.snippets, ...fields.snippets],
  });

  const table = hasInEntries(htmlEntries, /<table[\s>]/i);
  const tableCells = hasInEntries(htmlEntries, /<(th|td)[\s>]/i);
  addCheck(checks, {
    key: "table_data_quality",
    rubricKey: "table_data_quality",
    label: "Tabel data produk",
    weight: 20,
    detail: "Table, th, dan td terdeteksi.",
    matchedPaths: table.passed && tableCells.passed ? [...new Set([...table.matched, ...tableCells.matched])] : [],
    matchedSnippets: [...table.snippets, ...tableCells.snippets],
  });

  const media = hasInEntries(htmlEntries, /<img[\s>][^>]*alt=/i);
  addCheck(checks, {
    key: "media_content_completeness",
    rubricKey: "media_content_completeness",
    label: "Multimedia & kelengkapan konten",
    weight: 15,
    detail: "Gambar dengan atribut alt terdeteksi.",
    matchedPaths: media.matched,
    matchedSnippets: media.snippets,
  });

  addCheck(checks, {
    key: "readability_cleanliness",
    rubricKey: "readability_cleanliness",
    label: "Kerapian penulisan HTML",
    weight: 15,
    detail: "Minimal satu file HTML terbaca dan bisa dianalisis.",
    matchedPaths: htmlEntries.map((entry) => entry.path),
    matchedSnippets: htmlEntries.slice(0, 2).map((entry) => `${entry.path}: file HTML terbaca`),
  });

  return checks;
}

function analyzeDay3(entries: ViewerFileEntry[]) {
  const htmlEntries = textEntries(entries, ["html", "htm"]);
  const cssEntries = textEntries(entries, ["css"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const cssLink = hasInEntries(htmlEntries, /<link[^>]*rel=["']stylesheet["']/i);
  addCheck(checks, {
    key: "css_structure_linking",
    rubricKey: "css_structure_linking",
    label: "Pemisahan HTML & CSS",
    weight: 20,
    detail: "File CSS ada dan dipanggil dari HTML.",
    matchedPaths: cssEntries.length > 0 && cssLink.passed ? [...new Set([...cssEntries.map((entry) => entry.path), ...cssLink.matched])] : [],
    matchedSnippets: [...cssEntries.slice(0, 2).map((entry) => `${entry.path}: file CSS terdeteksi`), ...cssLink.snippets],
  });

  const selector = hasInEntries(cssEntries, /\.[a-z0-9_-]+\s*\{/i);
  addCheck(checks, {
    key: "selector_accuracy",
    rubricKey: "selector_accuracy",
    label: "Ketepatan selector CSS",
    weight: 20,
    detail: "Selector class terdeteksi di file CSS.",
    matchedPaths: selector.matched,
    matchedSnippets: selector.snippets,
  });

  const typography = hasInEntries(cssEntries, /(font-size|font-family|line-height|font-weight)\s*:/i);
  addCheck(checks, {
    key: "typography_visual_hierarchy",
    rubricKey: "typography_visual_hierarchy",
    label: "Typography & hierarki visual",
    weight: 20,
    detail: "Properti typography dasar terdeteksi.",
    matchedPaths: typography.matched,
    matchedSnippets: typography.snippets,
  });

  const boxModel = hasInEntries(cssEntries, /(margin|padding|border|border-radius)\s*:/i);
  addCheck(checks, {
    key: "box_model_spacing",
    rubricKey: "box_model_spacing",
    label: "Box model & spacing",
    weight: 25,
    detail: "Margin, padding, atau border terdeteksi.",
    matchedPaths: boxModel.matched,
    matchedSnippets: boxModel.snippets,
  });

  const ui = hasInEntries(cssEntries, /(:root|color\s*:|background\s*:)/i);
  addCheck(checks, {
    key: "ui_cleanliness_consistency",
    rubricKey: "ui_cleanliness_consistency",
    label: "Kerapian UI & konsistensi styling",
    weight: 15,
    detail: "Variabel/warna dasar terdeteksi.",
    matchedPaths: ui.matched,
    matchedSnippets: ui.snippets,
  });

  return checks;
}

function analyzeDay4(entries: ViewerFileEntry[]) {
  const cssEntries = textEntries(entries, ["css"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const layout = hasInEntries(cssEntries, /display\s*:\s*(flex|grid)/i);
  addCheck(checks, {
    key: "layout_structure",
    rubricKey: "layout_structure",
    label: "Struktur layout utama",
    weight: 20,
    detail: "Layout menggunakan flex atau grid.",
    matchedPaths: layout.matched,
    matchedSnippets: layout.snippets,
  });

  const flex = hasInEntries(cssEntries, /display\s*:\s*flex/i);
  const flexDetail = hasInEntries(cssEntries, /(justify-content|align-items|gap|flex-wrap)\s*:/i);
  addCheck(checks, {
    key: "flexbox_implementation",
    rubricKey: "flexbox_implementation",
    label: "Implementasi Flexbox",
    weight: 25,
    detail: "Flexbox dan properti align/gap terdeteksi.",
    matchedPaths: flex.passed && flexDetail.passed ? [...new Set([...flex.matched, ...flexDetail.matched])] : [],
    matchedSnippets: [...flex.snippets, ...flexDetail.snippets],
  });

  const responsive = hasInEntries(cssEntries, /@media[^{]*\(/i);
  addCheck(checks, {
    key: "responsive_design",
    rubricKey: "responsive_design",
    label: "Responsive design",
    weight: 25,
    detail: "Media query terdeteksi.",
    matchedPaths: responsive.matched,
    matchedSnippets: responsive.snippets,
  });

  const hierarchy = hasInEntries(cssEntries, /\.(btn|hero|navbar|card|section)[a-z0-9_-]*\s*\{/i);
  addCheck(checks, {
    key: "visual_hierarchy_consistency",
    rubricKey: "visual_hierarchy_consistency",
    label: "Hierarki visual & konsistensi UI",
    weight: 15,
    detail: "Class komponen UI utama terdeteksi.",
    matchedPaths: hierarchy.matched,
    matchedSnippets: hierarchy.snippets,
  });

  addCheck(checks, {
    key: "cleanliness_submission_quality",
    rubricKey: "cleanliness_submission_quality",
    label: "Kerapian file & kualitas submission",
    weight: 15,
    detail: "Ada file CSS/HTML yang bisa diproses untuk review.",
    matchedPaths: entries.filter((entry) => ["css", "html", "htm"].includes(entry.extension)).map((entry) => entry.path),
    matchedSnippets: entries
      .filter((entry) => ["css", "html", "htm"].includes(entry.extension))
      .slice(0, 2)
      .map((entry) => `${entry.path}: file dapat direview`),
  });

  return checks;
}

function analyzeDay5(entries: ViewerFileEntry[]) {
  const htmlEntries = textEntries(entries, ["html", "htm"]);
  const jsEntries = textEntries(entries, ["js", "mjs"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const scriptLink = hasInEntries(htmlEntries, /<script[^>]*src=/i);
  addCheck(checks, {
    key: "js_file_structure",
    rubricKey: "js_file_structure",
    label: "Struktur file JavaScript",
    weight: 20,
    detail: "File JS ada dan dipanggil dari HTML.",
    matchedPaths: jsEntries.length > 0 && scriptLink.passed ? [...new Set([...jsEntries.map((entry) => entry.path), ...scriptLink.matched])] : [],
    matchedSnippets: [...jsEntries.slice(0, 2).map((entry) => `${entry.path}: file JavaScript terdeteksi`), ...scriptLink.snippets],
  });

  const variable = hasInEntries(jsEntries, /\b(const|let|var)\b/i);
  const condition = hasInEntries(jsEntries, /\bif\s*\(/i);
  addCheck(checks, {
    key: "variables_and_logic",
    rubricKey: "variables_and_logic",
    label: "Variabel & logika dasar",
    weight: 25,
    detail: "Variabel dan kondisi if terdeteksi.",
    matchedPaths: variable.passed && condition.passed ? [...new Set([...variable.matched, ...condition.matched])] : [],
    matchedSnippets: [...variable.snippets, ...condition.snippets],
  });

  const event = hasInEntries(jsEntries, /addEventListener\s*\(/i);
  addCheck(checks, {
    key: "event_dom_interaction",
    rubricKey: "event_dom_interaction",
    label: "Event & interaksi DOM",
    weight: 25,
    detail: "Event listener terdeteksi.",
    matchedPaths: event.matched,
    matchedSnippets: event.snippets,
  });

  const feedback = hasInEntries(jsEntries, /(textContent|classList|alert\s*\(|preventDefault\s*\()/i);
  addCheck(checks, {
    key: "ux_feedback",
    rubricKey: "ux_feedback",
    label: "Respons interaksi & UX sederhana",
    weight: 15,
    detail: "Feedback ke user terdeteksi melalui DOM/alert/form handling.",
    matchedPaths: feedback.matched,
    matchedSnippets: feedback.snippets,
  });

  addCheck(checks, {
    key: "readability_code_quality",
    rubricKey: "readability_code_quality",
    label: "Kerapian kode & konsistensi implementasi",
    weight: 15,
    detail: "Ada file JS tekstual yang bisa direview langsung.",
    matchedPaths: jsEntries.map((entry) => entry.path),
    matchedSnippets: jsEntries.slice(0, 2).map((entry) => `${entry.path}: file JS terbaca`),
  });

  return checks;
}

function analyzeDay6(entries: ViewerFileEntry[]) {
  const jsEntries = textEntries(entries, ["js", "mjs"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const dataStructure = hasInEntries(jsEntries, /(\[[\s\S]*\{[\s\S]*\}]|const\s+\w+\s*=\s*\[)/i);
  addCheck(checks, {
    key: "data_structure_readiness",
    rubricKey: "data_structure_readiness",
    label: "Struktur data & kerapian variabel",
    weight: 20,
    detail: "Array atau array of object terdeteksi.",
    matchedPaths: dataStructure.matched,
    matchedSnippets: dataStructure.snippets,
  });

  const loop = hasInEntries(jsEntries, /\b(for\s*\(|for\s*\([^)]*\sof\s|while\s*\()/i);
  addCheck(checks, {
    key: "loop_usage_accuracy",
    rubricKey: "loop_usage_accuracy",
    label: "Ketepatan penggunaan loop",
    weight: 20,
    detail: "Loop dasar terdeteksi.",
    matchedPaths: loop.matched,
    matchedSnippets: loop.snippets,
  });

  const functionDecl = hasInEntries(jsEntries, /(\bfunction\s+\w+\s*\(|\bconst\s+\w+\s*=\s*\([^)]*\)\s*=>)/i);
  addCheck(checks, {
    key: "function_modularity",
    rubricKey: "function_modularity",
    label: "Function & modularitas logika",
    weight: 25,
    detail: "Function atau arrow function terdeteksi.",
    matchedPaths: functionDecl.matched,
    matchedSnippets: functionDecl.snippets,
  });

  const arrayMethod = hasInEntries(jsEntries, /\.(forEach|map|filter|find)\s*\(/i);
  addCheck(checks, {
    key: "array_method_application",
    rubricKey: "array_method_application",
    label: "Penerapan array method",
    weight: 20,
    detail: "Array method utama terdeteksi.",
    matchedPaths: arrayMethod.matched,
    matchedSnippets: arrayMethod.snippets,
  });

  addCheck(checks, {
    key: "output_readability",
    rubricKey: "output_readability",
    label: "Output & keterbacaan kode",
    weight: 15,
    detail: "Ada file JS yang bisa direview dan hasil logika berpotensi terlihat.",
    matchedPaths: jsEntries.map((entry) => entry.path),
    matchedSnippets: jsEntries.slice(0, 2).map((entry) => `${entry.path}: file JS terbaca`),
  });

  return checks;
}

function analyzeDay7(entries: ViewerFileEntry[]) {
  const jsEntries = textEntries(entries, ["js", "mjs"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const selector = hasInEntries(jsEntries, /(getElementById|querySelector|querySelectorAll)\s*\(/i);
  addCheck(checks, {
    key: "selector_accuracy",
    rubricKey: "selector_accuracy",
    label: "Ketepatan selector DOM",
    weight: 20,
    detail: "Selector DOM utama terdeteksi.",
    matchedPaths: selector.matched,
    matchedSnippets: selector.snippets,
  });

  const domUpdate = hasInEntries(jsEntries, /(textContent|innerHTML|classList|setAttribute)\b/i);
  addCheck(checks, {
    key: "dom_update_quality",
    rubricKey: "dom_update_quality",
    label: "Manipulasi isi/class/atribut",
    weight: 25,
    detail: "Manipulasi DOM terdeteksi.",
    matchedPaths: domUpdate.matched,
    matchedSnippets: domUpdate.snippets,
  });

  const interaction = hasInEntries(jsEntries, /addEventListener\s*\(/i);
  addCheck(checks, {
    key: "interactive_behavior",
    rubricKey: "interactive_behavior",
    label: "Interaksi UI yang nyata",
    weight: 20,
    detail: "Event listener terdeteksi.",
    matchedPaths: interaction.matched,
    matchedSnippets: interaction.snippets,
  });

  const dynamicCreation = hasInEntries(jsEntries, /(createElement|appendChild|insertAdjacentHTML)\s*\(/i);
  addCheck(checks, {
    key: "dynamic_element_creation",
    rubricKey: "dynamic_element_creation",
    label: "Pembuatan elemen dinamis",
    weight: 20,
    detail: "Elemen dinamis dibuat dari JavaScript.",
    matchedPaths: dynamicCreation.matched,
    matchedSnippets: dynamicCreation.snippets,
  });

  const stability = hasInEntries(jsEntries, /(if\s*\([^)]*null|if\s*\([^)]*\)|\?\.)/i);
  addCheck(checks, {
    key: "code_readability_stability",
    rubricKey: "code_readability_stability",
    label: "Kerapian kode & stabilitas DOM",
    weight: 15,
    detail: "Ada indikasi kode defensif atau file JS yang mudah direview.",
    matchedPaths: stability.passed ? stability.matched : jsEntries.map((entry) => entry.path),
    matchedSnippets: stability.passed ? stability.snippets : jsEntries.slice(0, 2).map((entry) => `${entry.path}: file JS terbaca`),
  });

  return checks;
}

function analyzeDay8(entries: ViewerFileEntry[]) {
  const jsEntries = textEntries(entries, ["js", "mjs"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const eventFlow = hasInEntries(jsEntries, /(addEventListener\s*\(|preventDefault\s*\()/i);
  addCheck(checks, {
    key: "event_flow_stability",
    rubricKey: "event_flow_stability",
    label: "Alur event & interaksi",
    weight: 20,
    detail: "Event handling dan/atau preventDefault terdeteksi.",
    matchedPaths: eventFlow.matched,
    matchedSnippets: eventFlow.snippets,
  });

  const validation = hasInEntries(jsEntries, /(trim\(\)|if\s*\(|alert\s*\(|textContent\s*=)/i);
  addCheck(checks, {
    key: "validation_feedback",
    rubricKey: "validation_feedback",
    label: "Validasi form & feedback user",
    weight: 20,
    detail: "Validasi dasar atau feedback user terdeteksi.",
    matchedPaths: validation.matched,
    matchedSnippets: validation.snippets,
  });

  const render = hasInEntries(jsEntries, /(createElement|appendChild|innerHTML|insertAdjacentHTML|map\s*\()/i);
  addCheck(checks, {
    key: "dom_render_state",
    rubricKey: "dom_render_state",
    label: "Render DOM dari data",
    weight: 20,
    detail: "Data dirender ke DOM secara dinamis.",
    matchedPaths: render.matched,
    matchedSnippets: render.snippets,
  });

  const storage = hasInEntries(jsEntries, /(localStorage\.(getItem|setItem|removeItem|clear)|JSON\.(stringify|parse))/i);
  addCheck(checks, {
    key: "storage_persistence",
    rubricKey: "storage_persistence",
    label: "Penyimpanan state ke browser",
    weight: 25,
    detail: "Penggunaan localStorage dan/atau JSON terdeteksi.",
    matchedPaths: storage.matched,
    matchedSnippets: storage.snippets,
  });

  const cleanup = hasInEntries(jsEntries, /(removeItem|clear\s*\(|splice\s*\(|filter\s*\()/i);
  addCheck(checks, {
    key: "reset_cleanup_quality",
    rubricKey: "reset_cleanup_quality",
    label: "Reset/hapus data & kerapian kode",
    weight: 15,
    detail: "Ada alur reset/hapus data atau pembersihan state.",
    matchedPaths: cleanup.matched,
    matchedSnippets: cleanup.snippets,
  });

  return checks;
}

function analyzeDay9(entries: ViewerFileEntry[]) {
  const allTextEntries = entries.filter((entry) => entry.isText && entry.textContent);
  const checks: SubmissionAnalysisCheck[] = [];

  const structure = entries.filter((entry) => ["html", "htm", "css", "js", "mjs"].includes(entry.extension));
  addCheck(checks, {
    key: "project_readiness",
    rubricKey: "project_readiness",
    label: "Kesiapan struktur project",
    weight: 25,
    detail: "Project memiliki file inti yang bisa direview.",
    matchedPaths: structure.map((entry) => entry.path),
    matchedSnippets: structure.slice(0, 3).map((entry) => `${entry.path}: file project terdeteksi`),
  });

  const gitAware = hasInEntries(allTextEntries, /(gitignore|node_modules|dist|build)/i);
  addCheck(checks, {
    key: "git_workflow_awareness",
    rubricKey: "git_workflow_awareness",
    label: "Pemahaman workflow Git dasar",
    weight: 20,
    detail: "Ada indikasi file/pola yang menunjukkan kesiapan masuk workflow Git.",
    matchedPaths: gitAware.matched,
    matchedSnippets: gitAware.snippets,
  });

  const snapshot = hasInEntries(allTextEntries, /(README|version|project|final)/i);
  addCheck(checks, {
    key: "commit_hygiene",
    rubricKey: "commit_hygiene",
    label: "Kerapian versioning / snapshot project",
    weight: 20,
    detail: "Ada indikasi snapshot/penandaan versi project yang cukup jelas.",
    matchedPaths: snapshot.matched,
    matchedSnippets: snapshot.snippets,
  });

  addCheck(checks, {
    key: "file_organization",
    rubricKey: "file_organization",
    label: "Organisasi file & penamaan",
    weight: 20,
    detail: "Path file tertata dan tidak seluruhnya berada di satu file acak.",
    matchedPaths: entries.map((entry) => entry.path),
    matchedSnippets: entries.slice(0, 3).map((entry) => `${entry.path}: entry tersedia`),
  });

  addCheck(checks, {
    key: "submission_quality",
    rubricKey: "submission_quality",
    label: "Kualitas submission",
    weight: 15,
    detail: "Arsip/source bisa dibuka dan direview mentor.",
    matchedPaths: entries.map((entry) => entry.path),
    matchedSnippets: entries.slice(0, 2).map((entry) => `${entry.path}: submission dapat dibuka`),
  });

  return checks;
}

function analyzeDay10(entries: ViewerFileEntry[]) {
  const htmlEntries = textEntries(entries, ["html", "htm"]);
  const cssEntries = textEntries(entries, ["css"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const framework = hasInEntries(
    [...htmlEntries, ...cssEntries],
    /(bootstrap|tailwind|class=.*(container|row|col-|btn|flex|grid|md:|lg:))/i,
  );
  addCheck(checks, {
    key: "framework_usage",
    rubricKey: "framework_usage",
    label: "Ketepatan penggunaan framework",
    weight: 25,
    detail: "Ada indikasi Bootstrap/Tailwind atau utility/component class terkait.",
    matchedPaths: framework.matched,
    matchedSnippets: framework.snippets,
  });

  const layout = hasInEntries(
    [...htmlEntries, ...cssEntries],
    /(container|row|col-|display\s*:\s*(flex|grid)|md:|lg:|@media)/i,
  );
  addCheck(checks, {
    key: "layout_quality",
    rubricKey: "layout_quality",
    label: "Kualitas layout & responsiveness",
    weight: 25,
    detail: "Ada indikasi layout dan responsiveness yang relevan.",
    matchedPaths: layout.matched,
    matchedSnippets: layout.snippets,
  });

  const components = hasInEntries([...htmlEntries, ...cssEntries], /(btn|card|navbar|hero|section)/i);
  addCheck(checks, {
    key: "component_consistency",
    rubricKey: "component_consistency",
    label: "Konsistensi UI komponen",
    weight: 20,
    detail: "Komponen UI utama terdeteksi.",
    matchedPaths: components.matched,
    matchedSnippets: components.snippets,
  });

  const content = hasInEntries(htmlEntries, /<(section|main|header|footer|nav)[\s>]/i);
  addCheck(checks, {
    key: "content_structure",
    rubricKey: "content_structure",
    label: "Struktur konten tetap jelas",
    weight: 15,
    detail: "Struktur konten semantic tetap terlihat.",
    matchedPaths: content.matched,
    matchedSnippets: content.snippets,
  });

  addCheck(checks, {
    key: "submission_cleanliness",
    rubricKey: "submission_cleanliness",
    label: "Kerapian submission",
    weight: 15,
    detail: "File utama dapat direview langsung.",
    matchedPaths: [...htmlEntries, ...cssEntries].map((entry) => entry.path),
    matchedSnippets: [...htmlEntries, ...cssEntries].slice(0, 3).map((entry) => `${entry.path}: file dapat direview`),
  });

  return checks;
}

function analyzeDay11(entries: ViewerFileEntry[]) {
  const jsEntries = textEntries(entries, ["js", "mjs"]);
  const checks: SubmissionAnalysisCheck[] = [];

  const fetchFlow = hasInEntries(jsEntries, /(fetch\s*\(|async\s+function|await\s+fetch|response\.ok)/i);
  addCheck(checks, {
    key: "fetch_flow",
    rubricKey: "fetch_flow",
    label: "Alur fetch & async",
    weight: 25,
    detail: "Fetch dan pola async terdeteksi.",
    matchedPaths: fetchFlow.matched,
    matchedSnippets: fetchFlow.snippets,
  });

  const render = hasInEntries(jsEntries, /(map\s*\(|innerHTML|textContent|createElement|appendChild)/i);
  addCheck(checks, {
    key: "data_rendering",
    rubricKey: "data_rendering",
    label: "Render data ke UI",
    weight: 25,
    detail: "Ada indikasi data dirender ke DOM.",
    matchedPaths: render.matched,
    matchedSnippets: render.snippets,
  });

  const states = hasInEntries(jsEntries, /(loading|error|empty|try\s*\{|catch\s*\()/i);
  addCheck(checks, {
    key: "state_handling",
    rubricKey: "state_handling",
    label: "Loading / empty / error state",
    weight: 20,
    detail: "Ada indikasi penanganan loading/error/empty.",
    matchedPaths: states.matched,
    matchedSnippets: states.snippets,
  });

  const integration = hasInEntries(jsEntries, /(product|catalog|produk|renderProducts|getProducts)/i);
  addCheck(checks, {
    key: "integration_quality",
    rubricKey: "integration_quality",
    label: "Kualitas integrasi dengan project",
    weight: 15,
    detail: "Fitur API terlihat terhubung ke konteks project.",
    matchedPaths: integration.matched,
    matchedSnippets: integration.snippets,
  });

  addCheck(checks, {
    key: "code_submission_quality",
    rubricKey: "code_submission_quality",
    label: "Kerapian kode & submission",
    weight: 15,
    detail: "Ada file JS yang bisa direview langsung.",
    matchedPaths: jsEntries.map((entry) => entry.path),
    matchedSnippets: jsEntries.slice(0, 2).map((entry) => `${entry.path}: file JS terbaca`),
  });

  return checks;
}

function analyzeDay12(entries: ViewerFileEntry[]) {
  const allTextEntries = entries.filter((entry) => entry.isText && entry.textContent);
  const checks: SubmissionAnalysisCheck[] = [];

  const build = hasInEntries(allTextEntries, /(next build|npm run build|\"build\"\\s*:|vercel|netlify)/i);
  addCheck(checks, {
    key: "production_build",
    rubricKey: "production_build",
    label: "Kesiapan build production",
    weight: 20,
    detail: "Ada indikasi build/deploy configuration.",
    matchedPaths: build.matched,
    matchedSnippets: build.snippets,
  });

  const env = hasInEntries(allTextEntries, /(NEXT_PUBLIC_|SUPABASE_|SITE_URL|API_URL|env)/i);
  addCheck(checks, {
    key: "env_configuration",
    rubricKey: "env_configuration",
    label: "Konfigurasi environment",
    weight: 20,
    detail: "Ada indikasi environment variable atau konfigurasi production.",
    matchedPaths: env.matched,
    matchedSnippets: env.snippets,
  });

  const deploy = hasInEntries(allTextEntries, /(vercel|netlify|pm2|deploy|production|start)/i);
  addCheck(checks, {
    key: "deployment_live",
    rubricKey: "deployment_live",
    label: "Keberhasilan deployment live",
    weight: 25,
    detail: "Ada indikasi setup deploy/live readiness.",
    matchedPaths: deploy.matched,
    matchedSnippets: deploy.snippets,
  });

  const verify = hasInEntries(allTextEntries, /(check|qa|verify|smoke|test|login|homepage)/i);
  addCheck(checks, {
    key: "post_deploy_verification",
    rubricKey: "post_deploy_verification",
    label: "Verifikasi pasca-deploy",
    weight: 20,
    detail: "Ada indikasi checklist atau verifikasi pasca deploy.",
    matchedPaths: verify.matched,
    matchedSnippets: verify.snippets,
  });

  addCheck(checks, {
    key: "submission_project_quality",
    rubricKey: "submission_project_quality",
    label: "Kualitas project & submission",
    weight: 15,
    detail: "Source code dan file text utama bisa dibuka untuk review.",
    matchedPaths: allTextEntries.map((entry) => entry.path),
    matchedSnippets: allTextEntries.slice(0, 3).map((entry) => `${entry.path}: file text dapat direview`),
  });

  return checks;
}

function resolveChecks(entries: ViewerFileEntry[], day: number | null) {
  if (!day || day <= 1) return analyzeDay1(entries);
  if (day === 2) return analyzeDay2(entries);
  if (day === 3) return analyzeDay3(entries);
  if (day === 4) return analyzeDay4(entries);
  if (day === 5) return analyzeDay5(entries);
  if (day === 6) return analyzeDay6(entries);
  if (day === 7) return analyzeDay7(entries);
  if (day === 8) return analyzeDay8(entries);
  if (day === 9) return analyzeDay9(entries);
  if (day === 10) return analyzeDay10(entries);
  if (day === 11) return analyzeDay11(entries);
  if (day === 12) return analyzeDay12(entries);
  return [];
}

function isLocalLikeHost(hostname: string) {
  const host = hostname.toLowerCase();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host.endsWith(".local") ||
    host.startsWith("192.168.") ||
    host.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  );
}

function parseUrlSafe(raw: string | null) {
  if (!raw) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

function buildGitModeAnalysis(viewer: SubmissionViewerData): SubmissionAnalysisResult {
  const day = viewer.submission.assignment_day;
  const repo = parseUrlSafe(viewer.submission.repo_url);
  const live = parseUrlSafe(viewer.submission.live_url);
  const hasRepo = Boolean(repo && ["http:", "https:"].includes(repo.protocol) && !isLocalLikeHost(repo.hostname));
  const hasLive = Boolean(live && ["http:", "https:"].includes(live.protocol) && !isLocalLikeHost(live.hostname));
  const secureLive = Boolean(live && live.protocol === "https:" && !isLocalLikeHost(live.hostname));
  const repoSpecific = Boolean(repo && repo.pathname.split("/").filter(Boolean).length >= 2);

  const baseConfidence = hasRepo ? 60 : 25;

  if (day === 13) {
    const rubricScores: SubmissionAnalysisResult["rubricScores"] = [
      {
        rubricKey: "project_brief_clarity",
        label: "Kejelasan Project Brief",
        weight: 25,
        score: 35,
        passedChecks: 0,
        totalChecks: 1,
        status: "perlu-perbaikan" as const,
        recommendation: "Project brief, target user, dan tujuan website tetap harus direview manual karena belum bisa diverifikasi dari repository URL saja.",
        evidencePaths: [],
        confidence: 20,
      },
      {
        rubricKey: "mvp_scope",
        label: "Ketepatan Scope & MVP",
        weight: 25,
        score: 35,
        passedChecks: 0,
        totalChecks: 1,
        status: "perlu-perbaikan" as const,
        recommendation: "Scope dan MVP memerlukan review manual. URL repository belum cukup untuk membuktikan ketepatan scope.",
        evidencePaths: [],
        confidence: 20,
      },
      {
        rubricKey: "planning_structure",
        label: "Sitemap / Struktur Perencanaan",
        weight: 20,
        score: 35,
        passedChecks: 0,
        totalChecks: 1,
        status: "perlu-perbaikan" as const,
        recommendation: "Perencanaan tetap harus dicek manual melalui isi repository atau dokumentasi project.",
        evidencePaths: [],
        confidence: 20,
      },
      {
        rubricKey: "repo_readiness",
        label: "Kesiapan Repository Final Project",
        weight: 15,
        score: hasRepo && repoSpecific ? 85 : hasRepo ? 65 : 20,
        passedChecks: hasRepo ? 1 : 0,
        totalChecks: 1,
        status: hasRepo ? "baik" : "perlu-perbaikan",
        recommendation: hasRepo
          ? "Repository dasar terlihat valid. Lanjutkan review manual untuk struktur dan isi commit."
          : "Repo URL belum valid atau belum cukup spesifik. Lengkapi repository final project terlebih dahulu.",
        evidencePaths: viewer.submission.repo_url ? [viewer.submission.repo_url] : [],
        confidence: hasRepo ? baseConfidence + 15 : 25,
      },
      {
        rubricKey: "execution_preparedness",
        label: "Kesiapan Eksekusi",
        weight: 15,
        score: hasRepo ? 65 : 25,
        passedChecks: hasRepo ? 1 : 0,
        totalChecks: 1,
        status: hasRepo ? "cukup" : "perlu-perbaikan",
        recommendation: hasRepo
          ? "Ada basis repository untuk mulai sprint. Kesiapan eksekusi penuh tetap perlu ditinjau manual."
          : "Tanpa repository yang valid, kesiapan eksekusi belum bisa dianggap cukup.",
        evidencePaths: viewer.submission.repo_url ? [viewer.submission.repo_url] : [],
        confidence: hasRepo ? baseConfidence : 25,
      },
    ];

    const score = clamp(Number((rubricScores.reduce((sum, item) => sum + ((item.score * item.weight) / 100), 0)).toFixed(2)));
    return {
      day,
      score,
      summary: "Mode git dinilai dengan preflight URL repository. Penilaian teknis mendalam untuk Hari 13 tetap membutuhkan review manual isi repo.",
      checks: [
        {
          key: "repo_preflight",
          rubricKey: "repo_readiness",
          label: "Repository URL",
          passed: hasRepo,
          weight: 100,
          detail: "Auto-check git saat ini memverifikasi validitas dasar URL repository.",
          evidencePaths: viewer.submission.repo_url ? [viewer.submission.repo_url] : [],
          evidenceSnippets: viewer.submission.repo_url ? [`Repo URL: ${viewer.submission.repo_url}`] : [],
          confidence: hasRepo ? baseConfidence + 15 : 25,
        },
      ],
      rubricScores,
      recommendations: rubricScores.filter((item) => item.status !== "baik").map((item) => item.recommendation),
    };
  }

  if (day === 14) {
    const rubricScores: SubmissionAnalysisResult["rubricScores"] = [
      {
        rubricKey: "core_layout_progress",
        label: "Progress Halaman Inti",
        weight: 25,
        score: hasLive ? 75 : 40,
        passedChecks: hasLive ? 1 : 0,
        totalChecks: 1,
        status: hasLive ? "cukup" : "perlu-perbaikan",
        recommendation: hasLive
          ? "Live URL memberi indikasi ada hasil yang bisa ditinjau. Progress layout tetap perlu dicek manual."
          : "Belum ada live URL yang valid. Demo flow halaman inti akan lebih sulit diverifikasi otomatis.",
        evidencePaths: viewer.submission.live_url ? [viewer.submission.live_url] : [],
        confidence: hasLive ? 60 : 25,
      },
      {
        rubricKey: "component_structure",
        label: "Struktur Komponen Reusable",
        weight: 25,
        score: hasRepo ? 55 : 25,
        passedChecks: hasRepo ? 1 : 0,
        totalChecks: 1,
        status: hasRepo ? "cukup" : "perlu-perbaikan",
        recommendation: "Struktur komponen tetap harus direview dari isi repository, bukan hanya dari URL.",
        evidencePaths: viewer.submission.repo_url ? [viewer.submission.repo_url] : [],
        confidence: hasRepo ? baseConfidence : 20,
      },
      {
        rubricKey: "project_organization",
        label: "Organisasi Folder & File",
        weight: 20,
        score: hasRepo && repoSpecific ? 80 : hasRepo ? 60 : 20,
        passedChecks: hasRepo ? 1 : 0,
        totalChecks: 1,
        status: hasRepo ? "cukup" : "perlu-perbaikan",
        recommendation: hasRepo
          ? "Repository valid tersedia. Struktur file tetap perlu ditinjau manual di dalam repo."
          : "Repo URL belum valid atau belum spesifik, sehingga organisasi project belum bisa diverifikasi.",
        evidencePaths: viewer.submission.repo_url ? [viewer.submission.repo_url] : [],
        confidence: hasRepo ? baseConfidence + 10 : 25,
      },
      {
        rubricKey: "content_integration",
        label: "Integrasi Konten Inti",
        weight: 15,
        score: hasLive ? 65 : 35,
        passedChecks: hasLive ? 1 : 0,
        totalChecks: 1,
        status: hasLive ? "cukup" : "perlu-perbaikan",
        recommendation: "Integrasi konten tetap harus dicek manual melalui halaman live atau isi repo.",
        evidencePaths: viewer.submission.live_url ? [viewer.submission.live_url] : [],
        confidence: hasLive ? 55 : 20,
      },
      {
        rubricKey: "build_commit_hygiene",
        label: "Stabilitas Build & Kerapian Commit",
        weight: 15,
        score: hasRepo ? 65 : 25,
        passedChecks: hasRepo ? 1 : 0,
        totalChecks: 1,
        status: hasRepo ? "cukup" : "perlu-perbaikan",
        recommendation: "Kerapian commit belum bisa dibaca dari URL saja. Lanjutkan review manual pada repository history.",
        evidencePaths: viewer.submission.repo_url ? [viewer.submission.repo_url] : [],
        confidence: hasRepo ? 50 : 20,
      },
    ];
    const score = clamp(Number((rubricScores.reduce((sum, item) => sum + ((item.score * item.weight) / 100), 0)).toFixed(2)));
    return {
      day,
      score,
      summary: "Mode git dinilai dengan preflight repo/live URL. Hari 14 tetap membutuhkan review manual isi repository untuk memastikan struktur dan progres sprint.",
      checks: [
        {
          key: "repo_live_preflight",
          rubricKey: "project_organization",
          label: "Repo/live URL",
          passed: hasRepo || hasLive,
          weight: 100,
          detail: "Auto-check memverifikasi validitas dasar link repo dan live.",
          evidencePaths: [viewer.submission.repo_url, viewer.submission.live_url].filter(Boolean) as string[],
          evidenceSnippets: [viewer.submission.repo_url, viewer.submission.live_url].filter(Boolean).map((value) => `URL: ${value}`),
          confidence: Math.max(hasRepo ? 50 : 0, hasLive ? 50 : 0),
        },
      ],
      rubricScores,
      recommendations: rubricScores.filter((item) => item.status !== "baik").map((item) => item.recommendation),
    };
  }

  if (day === 15) {
    const rubricScores: SubmissionAnalysisResult["rubricScores"] = [
      {
        rubricKey: "feature_completion",
        label: "Penyelesaian Fitur Inti",
        weight: 25,
        score: hasLive ? 80 : 45,
        passedChecks: hasLive ? 1 : 0,
        totalChecks: 1,
        status: hasLive ? "cukup" : "perlu-perbaikan",
        recommendation: "Kelengkapan fitur tetap perlu dibuktikan melalui demo manual atau pemeriksaan repo.",
        evidencePaths: viewer.submission.live_url ? [viewer.submission.live_url] : [],
        confidence: hasLive ? 60 : 20,
      },
      {
        rubricKey: "qa_stability",
        label: "QA & Stabilitas Alur Utama",
        weight: 25,
        score: hasLive && secureLive ? 75 : hasLive ? 60 : 35,
        passedChecks: hasLive ? 1 : 0,
        totalChecks: 1,
        status: hasLive ? "cukup" : "perlu-perbaikan",
        recommendation: "Auto-check hanya bisa melihat kesiapan link. Stabilitas flow utama tetap perlu diuji manual.",
        evidencePaths: viewer.submission.live_url ? [viewer.submission.live_url] : [],
        confidence: hasLive ? 55 : 20,
      },
      {
        rubricKey: "critical_bug_fixing",
        label: "Prioritas Perbaikan Bug",
        weight: 20,
        score: hasLive ? 60 : 35,
        passedChecks: hasLive ? 1 : 0,
        totalChecks: 1,
        status: hasLive ? "cukup" : "perlu-perbaikan",
        recommendation: "Prioritas bug tidak bisa diverifikasi otomatis dari URL saja. Lanjutkan review manual saat demo.",
        evidencePaths: viewer.submission.live_url ? [viewer.submission.live_url] : [],
        confidence: 25,
      },
      {
        rubricKey: "ui_polish",
        label: "Polishing UI/UX",
        weight: 15,
        score: hasLive ? 65 : 35,
        passedChecks: hasLive ? 1 : 0,
        totalChecks: 1,
        status: hasLive ? "cukup" : "perlu-perbaikan",
        recommendation: "Polishing UI/UX tetap harus ditinjau visual secara manual.",
        evidencePaths: viewer.submission.live_url ? [viewer.submission.live_url] : [],
        confidence: hasLive ? 45 : 20,
      },
      {
        rubricKey: "demo_readiness",
        label: "Kesiapan Demo",
        weight: 15,
        score: hasRepo && hasLive ? 80 : hasRepo ? 60 : 25,
        passedChecks: hasRepo ? 1 : 0,
        totalChecks: 1,
        status: hasRepo ? "cukup" : "perlu-perbaikan",
        recommendation: hasRepo
          ? "Repo tersedia. Tambahkan live URL yang valid agar kesiapan demo lebih kuat."
          : "Tanpa repository valid, kesiapan demo belum bisa dianggap cukup.",
        evidencePaths: [viewer.submission.repo_url, viewer.submission.live_url].filter(Boolean) as string[],
        confidence: hasRepo ? 55 : 20,
      },
    ];
    const score = clamp(Number((rubricScores.reduce((sum, item) => sum + ((item.score * item.weight) / 100), 0)).toFixed(2)));
    return {
      day,
      score,
      summary: "Mode git Hari 15 dinilai dengan preflight repo/live URL. Kualitas QA dan polishing tetap harus ditinjau manual.",
      checks: [
        {
          key: "demo_preflight",
          rubricKey: "demo_readiness",
          label: "Repo/live URL",
          passed: hasRepo,
          weight: 100,
          detail: "Auto-check memverifikasi kesiapan dasar link untuk demo dan review.",
          evidencePaths: [viewer.submission.repo_url, viewer.submission.live_url].filter(Boolean) as string[],
          evidenceSnippets: [viewer.submission.repo_url, viewer.submission.live_url].filter(Boolean).map((value) => `URL: ${value}`),
          confidence: hasRepo ? 55 : 20,
        },
      ],
      rubricScores,
      recommendations: rubricScores.filter((item) => item.status !== "baik").map((item) => item.recommendation),
    };
  }

  const rubricScores: SubmissionAnalysisResult["rubricScores"] = [
    {
      rubricKey: "final_project_quality",
      label: "Kualitas Final Project",
      weight: 35,
      score: hasLive ? 85 : 50,
      passedChecks: hasLive ? 1 : 0,
      totalChecks: 1,
      status: hasLive ? "baik" : "perlu-perbaikan" as const,
      recommendation: hasLive
        ? "Live URL valid tersedia. Lanjutkan review manual untuk fungsi inti dan kualitas hasil akhir."
        : "Tambahkan live URL yang valid agar kualitas final project bisa diverifikasi lebih kuat.",
      evidencePaths: viewer.submission.live_url ? [viewer.submission.live_url] : [],
      confidence: hasLive ? 70 : 25,
    },
    {
      rubricKey: "ui_ux_maturity",
      label: "Kematangan UI/UX",
      weight: 20,
      score: hasLive ? 75 : 45,
      passedChecks: hasLive ? 1 : 0,
      totalChecks: 1,
      status: hasLive ? "cukup" : "perlu-perbaikan" as const,
      recommendation: "UI/UX tetap perlu dinilai manual dari pengalaman penggunaan, bukan hanya dari keberadaan link.",
      evidencePaths: viewer.submission.live_url ? [viewer.submission.live_url] : [],
      confidence: hasLive ? 55 : 20,
    },
    {
      rubricKey: "code_structure",
      label: "Struktur Kode & Repository",
      weight: 20,
      score: hasRepo && repoSpecific ? 85 : hasRepo ? 65 : 20,
      passedChecks: hasRepo ? 1 : 0,
      totalChecks: 1,
      status: hasRepo ? "baik" : "perlu-perbaikan" as const,
      recommendation: hasRepo
        ? "Repository valid tersedia. Lanjutkan review manual pada struktur folder, commit, dan kualitas kode."
        : "Repo URL belum valid atau belum spesifik, sehingga struktur kode belum bisa diverifikasi.",
      evidencePaths: viewer.submission.repo_url ? [viewer.submission.repo_url] : [],
      confidence: hasRepo ? baseConfidence + 15 : 25,
    },
    {
      rubricKey: "presentation_readiness",
      label: "Kesiapan Presentasi & Demo",
      weight: 15,
      score: hasRepo && hasLive ? 85 : hasRepo ? 65 : 25,
      passedChecks: hasRepo ? 1 : 0,
      totalChecks: 1,
      status: hasRepo ? "cukup" : "perlu-perbaikan" as const,
      recommendation: hasRepo && hasLive
        ? "Repo dan live URL sudah tersedia untuk demo. Tetap siapkan fallback dan alur presentasi manual."
        : "Lengkapi repo dan idealnya live URL agar kesiapan presentasi lebih kuat.",
      evidencePaths: [viewer.submission.repo_url, viewer.submission.live_url].filter(Boolean) as string[],
      confidence: hasRepo ? 60 : 20,
    },
    {
      rubricKey: "documentation_closure",
      label: "Dokumentasi & Penutupan Project",
      weight: 10,
      score: hasRepo ? 60 : 30,
      passedChecks: hasRepo ? 1 : 0,
      totalChecks: 1,
      status: hasRepo ? "cukup" : "perlu-perbaikan" as const,
      recommendation: "Dokumentasi tetap harus ditinjau manual di repository (misalnya README atau catatan project).",
      evidencePaths: viewer.submission.repo_url ? [viewer.submission.repo_url] : [],
      confidence: hasRepo ? 45 : 20,
    },
  ];
  const score = clamp(Number((rubricScores.reduce((sum, item) => sum + ((item.score * item.weight) / 100), 0)).toFixed(2)));
  return {
    day,
    score,
    summary: "Mode git final project dinilai dengan preflight repo/live URL. Ini membantu screening awal, tetapi review manual tetap wajib untuk kualitas teknis dan presentasi.",
    checks: [
      {
        key: "final_preflight",
        rubricKey: "code_structure",
        label: "Repo/live URL",
        passed: hasRepo,
        weight: 100,
        detail: "Auto-check git memverifikasi validitas dasar repository dan live URL.",
        evidencePaths: [viewer.submission.repo_url, viewer.submission.live_url].filter(Boolean) as string[],
        evidenceSnippets: [viewer.submission.repo_url, viewer.submission.live_url].filter(Boolean).map((value) => `URL: ${value}`),
        confidence: hasRepo ? 60 : 20,
      },
    ],
    rubricScores,
    recommendations: rubricScores.filter((item) => item.status !== "baik").map((item) => item.recommendation),
  };
}

export function analyzeSubmissionViewerData(viewer: SubmissionViewerData): SubmissionAnalysisResult {
  if (viewer.submission.submission_mode !== "file") {
    return buildGitModeAnalysis(viewer);
  }

  const checks = resolveChecks(viewer.entries, viewer.submission.assignment_day);
  const totalWeight = checks.reduce((sum, item) => sum + item.weight, 0);
  const passedWeight = checks.reduce((sum, item) => sum + (item.passed ? item.weight : 0), 0);
  const score = totalWeight > 0 ? clamp(Number(((passedWeight / totalWeight) * 100).toFixed(2))) : 0;
  const passedCount = checks.filter((item) => item.passed).length;
  const grouped = new Map<string, SubmissionAnalysisCheck[]>();

  for (const check of checks) {
    const bucket = grouped.get(check.rubricKey) ?? [];
    bucket.push(check);
    grouped.set(check.rubricKey, bucket);
  }

  const rubricScores = Array.from(grouped.entries()).map(([rubricKey, items]) => {
    const weight = items.reduce((sum, item) => sum + item.weight, 0);
    const passedLocalWeight = items.reduce((sum, item) => sum + (item.passed ? item.weight : 0), 0);
    const localScore = weight > 0 ? clamp(Number(((passedLocalWeight / weight) * 100).toFixed(2))) : 0;
    const passedChecks = items.filter((item) => item.passed).length;
    const totalChecks = items.length;
    const label = items[0]?.label ?? rubricKey;
    const evidencePaths = [...new Set(items.flatMap((item) => item.evidencePaths))];
    const status: "baik" | "cukup" | "perlu-perbaikan" =
      localScore >= 80 ? "baik" :
      localScore >= 50 ? "cukup" :
      "perlu-perbaikan";
    const recommendation =
      status === "baik"
        ? `Kriteria "${label}" sudah cukup kuat. Fokuskan review manual pada detail kualitas dan konsistensi.`
        : status === "cukup"
          ? `Kriteria "${label}" sudah mulai terlihat, tetapi masih perlu penyempurnaan agar hasil lebih konsisten.`
          : `Kriteria "${label}" belum cukup terbukti secara teknis. Minta peserta memperbaiki bagian ini sebelum penilaian final.`;
    const confidence = clamp(
      Number((((passedChecks / Math.max(totalChecks, 1)) * 70) + (evidencePaths.length > 0 ? 20 : 0) + 10).toFixed(2)),
    );

    return {
      rubricKey,
      label,
      weight,
      score: localScore,
      passedChecks,
      totalChecks,
      status,
      recommendation,
      evidencePaths,
      confidence,
    };
  }).sort((a, b) => b.weight - a.weight);

  const recommendations = rubricScores
    .filter((item) => item.status !== "baik")
    .map((item) => item.recommendation);

  if (recommendations.length === 0) {
    recommendations.push("Semua kriteria utama lolos auto-check. Lanjutkan review manual untuk kualitas implementasi dan detail UX.");
  }

  return {
    day: viewer.submission.assignment_day,
    score,
    summary: `Lolos ${passedCount}/${checks.length} kriteria auto-check yang dipetakan ke rubrik tugas Hari ${viewer.submission.assignment_day ?? "-"}.`,
    checks,
    rubricScores,
    recommendations,
  };
}
