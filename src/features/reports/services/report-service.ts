import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getAttendanceRecap,
  getMyAttendanceView,
} from "@/features/attendance/services/attendance-service";
import { getPesertaAssignmentsWithStatus } from "@/features/assignments/services/assignment-service";
import { GRADE_WEIGHTS, getPesertaGrades } from "@/features/grading/services/grading-service";
import {
  getMentorQuizOverview,
  getPesertaQuizProgress,
} from "@/features/materials/services/material-quiz-service";

function toSingle<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) return value.length > 0 ? value[0] : null;
  return value;
}

function round1(value: number) {
  return Number(value.toFixed(1));
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return round1(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function computeProgramFinalScore(params: {
  attendancePercent: number;
  assignmentAverage: number;
  finalProjectAverage: number;
  attendancePenalty?: number;
}) {
  const attendanceScore = (params.attendancePercent * GRADE_WEIGHTS.attendance) / 100;
  const assignmentScore = (params.assignmentAverage * GRADE_WEIGHTS.assignments) / 100;
  const finalProjectScore = (params.finalProjectAverage * GRADE_WEIGHTS.finalProject) / 100;
  const rawScore = attendanceScore + assignmentScore + finalProjectScore - (params.attendancePenalty ?? 0);
  return round1(Math.max(0, rawScore));
}

export async function getMentorOverviewStats() {
  const supabase = await createSupabaseServerClient();
  const [{ count: participantCount }, { count: assignmentCount }, { count: submissionCount }, { count: gradeCount }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "peserta")
        .eq("is_active", true),
      supabase.from("assignments") .select("id", { count: "exact", head: true }),
      supabase.from("submissions").select("id", { count: "exact", head: true }),
      supabase.from("grades").select("id", { count: "exact", head: true }),
    ]);

  return {
    participantCount: participantCount ?? 0,
    assignmentCount: assignmentCount ?? 0,
    submissionCount: submissionCount ?? 0,
    gradeCount: gradeCount ?? 0,
  };
}

export async function getMentorDashboardSummary() {
  const supabase = await createSupabaseServerClient();
  const [stats, attendanceRows, submissionsResult, gradesResult, quizOverview, participantsResult] = await Promise.all([
    getMentorOverviewStats(),
    getAttendanceRecap(),
    supabase.from("submissions").select("id, is_late"),
    supabase.from("grades").select("score_final, participant_id, assignments(program_sessions(day_number))"),
    getMentorQuizOverview(),
    supabase
      .from("profiles")
      .select("id")
      .eq("role", "peserta")
      .eq("is_active", true),
  ]);

  if (submissionsResult.error) {
    throw new Error(`Failed mentor summary (submissions): ${submissionsResult.error.message}`);
  }

  if (gradesResult.error) {
    throw new Error(`Failed mentor summary (grades): ${gradesResult.error.message}`);
  }

  const submissions = submissionsResult.data ?? [];
  const grades = gradesResult.data ?? [];
  const participants = participantsResult.data ?? [];

  const participantsMeetingAttendance = attendanceRows.filter((row) => row.pass_minimum).length;
  const averageAttendance =
    attendanceRows.length > 0
      ? Number(
          (attendanceRows.reduce((total, row) => total + row.percentage, 0) / attendanceRows.length).toFixed(1),
        )
      : 0;
  const lateSubmissions = submissions.filter((row) => row.is_late).length;
  const onTimeSubmissions = submissions.length - lateSubmissions;
  const averageFinalScore =
    grades.length > 0
      ? Number((grades.reduce((total, row) => total + Number(row.score_final ?? 0), 0) / grades.length).toFixed(1))
      : 0;

  type GradeProgramRow = {
    participant_id: string | null;
    score_final: number | null;
    assignments: { program_sessions: { day_number: number | null }[] | null }[] | null;
  };

  const attendanceByParticipant = new Map(attendanceRows.map((row) => [row.participant_id, row]));
  const gradeByParticipant = new Map<string, { assignments: number[]; finalProjects: number[] }>();

  for (const row of grades as GradeProgramRow[]) {
    if (!row.participant_id) continue;
    const dayNumber = row.assignments?.[0]?.program_sessions?.[0]?.day_number ?? 0;
    const scoreFinal = Number(row.score_final ?? 0);
    const current = gradeByParticipant.get(row.participant_id) ?? { assignments: [], finalProjects: [] };
    if (dayNumber >= 13) {
      current.finalProjects.push(scoreFinal);
    } else {
      current.assignments.push(scoreFinal);
    }
    gradeByParticipant.set(row.participant_id, current);
  }

  const programScores = participants.map((participant) => {
    const attendancePercent = attendanceByParticipant.get(participant.id)?.percentage ?? 0;
    const attendancePenalty = attendanceByParticipant.get(participant.id)?.warning_penalty ?? 0;
    const participantGrades = gradeByParticipant.get(participant.id) ?? { assignments: [], finalProjects: [] };
    const assignmentAverage = average(participantGrades.assignments);
    const finalProjectAverage = average(participantGrades.finalProjects);
    const programFinalScore = computeProgramFinalScore({
      attendancePercent,
      assignmentAverage,
      finalProjectAverage,
      attendancePenalty,
    });
    const passMinimumAttendance = Boolean(attendanceByParticipant.get(participant.id)?.pass_minimum);
    const passProgram = passMinimumAttendance && programFinalScore >= 70;
    return {
      programFinalScore,
      passProgram,
    };
  });

  const averageProgramFinalScore = average(programScores.map((row) => row.programFinalScore));
  const participantsPassProgram = programScores.filter((row) => row.passProgram).length;

  return {
    ...stats,
    participantsMeetingAttendance,
    averageAttendance,
    onTimeSubmissions,
    lateSubmissions,
    averageFinalScore,
    quizParticipantsStarted: quizOverview.participantsStarted,
    quizParticipantCount: quizOverview.participantCount,
    quizCompletionPercent: quizOverview.completionPercent,
    quizAverageScore: quizOverview.averageQuizScore,
    averageProgramFinalScore,
    participantsPassProgram,
  };
}

