import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { GradeComponentItem, GradeItem } from "@/features/grading/types/grading";

export const GRADE_WEIGHTS = {
  attendance: 20,
  assignments: 50,
  finalProject: 30,
};

export const AUTO_SCORE_RATIO = 0.3;
export const MANUAL_SCORE_RATIO = 0.7;

function clamp(n: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, n));
}

export function computeAutoScore(input: {
  submissionMode: "file" | "git";
  filePath: string | null;
  repoUrl: string | null;
  liveUrl: string | null;
}) {
  let completeness = 0;
  let format = 0;

  if (input.submissionMode === "file") {
    if (input.filePath) {
      completeness = 60;
      format = 40;
    }
  } else {
    const hasRepo = Boolean(input.repoUrl);
    const hasLive = Boolean(input.liveUrl);
    if (hasRepo) {
      completeness = 60;
      try {
        new URL(input.repoUrl!);
        format += 20;
      } catch {
        format += 5;
      }
    }

    if (hasLive) {
      completeness += 20;
      try {
        new URL(input.liveUrl!);
        format += 20;
      } catch {
        format += 5;
      }
    }
  }

  return clamp(completeness + format);
}

export function computeLatePenalty(lateDays: number) {
  return clamp(lateDays * 5, 0, 30);
}

export function computeFinalScore(params: {
  scoreAuto: number;
  scoreManual: number;
  penaltyLate: number;
}) {
  const autoContribution = params.scoreAuto * AUTO_SCORE_RATIO;
  const manualContribution = params.scoreManual * MANUAL_SCORE_RATIO;
  return clamp(Number((autoContribution + manualContribution - params.penaltyLate).toFixed(2)));
}

export function computeComponentAutoContribution(params: {
  rawCriterionScore: number;
  weightPercent: number;
}) {
  return Number(((params.rawCriterionScore * params.weightPercent * AUTO_SCORE_RATIO) / 100).toFixed(2));
}

export function computeComponentManualContribution(params: {
  rawCriterionScore: number;
  weightPercent: number;
}) {
  return Number(((params.rawCriterionScore * params.weightPercent * MANUAL_SCORE_RATIO) / 100).toFixed(2));
}

export function recoverManualCriterionRawScore(params: {
  storedContribution: number;
  weightPercent: number;
}) {
  if (!params.weightPercent) return 0;
  return clamp(Number((params.storedContribution / ((params.weightPercent * MANUAL_SCORE_RATIO) / 100)).toFixed(2)));
}

export async function getGradeBySubmissionId(submissionId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("grades")
    .select("*")
    .eq("submission_id", submissionId)
    .maybeSingle();

  if (error) throw new Error(`Failed to fetch grade: ${error.message}`);
  return data;
}

export async function getPesertaGrades(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("grades")
    .select(
      "id, assignment_id, participant_id, submission_id, score_auto, score_manual, penalty_late, score_final, feedback, graded_at, assignments(title, program_sessions(day_number, phase)), submissions(submitted_at), grade_components(criterion_key, weight_percent, score_auto, score_manual, note)",
    )
    .eq("participant_id", userId)
    .order("graded_at", { ascending: false });

  if (error) throw new Error(`Failed to fetch participant grades: ${error.message}`);

  type GradeQueryRow = GradeItem & {
    assignments: {
      title: string | null;
      program_sessions: { day_number: number | null; phase: string | null }[] | null;
    }[] | null;
    submissions: { submitted_at: string | null }[] | null;
    grade_components: GradeComponentItem[] | null;
  };

  return ((data ?? []) as GradeQueryRow[]).map((row) => ({
    ...row,
    assignment_title: row.assignments?.[0]?.title ?? "-",
    assignment_day: row.assignments?.[0]?.program_sessions?.[0]?.day_number ?? null,
    assignment_phase: row.assignments?.[0]?.program_sessions?.[0]?.phase ?? null,
    submitted_at: row.submissions?.[0]?.submitted_at ?? null,
    components: row.grade_components ?? [],
  }));
}
