"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { prepareSubmissionPayload } from "@/features/assignments/services/assignment-service";
import { validateZipBytes } from "@/features/assignments/services/zip-utils";
import { logActivityBestEffort } from "@/lib/audit/log-activity";

const SUBMISSION_BUCKET = "assignment-submissions";
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

function redirectWithError(message: string): never {
  redirect(`/dashboard/peserta/tugas?error=${encodeURIComponent(message)}`);
}

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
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

function parsePublicHttpUrl(raw: string, label: string, options?: { allowLocal?: boolean }) {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    redirectWithError(`${label} tidak valid.`);
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    redirectWithError(`${label} harus memakai http atau https.`);
  }

  if (!options?.allowLocal && isLocalLikeHost(parsed.hostname)) {
    redirectWithError(`${label} tidak boleh mengarah ke localhost atau jaringan lokal.`);
  }

  return parsed;
}

export async function submitAssignmentAction(formData: FormData) {
  const role = await getCurrentUserRole();
  if (role === "admin_mentor") {
    redirectWithError("Akun mentor tidak boleh submit sebagai peserta.");
  }

  const assignmentId = String(formData.get("assignment_id") ?? "").trim();
  if (!assignmentId) {
    redirectWithError("Assignment tidak valid.");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirectWithError("Sesi login tidak valid.");
  }

  try {
    await assertRateLimit(`submit-assignment:${user.id}`, 20, 60_000);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rate limit tidak tersedia.";
    redirectWithError(message);
  }

  const { data: assignment, error: assignmentError } = await supabase
    .from("assignments")
    .select("id, due_at, submission_mode, required_file_types")
    .eq("id", assignmentId)
    .eq("is_published", true)
    .single();

  if (assignmentError || !assignment) {
    redirectWithError("Tugas tidak ditemukan atau belum dipublikasi.");
  }

  const { count: existingCount, error: existingCountError } = await supabase
    .from("submissions")
    .select("id", { count: "exact", head: true })
    .eq("assignment_id", assignmentId)
    .eq("participant_id", user.id);

  if (existingCountError) {
    redirectWithError(`Gagal validasi submission sebelumnya: ${existingCountError.message}`);
  }

  if ((existingCount ?? 0) > 0) {
    redirectWithError("Anda sudah mengumpulkan tugas ini. Hanya 1 submission diperbolehkan per tugas.");
  }

  const mode = assignment.submission_mode as "file" | "git";

  let filePath: string | null = null;
  let fileName: string | null = null;
  let repoUrl: string | null = null;
  let liveUrl: string | null = null;

  if (mode === "file") {
    const uploadFile = formData.get("file_upload");
    const hasFile = uploadFile instanceof File && uploadFile.size > 0;
    if (!hasFile) {
      redirectWithError("Tugas ini wajib upload file.");
    }

    const file = uploadFile as File;
    if (file.size > MAX_UPLOAD_BYTES) {
      redirectWithError("Ukuran file terlalu besar. Batas maksimal upload adalah 20MB.");
    }
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const required = (assignment.required_file_types ?? []) as string[];
    if (required.length > 0 && !required.includes(ext)) {
      redirectWithError(`Format file harus salah satu: ${required.join(", ")}`);
    }

    const safeName = sanitizeFileName(file.name || "submission");
    const path = `${user.id}/${assignmentId}/${Date.now()}-${safeName}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    if (ext === "zip") {
      const zipCheck = await validateZipBytes(new Uint8Array(bytes));
      if (!zipCheck.valid) {
        redirectWithError(`File ZIP tidak valid: ${zipCheck.reason}`);
      }
    }

    const { error: uploadError } = await supabase.storage
      .from(SUBMISSION_BUCKET)
      .upload(path, bytes, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

    if (uploadError) {
      redirectWithError(`Upload file gagal: ${uploadError.message}`);
    }

    filePath = path;
    fileName = file.name;
  } else {
    repoUrl = String(formData.get("repo_url") ?? "").trim();
    liveUrl = String(formData.get("live_url") ?? "").trim();

    if (!repoUrl) {
      redirectWithError("Repo URL wajib diisi untuk mode git.");
    }

    const parsedRepo = parsePublicHttpUrl(repoUrl, "Repo URL", { allowLocal: false });
    const repoPathSegments = parsedRepo.pathname.split("/").filter(Boolean);
    if (repoPathSegments.length < 2) {
      redirectWithError("Repo URL harus mengarah ke repository yang spesifik, bukan hanya domain utama.");
    }

    if (liveUrl) {
      parsePublicHttpUrl(liveUrl, "Live URL", { allowLocal: false });
    }
  }

  const payload = await prepareSubmissionPayload({
    assignmentId,
    participantId: user.id,
    dueAt: assignment.due_at,
    submissionMode: mode,
    filePath,
    fileName,
    repoUrl,
    liveUrl,
  });

  const { data: inserted, error } = await supabase
    .from("submissions")
    .insert(payload)
    .select("id")
    .single();
  if (error) {
    // Roll back uploaded file if DB insert fails (e.g. unique constraint/race condition)
    if (filePath) {
      await supabase.storage.from(SUBMISSION_BUCKET).remove([filePath]);
    }
    redirectWithError(`Gagal menyimpan submission: ${error.message}`);
  }

  await logActivityBestEffort({
    supabase,
    actorId: user.id,
    action: "submission.created",
    entityType: "submission",
    entityId: inserted?.id ?? null,
    payload: {
      assignment_id: assignmentId,
      submission_mode: mode,
      is_late: payload.is_late,
      late_days: payload.late_days,
    },
  });

  revalidatePath("/dashboard/peserta/tugas");
  revalidatePath("/dashboard/mentor/tugas");
  redirect("/dashboard/peserta/tugas?success=Submission%20berhasil%20dikirim");
}
