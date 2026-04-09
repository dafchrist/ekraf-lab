import { strFromU8 } from "fflate";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseZipBytes } from "@/features/assignments/services/zip-utils";

const SUBMISSION_BUCKET = "assignment-submissions";
const MAX_ARCHIVE_BYTES = 12 * 1024 * 1024;

type ViewerSubmissionRow = {
  id: string;
  assignment_id: string;
  file_path: string | null;
  file_name: string | null;
  repo_url: string | null;
  live_url: string | null;
  submitted_at: string;
  is_late: boolean;
  late_days: number;
  participant_profile: { full_name: string | null } | { full_name: string | null }[] | null;
  assignment_item: {
    title: string | null;
    submission_mode: "file" | "git";
    program_sessions: { day_number: number | null } | { day_number: number | null }[] | null;
  } | {
    title: string | null;
    submission_mode: "file" | "git";
    program_sessions: { day_number: number | null } | { day_number: number | null }[] | null;
  }[] | null;
};

export type ViewerFileEntry = {
  path: string;
  name: string;
  extension: string;
  isText: boolean;
  textContent: string | null;
  binary: Uint8Array;
};

export type SubmissionViewerData = {
  submission: {
    id: string;
    assignment_id: string;
    assignment_day: number | null;
    file_name: string | null;
    file_path: string | null;
    repo_url: string | null;
    live_url: string | null;
    submitted_at: string;
    is_late: boolean;
    late_days: number;
    participant_name: string;
    assignment_title: string;
    submission_mode: "file" | "git";
  };
  entries: ViewerFileEntry[];
  selectedEntry: ViewerFileEntry | null;
  previewHtml: string | null;
  warningMessage: string | null;
};

function toSingle<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value;
}

function getExtension(filePath: string) {
  return filePath.split(".").pop()?.toLowerCase() ?? "";
}

function normalizePath(input: string) {
  const raw = input.replace(/\\/g, "/");
  const parts = raw.split("/");
  const stack: string[] = [];

  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      stack.pop();
      continue;
    }
    stack.push(part);
  }

  return stack.join("/");
}

function dirname(input: string) {
  const normalized = normalizePath(input);
  const idx = normalized.lastIndexOf("/");
  return idx >= 0 ? normalized.slice(0, idx) : "";
}

function joinRelative(baseDir: string, relativePath: string) {
  const clean = relativePath.trim();
  if (!clean || clean.startsWith("http://") || clean.startsWith("https://") || clean.startsWith("data:") || clean.startsWith("//")) {
    return null;
  }
  if (clean.startsWith("/")) {
    return normalizePath(clean);
  }
  return normalizePath(baseDir ? `${baseDir}/${clean}` : clean);
}

function isTextExtension(ext: string) {
  return ["html", "htm", "css", "js", "mjs", "json", "txt", "md", "svg"].includes(ext);
}

function mimeForExtension(ext: string) {
  switch (ext) {
    case "html":
    case "htm":
      return "text/html; charset=utf-8";
    case "css":
      return "text/css; charset=utf-8";
    case "js":
    case "mjs":
      return "text/javascript; charset=utf-8";
    case "json":
      return "application/json; charset=utf-8";
    case "svg":
      return "image/svg+xml";
    case "png":
      return "image/png";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "gif":
      return "image/gif";
    case "webp":
      return "image/webp";
    default:
      return "application/octet-stream";
  }
}

function toDataUrl(entry: ViewerFileEntry) {
  const mime = mimeForExtension(entry.extension);
  const bytes = Buffer.from(entry.binary);
  return `data:${mime};base64,${bytes.toString("base64")}`;
}

function makeViewerEntry(path: string, bytes: Uint8Array): ViewerFileEntry {
  const normalized = normalizePath(path);
  const extension = getExtension(normalized);
  const isText = isTextExtension(extension);
  let textContent: string | null = null;

  if (isText) {
    try {
      textContent = strFromU8(bytes);
    } catch {
      textContent = null;
    }
  }

  return {
    path: normalized,
    name: normalized.split("/").pop() ?? normalized,
    extension,
    isText,
    textContent,
    binary: bytes,
  };
}

