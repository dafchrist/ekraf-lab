"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assertRateLimit } from "@/lib/security/rate-limit";
import {
  computeAutoScore,
  computeComponentAutoContribution,
  computeComponentManualContribution,
  computeFinalScore,
  computeLatePenalty,
  getGradeBySubmissionId,
} from "@/features/grading/services/grading-service";
import { resolveAssignmentRubric } from "@/features/grading/services/rubric-service";
import { logActivityBestEffort } from "@/lib/audit/log-activity";

function redirectWithError(message: string, submissionId?: string): never {
  const suffix = submissionId ? `?submissionId=${encodeURIComponent(submissionId)}&` : "?";
  redirect(`/dashboard/mentor/nilai${suffix}error=${encodeURIComponent(message)}`);
}

export async function gradeSubmissionAction(formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirectWithError("Akses ditolak.");
  }

  const submissionId = String(formData.get("submission_id") ?? "").trim();
  const feedback = String(formData.get("feedback") ?? "").trim();

  if (!submissionId) {
    redirectWithError("Submission tidak valid.");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirectWithError("Sesi login tidak valid.", submissionId);
  }

  try {
    await assertRateLimit(`grade-submission:${user.id}`, 30, 60_000);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rate limit tidak tersedia.";
    redirectWithError(message, submissionId);
  }

  const { data: submission, error: submissionError } = await supabase
    .from("submissions")
    .select("id, assignment_id, participant_id, file_path, repo_url, live_url, late_days")
    .eq("id", submissionId)
    .single();

  if (submissionError || !submission) {
    redirectWithError("Submission tidak ditemukan.", submissionId);
  }

  const { data: assignment } = await supabase
    .from("assignments")
    .select("submission_mode, rubric_config, program_sessions(day_number)")
    .eq("id", submission.assignment_id)
    .single();

  const submissionMode = (assignment?.submission_mode ?? "file") as "file" | "git";
  const joinedSession = assignment?.program_sessions as
    | { day_number?: number | null }
    | Array<{ day_number?: number | null }>
    | null
    | undefined;
  const dayNumber = Array.isArray(joinedSession)
    ? joinedSession[0]?.day_number
    : joinedSession?.day_number;
  const rubric = resolveAssignmentRubric({
    rubricConfig: assignment?.rubric_config,
    submissionMode,
    dayNumber,
  });

  let manualScore = 0;
  for (const criterion of rubric) {
    const fieldKey = `manual_${criterion.key}`;
    const rawValue = Number(formData.get(fieldKey) ?? 0);
    if (!Number.isFinite(rawValue) || rawValue < 0 || rawValue > 100) {
      redirectWithError(`Nilai manual untuk "${criterion.label}" harus 0-100.`, submissionId);
    }
    manualScore += (rawValue * criterion.weight_percent) / 100;
  }
  manualScore = Number(manualScore.toFixed(2));

  const existingGrade = await getGradeBySubmissionId(submissionId);
  const scoreAuto = Number(
    existingGrade?.score_auto
      ?? computeAutoScore({
        submissionMode,
        filePath: submission.file_path,
        repoUrl: submission.repo_url,
        liveUrl: submission.live_url,
      }),
  );

  const penaltyLate = computeLatePenalty(submission.late_days ?? 0);
  const scoreFinal = computeFinalScore({
    scoreAuto,
    scoreManual: manualScore,
    penaltyLate,
  });

  const { data: gradeRow, error } = await supabase.from("grades").upsert(
    {
      assignment_id: submission.assignment_id,
      participant_id: submission.participant_id,
      submission_id: submission.id,
      score_auto: scoreAuto,
      score_manual: manualScore,
      penalty_late: penaltyLate,
      score_final: scoreFinal,
      feedback: feedback || null,
      graded_by: user.id,
      graded_at: new Date().toISOString(),
    },
    { onConflict: "assignment_id,participant_id" }
  ).select("id").single();

  if (error) {
    redirectWithError(`Gagal menyimpan nilai: ${error.message}`, submissionId);
  }

  if (!gradeRow?.id) {
    redirectWithError("Gagal menyimpan komponen nilai.", submissionId);
  }

  const gradeId = gradeRow.id as string;
  const componentRows = rubric.map((criterion) => ({
    criterionRawScore: Number(formData.get(`manual_${criterion.key}`) ?? 0),
    criterion,
  })).map(({ criterionRawScore, criterion }) => ({
    grade_id: gradeId,
    criterion_key: criterion.key,
    weight_percent: criterion.weight_percent,
    score_auto: computeComponentAutoContribution({
      rawCriterionScore: scoreAuto,
      weightPercent: criterion.weight_percent,
    }),
    score_manual: computeComponentManualContribution({
      rawCriterionScore: criterionRawScore,
      weightPercent: criterion.weight_percent,
    }),
    note: criterion.note ?? criterion.label,
  }));

  const { error: componentError } = await supabase
    .from("grade_components")
    .upsert(componentRows, { onConflict: "grade_id,criterion_key" });

  if (componentError) {
    redirectWithError(`Nilai tersimpan, tetapi komponen rubrik gagal: ${componentError.message}`, submissionId);
  }

  const keepKeys = rubric.map((criterion) => criterion.key);
  const { error: cleanupError } = await supabase
    .from("grade_components")
    .delete()
    .eq("grade_id", gradeId)
    .not("criterion_key", "in", `(${keepKeys.map((key) => `"${key}"`).join(",")})`);

  if (cleanupError) {
    redirectWithError(`Gagal sinkronisasi komponen rubrik: ${cleanupError.message}`, submissionId);
  }

  await logActivityBestEffort({
    supabase,
    actorId: user.id,
    action: "grade.saved",
    entityType: "grade",
    entityId: gradeId,
    payload: {
      submission_id: submissionId,
      assignment_id: submission.assignment_id,
      participant_id: submission.participant_id,
      score_auto: scoreAuto,
      score_manual: manualScore,
      penalty_late: penaltyLate,
      score_final: scoreFinal,
      rubric_keys: rubric.map((criterion) => criterion.key),
    },
  });

  revalidatePath("/dashboard/mentor/nilai");
  revalidatePath("/dashboard/mentor/tugas");
  revalidatePath("/dashboard/peserta/nilai");
  redirect(`/dashboard/mentor/nilai?submissionId=${encodeURIComponent(submissionId)}&success=Nilai%20berhasil%20disimpan`);
}
