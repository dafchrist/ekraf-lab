import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AssignmentItem, SubmissionItem } from "@/features/assignments/types/assignment";

const SUBMISSION_BUCKET = "assignment-submissions";

type SessionJoinRow = {
  day_number: number | null;
  session_date: string | null;
  module_title: string | null;
  phase: string | null;
  is_assessment: boolean | null;
};

type AssignmentQueryRow = {
  id: string;
  session_id: string;
  title: string;
  description: string | null;
  due_at: string;
  submission_mode: "file" | "git";
  required_file_types: string[] | null;
  max_score: number | null;
  is_published: boolean;
  rubric_config: unknown;
  program_sessions: SessionJoinRow | SessionJoinRow[] | null;
};

type SubmissionQueryRow = Omit<SubmissionItem, "file_url">;

type MentorSubmissionQueryRow = SubmissionQueryRow & {
  participant_profile: { full_name: string | null } | { full_name: string | null }[] | null;
  assignment_item: { title: string | null } | { title: string | null }[] | null;
};

function normalizeSession(value: SessionJoinRow | SessionJoinRow[] | null) {
  const row = Array.isArray(value) ? value[0] : value;
  return {
    day_number: row?.day_number ?? 0,
    session_date: row?.session_date ?? "",
    module_title: row?.module_title ?? "",
    phase: row?.phase ?? "",
    is_assessment: Boolean(row?.is_assessment),
  };
}

function toSingle<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) return value.length > 0 ? value[0] : null;
  return value;
}

function mapAssignment(row: AssignmentQueryRow): AssignmentItem {
  return {
    id: row.id,
    session_id: row.session_id,
    title: row.title,
    description: row.description,
    due_at: row.due_at,
    submission_mode: row.submission_mode,
    required_file_types: row.required_file_types ?? [],
    max_score: Number(row.max_score ?? 100),
    is_published: row.is_published,
    rubric_config: row.rubric_config ?? null,
    session: normalizeSession(row.program_sessions),
  };
}

function daysLate(submittedAtIso: string, dueAtIso: string) {
  const submitted = new Date(submittedAtIso).getTime();
  const due = new Date(dueAtIso).getTime();
  if (submitted <= due) return 0;
  return Math.ceil((submitted - due) / (1000 * 60 * 60 * 24));
}

export async function getSessionsForAssignments() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("program_sessions")
    .select("id, day_number, session_date, module_title, phase, is_assessment, submission_mode")
    .order("day_number", { ascending: true });

  if (error) throw new Error(`Failed to fetch sessions: ${error.message}`);
  return data ?? [];
}

export async function getMentorAssignments() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("assignments")
    .select(
      "id, session_id, title, description, due_at, submission_mode, required_file_types, max_score, is_published, rubric_config, program_sessions(day_number, session_date, module_title, phase, is_assessment)",
    )
    .order("due_at", { ascending: true });

  if (error) throw new Error(`Failed to fetch assignments: ${error.message}`);
  return (data ?? []).map(mapAssignment);
}

export async function getPesertaAssignmentsWithStatus(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data: assignmentsRaw, error: assignmentError } = await supabase
    .from("assignments")
    .select(
      "id, session_id, title, description, due_at, submission_mode, required_file_types, max_score, is_published, rubric_config, program_sessions(day_number, session_date, module_title, phase, is_assessment)",
    )
    .eq("is_published", true)
    .order("due_at", { ascending: true });

  if (assignmentError) throw new Error(`Failed to fetch assignments: ${assignmentError.message}`);

  const assignments = (assignmentsRaw ?? []).map(mapAssignment);

  const { data: submissionsRaw, error: submissionError } = await supabase
    .from("submissions")
    .select(
      "id, assignment_id, participant_id, attempt_number, state, file_path, file_name, repo_url, live_url, submitted_at, is_late, late_days",
    )
    .eq("participant_id", userId)
    .order("submitted_at", { ascending: false });

  if (submissionError) throw new Error(`Failed to fetch submissions: ${submissionError.message}`);

  const latestByAssignment = new Map<string, SubmissionQueryRow>();
  for (const row of submissionsRaw ?? []) {
    if (!latestByAssignment.has(row.assignment_id)) latestByAssignment.set(row.assignment_id, row);
  }

  const now = Date.now();

  return assignments.map((assignment) => {
    const latest = latestByAssignment.get(assignment.id);
    let status: "on-time" | "late" | "missing" | "not-submitted" = "not-submitted";
    if (latest) {
      status = latest.is_late ? "late" : "on-time";
    } else if (new Date(assignment.due_at).getTime() < now) {
      status = "missing";
    }

    return {
      assignment,
      latestSubmission: latest ?? null,
      status,
    };
  });
}