function buildPreviewHtml(selected: ViewerFileEntry | null, entries: ViewerFileEntry[]) {
  if (!selected || !["html", "htm"].includes(selected.extension) || !selected.textContent) {
    return null;
  }

  const byPath = new Map(entries.map((entry) => [normalizePath(entry.path), entry]));
  const baseDir = dirname(selected.path);
  let html = selected.textContent;

  html = html.replace(
    /<link([^>]*?)href=(["'])([^"']+)\2([^>]*)>/gi,
    (full, before, quote, href) => {
      const resolved = joinRelative(baseDir, href);
      if (!resolved) return full;
      const asset = byPath.get(resolved);
      if (!asset || asset.extension !== "css" || !asset.textContent) return full;
      return `<style data-inline-source="${resolved}">\n${asset.textContent}\n</style>`;
    },
  );

  html = html.replace(
    /<script([^>]*?)src=(["'])([^"']+)\2([^>]*)><\/script>/gi,
    (full, before, quote, src) => {
      const resolved = joinRelative(baseDir, src);
      if (!resolved) return full;
      const asset = byPath.get(resolved);
      if (!asset || asset.extension !== "js" || !asset.textContent) return full;
      return `<script data-inline-source="${resolved}">\n${asset.textContent}\n</script>`;
    },
  );

  html = html.replace(
    /<(img|source)([^>]*?)src=(["'])([^"']+)\3([^>]*)>/gi,
    (full, tagName, before, quote, src, after) => {
      const resolved = joinRelative(baseDir, src);
      if (!resolved) return full;
      const asset = byPath.get(resolved);
      if (!asset) return full;
      const dataUrl = toDataUrl(asset);
      return `<${tagName}${before}src="${dataUrl}"${after}>`;
    },
  );

  return html;
}

function sortEntries(entries: ViewerFileEntry[]) {
  return [...entries].sort((a, b) => a.path.localeCompare(b.path, "id"));
}

export async function getSubmissionViewerData(submissionId: string, selectedPath?: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("submissions")
    .select(
      "id, assignment_id, file_path, file_name, repo_url, live_url, submitted_at, is_late, late_days, participant_profile:profiles!submissions_participant_id_fkey(full_name), assignment_item:assignments!submissions_assignment_id_fkey(title, submission_mode, program_sessions(day_number))",
    )
    .eq("id", submissionId)
    .single();

  if (error || !data) {
    throw new Error("Submission tidak ditemukan.");
  }

  const row = data as ViewerSubmissionRow;
  const assignment = toSingle(row.assignment_item);
  const joinedSession = assignment?.program_sessions as
    | { day_number?: number | null }
    | Array<{ day_number?: number | null }>
    | null
    | undefined;
  const assignmentDay = Array.isArray(joinedSession)
    ? joinedSession[0]?.day_number ?? null
    : joinedSession?.day_number ?? null;
  const submission = {
    id: row.id,
    assignment_id: row.assignment_id,
    assignment_day: assignmentDay,
    file_name: row.file_name,
    file_path: row.file_path,
    repo_url: row.repo_url,
    live_url: row.live_url,
    submitted_at: row.submitted_at,
    is_late: row.is_late,
    late_days: row.late_days,
    participant_name: toSingle(row.participant_profile)?.full_name ?? "-",
    assignment_title: assignment?.title ?? "-",
    submission_mode: assignment?.submission_mode ?? "file",
  } as SubmissionViewerData["submission"];

  if (!row.file_path || submission.submission_mode !== "file") {
    return {
      submission,
      entries: [],
      selectedEntry: null,
      previewHtml: null,
      warningMessage: null,
    };
  }

  const { data: fileBlob, error: downloadError } = await supabase.storage
    .from(SUBMISSION_BUCKET)
    .download(row.file_path);

  if (downloadError || !fileBlob) {
    throw new Error(`Gagal membaca file submission: ${downloadError?.message ?? "file tidak tersedia"}`);
  }

  const arrayBuffer = await fileBlob.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_ARCHIVE_BYTES) {
    throw new Error("File submission terlalu besar untuk ditampilkan di viewer.");
  }

  const bytes = new Uint8Array(arrayBuffer);
  const ext = getExtension(row.file_name ?? row.file_path);

  let entries: ViewerFileEntry[] = [];
  let warningMessage: string | null = null;
  if (ext === "zip") {
    try {
      const parsed = await parseZipBytes(bytes);
      entries = sortEntries(parsed.entries.map((entry) => makeViewerEntry(entry.path, entry.bytes)));
      if (parsed.parser === "fflate") {
        warningMessage = "Arsip ZIP dibaca menggunakan parser fallback karena format ZIP tidak kompatibel dengan parser utama.";
      }
    } catch {
      warningMessage = "File berextensi .zip, tetapi arsip tidak valid atau memakai format yang belum didukung. Viewer menampilkan file mentah sebagai fallback.";
      const fallbackPath = row.file_name ?? row.file_path.split("/").pop() ?? "submission.zip";
      entries = [makeViewerEntry(fallbackPath, bytes)];
    }
  } else {
    const path = row.file_name ?? row.file_path.split("/").pop() ?? "submission";
    entries = [makeViewerEntry(path, bytes)];
  }

  const fallback =
    entries.find((entry) => ["html", "htm"].includes(entry.extension))
    ?? entries.find((entry) => entry.isText)
    ?? entries[0]
    ?? null;

  const selectedEntry = selectedPath
    ? entries.find((entry) => entry.path === normalizePath(selectedPath)) ?? fallback
    : fallback;

  return {
    submission,
    entries,
    selectedEntry,
    previewHtml: buildPreviewHtml(selectedEntry, entries),
    warningMessage,
  };
}