export async function getPesertaDashboardSummary(userId: string) {
  const [attendance, assignmentRows, grades, quizProgress] = await Promise.all([
    getMyAttendanceView(userId),
    getPesertaAssignmentsWithStatus(userId),
    getPesertaGrades(userId),
    getPesertaQuizProgress(userId),
  ]);

  const totalAssignments = assignmentRows.length;
  const submittedCount = assignmentRows.filter((row) => row.latestSubmission).length;
  const missingCount = assignmentRows.filter((row) => row.status === "missing").length;
  const lateCount = assignmentRows.filter((row) => row.status === "late").length;
  const onTimeCount = assignmentRows.filter((row) => row.status === "on-time").length;
  const averageScore =
    grades.length > 0
      ? Number((grades.reduce((total, row) => total + Number(row.score_final ?? 0), 0) / grades.length).toFixed(1))
      : 0;
  const progressPercent =
    totalAssignments > 0 ? Number(((submittedCount / totalAssignments) * 100).toFixed(1)) : 0;
  const assignmentScores = grades
    .filter((grade) => Number(grade.assignment_day ?? 0) >= 1 && Number(grade.assignment_day ?? 0) <= 12)
    .map((grade) => Number(grade.score_final ?? 0));
  const finalProjectScores = grades
    .filter((grade) => Number(grade.assignment_day ?? 0) >= 13)
    .map((grade) => Number(grade.score_final ?? 0));
  const assignmentAverage = average(assignmentScores);
  const finalProjectAverage = average(finalProjectScores);
  const programFinalScore = computeProgramFinalScore({
    attendancePercent: attendance.percentage,
    assignmentAverage,
    finalProjectAverage,
    attendancePenalty: attendance.warning_penalty,
  });
  const passProgram = attendance.passMinimum && programFinalScore >= 70;

  return {
    attendance,
    totalAssignments,
    submittedCount,
    missingCount,
    lateCount,
    onTimeCount,
    gradedCount: grades.length,
    averageScore,
    progressPercent,
    quizDaysStarted: quizProgress.daysStarted,
    quizDaysCompleted: quizProgress.daysCompleted,
    quizReleasedDayCount: quizProgress.releasedDayCount,
    quizAverageScore: quizProgress.averageQuizScore,
    quizCompletionPercent: quizProgress.completionPercent,
    assignmentAverage,
    finalProjectAverage,
    dayFiveWarning: attendance.day_five_alpa,
    attendancePenalty: attendance.warning_penalty,
    programFinalScore,
    passProgram,
  };
}

export async function getSubmissionReportRows() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("submissions")
    .select("id, is_late, late_days, submitted_at, profiles(full_name), assignments(title)")
    .order("submitted_at", { ascending: false });

  if (error) throw new Error(`Failed submissions report: ${error.message}`);

  type SubmissionReportRow = {
    is_late: boolean;
    late_days: number;
    submitted_at: string | null;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
    assignments: { title: string | null } | { title: string | null }[] | null;
  };

  return ((data ?? []) as SubmissionReportRow[]).map((row) => ({
    peserta: toSingle(row.profiles)?.full_name ?? "-",
    tugas: toSingle(row.assignments)?.title ?? "-",
    submission: "terkirim",
    status: row.is_late ? `late (${row.late_days} hari)` : "on-time",
    submitted_at: row.submitted_at,
  }));
}

