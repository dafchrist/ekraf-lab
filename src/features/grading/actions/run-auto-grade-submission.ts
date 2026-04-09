"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { getSubmissionViewerData } from "@/features/assignments/services/submission-viewer-service";
import { analyzeSubmissionViewerData } from "@/features/grading/services/submission-auto-analysis";
import {
  computeComponentAutoContribution,
  computeFinalScore,
  computeLatePenalty,
  getGradeBySubmissionId,
} from "@/features/grading/services/grading-service";
import { resolveAssignmentRubric } from "@/features/grading/services/rubric-service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { logActivityBestEffort } from "@/lib/audit/log-activity";

function redirectWithError(message: string, submissionId?: string): never {
  const target = submissionId
    ? `/dashboard/mentor/submission/${encodeURIComponent(submissionId)}?error=${encodeURIComponent(message)}`
    : `/dashboard/mentor/nilai?error=${encodeURIComponent(message)}`;
  redirect(target);
}

export async function runAutoGradeSubmissionAction(formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirectWithError("Akses ditolak.");
  }

  const submissionId = String(formData.get("submission_id") ?? "").trim();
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
    await assertRateLimit(`auto-grade-submission:${user.id}`, 30, 60_000);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rate limit tidak tersedia.";
    redirectWithError(message, submissionId);
  }

  const viewer = await getSubmissionViewerData(submissionId);
  const analysis = analyzeSubmissionViewerData(viewer);

  const { data: assignment, error: assignmentError } = await supabase
    .from("assignments")
    .select("submission_mode, rubric_config, program_sessions(day_number)")
    .eq("id", viewer.submission.assignment_id)
    .single();

  if (assignmentError || !assignment) {
    redirectWithError("Assignment untuk submission ini tidak ditemukan.", submissionId);
  }

  const joinedSession = assignment.program_sessions as
    | { day_number?: number | null }
    | Array<{ day_number?: number | null }>
    | null
    | undefined;
  const dayNumber = Array.isArray(joinedSession)
    ? joinedSession[0]?.day_number
    : joinedSession?.day_number;

  const rubric = resolveAssignmentRubric({
    rubricConfig: assignment.rubric_config,
    submissionMode: (assignment.submission_mode ?? "file") as "file" | "git",
    dayNumber,
  });

  const existingGrade = await getGradeBySubmissionId(submissionId);
  const penaltyLate = computeLatePenalty(viewer.submission.late_days ?? 0);
  const manualScore = Number(existingGrade?.score_manual ?? 0);
  const scoreAuto = Number(analysis.score.toFixed(2));
  const scoreFinal = computeFinalScore({
    scoreAuto,
    scoreManual: manualScore,
    penaltyLate,
  });

  const { data: submissionRow, error: submissionError } = await supabase
    .from("submissions")
    .select("assignment_id, participant_id")
    .eq("id", submissionId)
    .single();

  if (submissionError || !submissionRow) {
    redirectWithError("Submission tidak ditemukan.", submissionId);
  }

  const { data: savedGrade, error: saveError } = await supabase
    .from("grades")
    .upsert(
      {
        assignment_id: submissionRow.assignment_id,
        participant_id: submissionRow.participant_id,
        submission_id: submissionId,
        score_auto: scoreAuto,
        score_manual: manualScore,
        penalty_late: penaltyLate,
        score_final: scoreFinal,
        feedback: existingGrade?.feedback ?? null,
        graded_by: user.id,
        graded_at: new Date().toISOString(),
      },
      { onConflict: "assignment_id,participant_id" },
    )
    .select("id")
    .single();

  if (saveError || !savedGrade?.id) {
    redirectWithError(`Gagal menyimpan hasil auto-grade: ${saveError?.message ?? "unknown error"}`, submissionId);
  }

  const { data: existingComponents } = await supabase
    .from("grade_components")
    .select("criterion_key, score_manual")
    .eq("grade_id", savedGrade.id);

  const manualByKey = new Map(
    (existingComponents ?? []).map((row) => [row.criterion_key, Number(row.score_manual ?? 0)]),
  );

  const componentRows = rubric.map((criterion) => {
    const rubricAnalysis = analysis.rubricScores.find((item) => item.rubricKey === criterion.key);
    const criterionAutoRaw = Number(rubricAnalysis?.score ?? scoreAuto);
    return {
      grade_id: savedGrade.id,
      criterion_key: criterion.key,
      weight_percent: criterion.weight_percent,
      score_auto: computeComponentAutoContribution({
        rawCriterionScore: criterionAutoRaw,
        weightPercent: criterion.weight_percent,
      }),
      score_manual: manualByKey.get(criterion.key) ?? 0,
      note: criterion.note ?? criterion.label,
    };
  });

  const { error: componentError } = await supabase
    .from("grade_components")
    .upsert(componentRows, { onConflict: "grade_id,criterion_key" });

  if (componentError) {
    redirectWithError(`Hasil auto-grade tersimpan, tetapi komponen gagal diperbarui: ${componentError.message}`, submissionId);
  }

  const keepKeys = rubric.map((criterion) => criterion.key);
  if (keepKeys.length > 0) {
    const { error: cleanupError } = await supabase
      .from("grade_components")
      .delete()
      .eq("grade_id", savedGrade.id)
      .not("criterion_key", "in", `(${keepKeys.map((key) => `"${key}"`).join(",")})`);

    if (cleanupError) {
      redirectWithError(`Auto-grade tersimpan, tetapi sinkronisasi komponen gagal: ${cleanupError.message}`, submissionId);
    }
  }

  await logActivityBestEffort({
    supabase,
    actorId: user.id,
    action: "grade.auto_analyzed",
    entityType: "grade",
    entityId: savedGrade.id,
    payload: {
      submission_id: submissionId,
      assignment_id: submissionRow.assignment_id,
      participant_id: submissionRow.participant_id,
      score_auto: scoreAuto,
      score_manual: manualScore,
      penalty_late: penaltyLate,
      score_final: scoreFinal,
      checks_passed: analysis.checks.filter((item) => item.passed).length,
      checks_total: analysis.checks.length,
      check_results: analysis.checks.map((item) => ({
        key: item.key,
        rubric_key: item.rubricKey,
        passed: item.passed,
        evidence_paths: item.evidencePaths,
      })),
      rubric_scores: analysis.rubricScores.map((item) => ({
        rubric_key: item.rubricKey,
        score: item.score,
        status: item.status,
        confidence: item.confidence,
        evidence_paths: item.evidencePaths,
      })),
    },
  });

  revalidatePath(`/dashboard/mentor/submission/${submissionId}`);
  revalidatePath("/dashboard/mentor/nilai");
  revalidatePath("/dashboard/mentor/tugas");
  revalidatePath("/dashboard/peserta/nilai");
  redirect(`/dashboard/mentor/submission/${encodeURIComponent(submissionId)}?success=${encodeURIComponent("Analisis otomatis berhasil disimpan")}`);
}
