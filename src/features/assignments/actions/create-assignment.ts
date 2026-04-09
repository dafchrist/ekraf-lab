"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { parseRubricConfigInput } from "@/features/grading/services/rubric-service";
import { logActivityBestEffort } from "@/lib/audit/log-activity";

function redirectWithError(message: string): never {
  redirect(`/dashboard/mentor/tugas?error=${encodeURIComponent(message)}`);
}

export async function createAssignmentAction(formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirectWithError("Akses ditolak.");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirectWithError("Sesi login tidak valid.");
  }

  try {
    await assertRateLimit(`create-assignment:${user.id}`, 10, 60_000);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rate limit tidak tersedia.";
    redirectWithError(message);
  }

  const sessionId = String(formData.get("session_id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const dueAt = String(formData.get("due_at") ?? "").trim();
  const submissionMode = String(formData.get("submission_mode") ?? "file") as "file" | "git";
  const requiredTypesRaw = String(formData.get("required_file_types") ?? "").trim();
  const rubricConfigRaw = String(formData.get("rubric_config") ?? "").trim();
  const maxScore = Number(formData.get("max_score") ?? 100);
  const isPublished = String(formData.get("is_published") ?? "") === "on";

  if (!sessionId || !title || !dueAt) {
    redirectWithError("Session, judul tugas, dan deadline wajib diisi.");
  }

  if (!["file", "git"].includes(submissionMode)) {
    redirectWithError("Mode submission tidak valid.");
  }

  if (!Number.isFinite(maxScore) || maxScore <= 0 || maxScore > 100) {
    redirectWithError("Max score harus antara 1 hingga 100.");
  }

  const requiredFileTypes = requiredTypesRaw
    ? requiredTypesRaw
        .split(",")
        .map((v) => v.trim().toLowerCase())
        .filter(Boolean)
    : [];

  let rubricConfig: ReturnType<typeof parseRubricConfigInput> = null;
  try {
    rubricConfig = parseRubricConfigInput(rubricConfigRaw);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rubrik tidak valid.";
    redirectWithError(message);
  }

  const dueIso = new Date(dueAt).toISOString();

  const { data: inserted, error } = await supabase
    .from("assignments")
    .insert({
      session_id: sessionId,
      title,
      description: description || null,
      due_at: dueIso,
      submission_mode: submissionMode,
      required_file_types: requiredFileTypes,
      max_score: maxScore,
      is_published: isPublished,
      rubric_config: rubricConfig,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) {
    redirectWithError(`Gagal membuat tugas: ${error.message}`);
  }

  await logActivityBestEffort({
    supabase,
    actorId: user.id,
    action: "assignment.created",
    entityType: "assignment",
    entityId: inserted?.id ?? null,
    payload: {
      session_id: sessionId,
      submission_mode: submissionMode,
      is_published: isPublished,
    },
  });

  revalidatePath("/dashboard/mentor/tugas");
  revalidatePath("/dashboard/peserta/tugas");
  redirect("/dashboard/mentor/tugas?success=Tugas%20berhasil%20dibuat");
}