export async function getGradesReportRows() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("grades")
    .select(
      "score_auto, score_manual, penalty_late, score_final, participant_profile:profiles!grades_participant_id_fkey(full_name), assignments(title)",
    )
    .order("updated_at", { ascending: false });

  if (error) throw new Error(`Failed grades report: ${error.message}`);

  type GradesReportRow = {
    score_auto: number;
    score_manual: number;
    penalty_late: number;
    score_final: number;
    participant_profile: { full_name: string | null } | { full_name: string | null }[] | null;
    assignments: { title: string | null } | { title: string | null }[] | null;
  };

  return ((data ?? []) as GradesReportRow[]).map((row) => ({
    peserta: toSingle(row.participant_profile)?.full_name ?? "-",
    tugas: toSingle(row.assignments)?.title ?? "-",
    score_auto: row.score_auto,
    score_manual: row.score_manual,
    penalty_late: row.penalty_late,
    score_final: row.score_final,
  }));
}

export async function getAttendanceReportRows() {
  const rows = await getAttendanceRecap();
  return rows.map((row) => ({
    peserta: row.full_name,
    hadir: row.hadir_count,
    izin: row.izin_count,
    alpa: row.alpa_count,
    persentase: row.percentage,
    status_minimum: row.pass_minimum ? "memenuhi" : "belum",
  }));
}

export async function getGraduationReportRows() {
  const supabase = await createSupabaseServerClient();
  const [attendanceRows, participantsResult, gradesResult] = await Promise.all([
    getAttendanceRecap(),
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "peserta")
      .eq("is_active", true),
    supabase
      .from("grades")
      .select("participant_id, score_final, assignments(program_sessions(day_number))"),
  ]);

  if (participantsResult.error) throw new Error(`Failed participants graduation report: ${participantsResult.error.message}`);
  if (gradesResult.error) throw new Error(`Failed grades graduation report: ${gradesResult.error.message}`);

  const attendanceByParticipant = new Map(attendanceRows.map((row) => [row.participant_id, row]));
  type GradeProgramRow = {
    participant_id: string | null;
    score_final: number | null;
    assignments: { program_sessions: { day_number: number | null }[] | null }[] | null;
  };

  const gradeByParticipant = new Map<string, { assignments: number[]; finalProjects: number[] }>();
  for (const row of (gradesResult.data ?? []) as GradeProgramRow[]) {
    if (!row.participant_id) continue;
    const dayNumber = row.assignments?.[0]?.program_sessions?.[0]?.day_number ?? 0;
    const current = gradeByParticipant.get(row.participant_id) ?? { assignments: [], finalProjects: [] };
    if (dayNumber >= 13) current.finalProjects.push(Number(row.score_final ?? 0));
    else current.assignments.push(Number(row.score_final ?? 0));
    gradeByParticipant.set(row.participant_id, current);
  }

  return (participantsResult.data ?? []).map((participant) => {
    const attendance = attendanceByParticipant.get(participant.id);
    const groupedScores = gradeByParticipant.get(participant.id) ?? { assignments: [], finalProjects: [] };
    const assignmentAverage = average(groupedScores.assignments);
    const finalProjectAverage = average(groupedScores.finalProjects);
    const attendancePercent = attendance?.percentage ?? 0;
    const programFinalScore = computeProgramFinalScore({
      attendancePercent,
      assignmentAverage,
      finalProjectAverage,
      attendancePenalty: attendance?.warning_penalty ?? 0,
    });
    const passProgram = Boolean(attendance?.pass_minimum) && programFinalScore >= 70;

    return {
      peserta: participant.full_name ?? "-",
      attendance_percent: attendancePercent,
      assignment_avg: assignmentAverage,
      final_project_avg: finalProjectAverage,
      program_final_score: programFinalScore,
      status_lulus: passProgram ? "lulus" : "belum",
    };
  });
}

