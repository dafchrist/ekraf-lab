import { PROGRAM_SESSIONS } from "@/lib/programSchedule";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type QuizAttemptRow = {
  participant_id: string;
  material_day: number;
  question_index: number;
  answer_text: string;
  score_percent: number;
  is_completed: boolean;
  updated_at: string;
  profiles: { full_name: string | null }[] | null;
};

function getTodayDateInJakarta() {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value ?? "1970";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

function getReleasedDays() {
  const today = getTodayDateInJakarta();
  return PROGRAM_SESSIONS.filter((session) => session.date <= today).map((session) => session.day);
}

function getTotalQuestionsByDay() {
  return 2;
}

export async function getPesertaQuizProgress(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("material_quiz_attempts")
    .select("material_day, question_index, score_percent, is_completed")
    .eq("participant_id", userId);

  if (error) {
    throw new Error(`Failed to fetch participant quiz progress: ${error.message}`);
  }

  const grouped = new Map<number, { answered: number; scoreTotal: number; scoreCount: number }>();
  for (const row of data ?? []) {
    const current = grouped.get(row.material_day) ?? { answered: 0, scoreTotal: 0, scoreCount: 0 };
    if (row.is_completed) current.answered += 1;
    current.scoreTotal += Number(row.score_percent ?? 0);
    current.scoreCount += 1;
    grouped.set(row.material_day, current);
  }

  const releasedDays = getReleasedDays();
  const daysStarted = Array.from(grouped.values()).filter((item) => item.answered > 0).length;
  const daysCompleted = Array.from(grouped.entries()).filter(([, item]) => {
    const totalQuestions = getTotalQuestionsByDay();
    return item.answered >= totalQuestions;
  }).length;

  const averageQuizScore =
    grouped.size > 0
      ? Math.round(
          Array.from(grouped.values()).reduce((sum, item) => sum + item.scoreTotal / Math.max(1, item.scoreCount), 0) /
            grouped.size,
        )
      : 0;

  return {
    releasedDayCount: releasedDays.length,
    daysStarted,
    daysCompleted,
    averageQuizScore,
    completionPercent:
      releasedDays.length > 0 ? Number(((daysCompleted / releasedDays.length) * 100).toFixed(1)) : 0,
  };
}

export async function getMentorQuizOverview() {
  const supabase = await createSupabaseServerClient();
  const [attemptsResult, participantsResult] = await Promise.all([
    supabase
      .from("material_quiz_attempts")
      .select("participant_id, material_day, score_percent, is_completed"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "peserta")
      .eq("is_active", true),
  ]);

  if (attemptsResult.error) {
    throw new Error(`Failed to fetch mentor quiz overview: ${attemptsResult.error.message}`);
  }

  const attempts = attemptsResult.data ?? [];
  const participantCount = participantsResult.count ?? 0;
  const releasedDays = getReleasedDays();

  const grouped = new Map<string, { day: number; answered: number; scoreTotal: number; scoreCount: number }>();
  for (const row of attempts) {
    const key = `${row.participant_id}-${row.material_day}`;
    const current = grouped.get(key) ?? {
      day: row.material_day,
      answered: 0,
      scoreTotal: 0,
      scoreCount: 0,
    };
    if (row.is_completed) current.answered += 1;
    current.scoreTotal += Number(row.score_percent ?? 0);
    current.scoreCount += 1;
    grouped.set(key, current);
  }

  const completedGroups = Array.from(grouped.values()).filter((item) => item.answered >= getTotalQuestionsByDay()).length;
  const participantsStarted = new Set(attempts.filter((row) => row.is_completed).map((row) => row.participant_id)).size;
  const averageQuizScore =
    grouped.size > 0
      ? Math.round(
          Array.from(grouped.values()).reduce((sum, item) => sum + item.scoreTotal / Math.max(1, item.scoreCount), 0) /
            grouped.size,
        )
      : 0;

  const totalPossibleGroups = participantCount * releasedDays.length;
  const completionPercent =
    totalPossibleGroups > 0 ? Number(((completedGroups / totalPossibleGroups) * 100).toFixed(1)) : 0;

  return {
    participantsStarted,
    participantCount,
    releasedDayCount: releasedDays.length,
    completedGroups,
    averageQuizScore,
    completionPercent,
  };
}

export async function getMentorQuizRows(dayFilter?: number) {
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("material_quiz_attempts")
    .select(
      "participant_id, material_day, question_index, answer_text, score_percent, is_completed, updated_at, profiles(full_name)",
    )
    .order("updated_at", { ascending: false });

  if (dayFilter) {
    query = query.eq("material_day", dayFilter);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch mentor quiz rows: ${error.message}`);
  }

  const grouped = new Map<
    string,
    {
      participant_id: string;
      participant_name: string;
      day: number;
      module_title: string;
      answered_count: number;
      total_questions: number;
      average_score: number;
      updated_at: string;
      answers: Array<{ question_index: number; answer_text: string; score_percent: number }>;
    }
  >();

  for (const row of (data ?? []) as QuizAttemptRow[]) {
    const key = `${row.participant_id}-${row.material_day}`;
    const existing = grouped.get(key);
    const moduleTitle =
      PROGRAM_SESSIONS.find((session) => session.day === row.material_day)?.moduleTitle ?? `Hari ${row.material_day}`;

    if (!existing) {
      grouped.set(key, {
        participant_id: row.participant_id,
        participant_name: row.profiles?.[0]?.full_name ?? "-",
        day: row.material_day,
        module_title: moduleTitle,
        answered_count: row.is_completed ? 1 : 0,
        total_questions: getTotalQuestionsByDay(),
        average_score: Number(row.score_percent ?? 0),
        updated_at: row.updated_at,
        answers: [
          {
            question_index: row.question_index,
            answer_text: row.answer_text,
            score_percent: Number(row.score_percent ?? 0),
          },
        ],
      });
      continue;
    }

    existing.answered_count += row.is_completed ? 1 : 0;
    existing.average_score = Number(
      (
        (existing.average_score * existing.answers.length + Number(row.score_percent ?? 0)) /
        (existing.answers.length + 1)
      ).toFixed(0),
    );
    if (new Date(row.updated_at).getTime() > new Date(existing.updated_at).getTime()) {
      existing.updated_at = row.updated_at;
    }
    existing.answers.push({
      question_index: row.question_index,
      answer_text: row.answer_text,
      score_percent: Number(row.score_percent ?? 0),
    });
    grouped.set(key, existing);
  }

  return Array.from(grouped.values()).sort((a, b) => {
    if (a.day === b.day) return a.participant_name.localeCompare(b.participant_name);
    return a.day - b.day;
  });
}
