export type RubricCriterion = {
  key: string;
  label: string;
  weight_percent: number;
  note: string | null;
};

type RubricCriterionInput = {
  key?: unknown;
  label?: unknown;
  weight_percent?: unknown;
  note?: unknown;
};

function normalizeKey(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function round1(value: number) {
  return Number(value.toFixed(1));
}

function validateRubricCriteria(items: RubricCriterion[]) {
  if (items.length === 0) {
    throw new Error("Rubrik tidak boleh kosong.");
  }

  const seen = new Set<string>();
  let totalWeight = 0;

  for (const item of items) {
    if (!item.key) throw new Error("Setiap kriteria rubrik wajib punya key.");
    if (seen.has(item.key)) throw new Error(`Key rubrik duplikat: ${item.key}`);
    seen.add(item.key);

    if (!item.label) throw new Error(`Label rubrik kosong untuk key: ${item.key}`);

    if (!Number.isFinite(item.weight_percent) || item.weight_percent <= 0) {
      throw new Error(`Bobot rubrik tidak valid untuk key: ${item.key}`);
    }
    totalWeight += item.weight_percent;
  }

  if (Math.abs(totalWeight - 100) > 0.001) {
    throw new Error("Total bobot rubrik harus 100.");
  }
}

export function parseRubricConfigInput(raw: string): RubricCriterion[] | null {
  if (!raw.trim()) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Rubrik harus format JSON valid.");
  }

  if (!Array.isArray(parsed)) {
    throw new Error("Rubrik harus berupa array.");
  }

  const criteria: RubricCriterion[] = parsed.map((item) => {
    const input = item as RubricCriterionInput;
    const keyRaw = String(input.key ?? "").trim();
    const key = normalizeKey(keyRaw);
    const label = String(input.label ?? "").trim();
    const weightPercent = Number(input.weight_percent ?? 0);
    const noteText = String(input.note ?? "").trim();
    return {
      key,
      label,
      weight_percent: round1(weightPercent),
      note: noteText || null,
    };
  });

  validateRubricCriteria(criteria);
  return criteria;
}

export function parseRubricConfigValue(raw: unknown): RubricCriterion[] | null {
  if (!raw) return null;
  if (!Array.isArray(raw)) return null;

  const mapped: RubricCriterion[] = raw.map((item) => {
    const input = (item ?? {}) as RubricCriterionInput;
    const key = normalizeKey(String(input.key ?? "").trim());
    const label = String(input.label ?? "").trim();
    const weightPercent = Number(input.weight_percent ?? 0);
    const noteText = String(input.note ?? "").trim();
    return {
      key,
      label,
      weight_percent: round1(weightPercent),
      note: noteText || null,
    };
  });

  try {
    validateRubricCriteria(mapped);
    return mapped;
  } catch {
    return null;
  }
}

export function getDefaultRubric(params: { submissionMode: "file" | "git"; dayNumber?: number | null }) {
  const isFinalProject = Number(params.dayNumber ?? 0) >= 13;

  if (isFinalProject) {
    return [
      { key: "problem_fit", label: "Kesesuaian Solusi", weight_percent: 25, note: null },
      { key: "ui_ux", label: "UI/UX & Responsiveness", weight_percent: 25, note: null },
      { key: "technical_quality", label: "Kualitas Teknis", weight_percent: 30, note: null },
      { key: "delivery", label: "Presentasi & Delivery", weight_percent: 20, note: null },
    ] satisfies RubricCriterion[];
  }

  if (params.submissionMode === "git") {
    return [
      { key: "repository", label: "Repository Structure", weight_percent: 35, note: null },
      { key: "deployment", label: "Live Deployment", weight_percent: 35, note: null },
      { key: "quality", label: "Code Quality", weight_percent: 30, note: null },
    ] satisfies RubricCriterion[];
  }

  return [
    { key: "completeness", label: "Kelengkapan Tugas", weight_percent: 40, note: null },
    { key: "accuracy", label: "Ketepatan Implementasi", weight_percent: 35, note: null },
    { key: "documentation", label: "Kerapian & Dokumentasi", weight_percent: 25, note: null },
  ] satisfies RubricCriterion[];
}

export function resolveAssignmentRubric(params: {
  rubricConfig: unknown;
  submissionMode: "file" | "git";
  dayNumber?: number | null;
}) {
  return parseRubricConfigValue(params.rubricConfig)
    ?? getDefaultRubric({ submissionMode: params.submissionMode, dayNumber: params.dayNumber });
}