export async function getMentorReportCardRows() {
  const supabase = await createSupabaseServerClient();
  const [attendanceRows, participantsResult, gradesResult, quizAttemptsResult, quizOverview] = await Promise.all([
    getAttendanceRecap(),
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "peserta")
      .eq("is_active", true)
      .order("full_name", { ascending: true }),
    supabase
      .from("grades")
      .select("participant_id, score_final, assignments(program_sessions(day_number))"),
    supabase
      .from("material_quiz_attempts")
      .select("participant_id, material_day, score_percent, is_completed"),
    getMentorQuizOverview(),
  ]);

  if (participantsResult.error) {
    throw new Error(`Failed report cards (participants): ${participantsResult.error.message}`);
  }

  if (gradesResult.error) {
    throw new Error(`Failed report cards (grades): ${gradesResult.error.message}`);
  }

  if (quizAttemptsResult.error) {
    throw new Error(`Failed report cards (quiz): ${quizAttemptsResult.error.message}`);
  }

  type GradeProgramRow = {
    participant_id: string | null;
    score_final: number | null;
    assignments: { program_sessions: { day_number: number | null }[] | null }[] | null;
  };

  const attendanceByParticipant = new Map(attendanceRows.map((row) => [row.participant_id, row]));
  const gradeByParticipant = new Map<string, { assignments: number[]; finalProjects: number[]; all: number[] }>();

  for (const row of (gradesResult.data ?? []) as GradeProgramRow[]) {
    if (!row.participant_id) continue;
    const dayNumber = row.assignments?.[0]?.program_sessions?.[0]?.day_number ?? 0;
    const score = Number(row.score_final ?? 0);
    const current = gradeByParticipant.get(row.participant_id) ?? {
      assignments: [],
      finalProjects: [],
      all: [],
    };
    if (dayNumber >= 13) current.finalProjects.push(score);
    else current.assignments.push(score);
    current.all.push(score);
    gradeByParticipant.set(row.participant_id, current);
  }

  const quizReleasedDayCount = quizOverview.releasedDayCount;
  const quizByParticipant = new Map<
    string,
    Map<number, { answered: number; scoreTotal: number; scoreCount: number }>
  >();

  for (const row of quizAttemptsResult.data ?? []) {
    const participantMap = quizByParticipant.get(row.participant_id) ?? new Map();
    const dayStats = participantMap.get(row.material_day) ?? { answered: 0, scoreTotal: 0, scoreCount: 0 };
    if (row.is_completed) dayStats.answered += 1;
    dayStats.scoreTotal += Number(row.score_percent ?? 0);
    dayStats.scoreCount += 1;
    participantMap.set(row.material_day, dayStats);
    quizByParticipant.set(row.participant_id, participantMap);
  }

  const rows = (participantsResult.data ?? []).map((participant) => {
    const attendance = attendanceByParticipant.get(participant.id);
    const scores = gradeByParticipant.get(participant.id) ?? { assignments: [], finalProjects: [], all: [] };
    const participantQuizMap = quizByParticipant.get(participant.id) ?? new Map();
    const quizDaysStarted = Array.from(participantQuizMap.values()).filter((item) => item.answered > 0).length;
    const quizDaysCompleted = Array.from(participantQuizMap.values()).filter((item) => item.answered >= 2).length;
    const quizAverageScore =
      participantQuizMap.size > 0
        ? Math.round(
            Array.from(participantQuizMap.values()).reduce(
              (sum, item) => sum + item.scoreTotal / Math.max(1, item.scoreCount),
              0,
            ) / participantQuizMap.size,
          )
        : 0;
    const quizCompletionPercent =
      quizReleasedDayCount > 0 ? Number(((quizDaysCompleted / quizReleasedDayCount) * 100).toFixed(1)) : 0;
    const assignmentAverage = average(scores.assignments);
    const finalProjectAverage = average(scores.finalProjects);
    const overallGradeAverage = average(scores.all);
    const attendancePercent = attendance?.percentage ?? 0;
    const programFinalScore = computeProgramFinalScore({
      attendancePercent,
      assignmentAverage,
      finalProjectAverage,
    });
    const passProgram = Boolean(attendance?.pass_minimum) && programFinalScore >= 70;

    return {
      participant_id: participant.id,
      full_name: participant.full_name ?? "-",
      attendance_hadir: attendance?.hadir_count ?? 0,
      attendance_izin: attendance?.izin_count ?? 0,
      attendance_alpa: attendance?.alpa_count ?? 0,
      attendance_percent: attendancePercent,
      attendance_pass_minimum: Boolean(attendance?.pass_minimum),
      quiz_days_started: quizDaysStarted,
      quiz_days_completed: quizDaysCompleted,
      quiz_released_day_count: quizReleasedDayCount,
      quiz_completion_percent: quizCompletionPercent,
      quiz_average_score: quizAverageScore,
      assignment_average: assignmentAverage,
      final_project_average: finalProjectAverage,
      overall_grade_average: overallGradeAverage,
      graded_count: scores.all.length,
      day_five_warning: Boolean(attendance?.day_five_alpa),
      attendance_penalty: attendance?.warning_penalty ?? 0,
      program_final_score: programFinalScore,
      pass_program: passProgram,
    };
  });

  return rows.sort((a, b) => b.program_final_score - a.program_final_score || a.full_name.localeCompare(b.full_name));
}

export function toCsv(rows: Record<string, unknown>[]) {
  if (rows.length === 0) return "";

  const headers = Object.keys(rows[0]);
  const escape = (value: unknown) => {
    const text = String(value ?? "");
    if (text.includes(",") || text.includes("\n") || text.includes('"')) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  };

  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => escape(row[h])).join(","));
  }

  return lines.join("\n");
}