export async function getMentorSubmissions(assignmentId?: string) {
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("submissions")
    .select(
      "id, assignment_id, participant_id, attempt_number, state, file_path, file_name, repo_url, live_url, submitted_at, is_late, late_days, participant_profile:profiles!submissions_participant_id_fkey(full_name), assignment_item:assignments!submissions_assignment_id_fkey(title)",
    )
    .order("submitted_at", { ascending: false });

  if (assignmentId) {
    query = query.eq("assignment_id", assignmentId);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Failed to fetch mentor submissions: ${error.message}`);

  const mappedRaw = await Promise.all(
    ((data ?? []) as MentorSubmissionQueryRow[]).map(async (row) => {
      let fileUrl: string | null = null;
      if (row.file_path) {
        const { data: signed } = await supabase.storage
          .from(SUBMISSION_BUCKET)
          .createSignedUrl(row.file_path, 60 * 60);
        fileUrl = signed?.signedUrl ?? null;
      }
      return {
        ...row,
        participant_name: toSingle(row.participant_profile)?.full_name ?? "-",
        assignment_title: toSingle(row.assignment_item)?.title ?? "-",
        file_url: fileUrl,
      };
    }),
  );

  // Keep latest submission per participant-assignment in mentor table.
  const latestByPair = new Map<string, (typeof mappedRaw)[number]>();
  for (const row of mappedRaw) {
    const key = `${row.assignment_id}:${row.participant_id}`;
    if (!latestByPair.has(key)) {
      latestByPair.set(key, row);
    }
  }

  return Array.from(latestByPair.values()).sort((a, b) => {
    const ta = new Date(a.submitted_at ?? 0).getTime();
    const tb = new Date(b.submitted_at ?? 0).getTime();
    return tb - ta;
  });
}

export async function getSubmissionHistory(assignmentId: string, participantId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("submissions")
    .select(
      "id, assignment_id, participant_id, attempt_number, state, file_path, file_name, repo_url, live_url, submitted_at, is_late, late_days",
    )
    .eq("assignment_id", assignmentId)
    .eq("participant_id", participantId)
    .order("attempt_number", { ascending: false });

  if (error) throw new Error(`Failed to fetch submission history: ${error.message}`);

  return Promise.all(
    (data ?? []).map(async (row): Promise<SubmissionItem> => {
      let fileUrl: string | null = null;
      if (row.file_path) {
        const { data: signed } = await supabase.storage
          .from(SUBMISSION_BUCKET)
          .createSignedUrl(row.file_path, 60 * 60);
        fileUrl = signed?.signedUrl ?? null;
      }
      return {
        ...row,
        file_url: fileUrl,
      };
    }),
  );
}

export async function prepareSubmissionPayload(params: {
  assignmentId: string;
  participantId: string;
  dueAt: string;
  submissionMode: "file" | "git";
  filePath: string | null;
  fileName: string | null;
  repoUrl: string | null;
  liveUrl: string | null;
}) {
  const nowIso = new Date().toISOString();
  const late = daysLate(nowIso, params.dueAt);

  return {
    assignment_id: params.assignmentId,
    participant_id: params.participantId,
    attempt_number: 1,
    state: "submitted" as const,
    file_path: params.filePath,
    file_name: params.fileName,
    repo_url: params.submissionMode === "git" ? params.repoUrl : null,
    live_url: params.submissionMode === "git" ? params.liveUrl : null,
    submitted_at: nowIso,
    is_late: late > 0,
    late_days: late,
  };
}
