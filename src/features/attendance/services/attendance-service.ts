import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AttendanceParticipant,
  AttendanceRecap,
  AttendanceRecordRow,
  AttendanceSession,
} from "@/features/attendance/types/attendance";

const MINIMUM_ATTENDANCE_COUNT = 13;
export const DAY_FIVE_ABSENCE_PENALTY = 20;

export async function getAttendanceSessions() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("program_sessions")
    .select("id, day_number, session_date, phase, module_title")
    .order("day_number", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch sessions: ${error.message}`);
  }

  return (data ?? []) as AttendanceSession[];
}

export async function getActiveParticipants() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("role", "peserta")
    .eq("is_active", true)
    .order("full_name", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch participants: ${error.message}`);
  }

  return (data ?? []) as AttendanceParticipant[];
}

export async function getAttendanceBySession(sessionId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("attendance_records")
    .select("participant_id, status, note")
    .eq("session_id", sessionId);

  if (error) {
    throw new Error(`Failed to fetch attendance records: ${error.message}`);
  }

  return (data ?? []) as AttendanceRecordRow[];
}

export async function getAttendanceRecap() {
  const [participants, sessions] = await Promise.all([
    getActiveParticipants(),
    getAttendanceSessions(),
  ]);

  const supabase = await createSupabaseServerClient();
  const { data: records, error } = await supabase
    .from("attendance_records")
    .select("participant_id, status, program_sessions(day_number)");

  if (error) {
    throw new Error(`Failed to fetch attendance recap: ${error.message}`);
  }

  const totalSessions = sessions.length || 16;
  const grouped = new Map<string, { hadir: number; izin: number; alpa: number; dayFiveAlpa: boolean }>();
  type AttendanceRecapRow = {
    participant_id: string;
    status: "hadir" | "izin" | "alpa";
    program_sessions:
      | { day_number: number | null }
      | { day_number: number | null }[]
      | null;
  };

  for (const record of (records ?? []) as AttendanceRecapRow[]) {
    const counter = grouped.get(record.participant_id) ?? { hadir: 0, izin: 0, alpa: 0, dayFiveAlpa: false };
    const joined = Array.isArray(record.program_sessions)
      ? record.program_sessions[0]
      : record.program_sessions;
    if (record.status === "hadir") counter.hadir += 1;
    if (record.status === "izin") counter.izin += 1;
    if (record.status === "alpa") {
      counter.alpa += 1;
      if (joined?.day_number === 5) {
        counter.dayFiveAlpa = true;
      }
    }
    grouped.set(record.participant_id, counter);
  }

  return participants.map((participant) => {
    const counter = grouped.get(participant.id) ?? { hadir: 0, izin: 0, alpa: 0, dayFiveAlpa: false };
    const percentage = Number(((counter.hadir / totalSessions) * 100).toFixed(1));
    const recap: AttendanceRecap = {
      participant_id: participant.id,
      full_name: participant.full_name,
      hadir_count: counter.hadir,
      izin_count: counter.izin,
      alpa_count: counter.alpa,
      day_five_alpa: counter.dayFiveAlpa,
      warning_penalty: counter.dayFiveAlpa ? DAY_FIVE_ABSENCE_PENALTY : 0,
      percentage,
      pass_minimum: counter.hadir >= MINIMUM_ATTENDANCE_COUNT,
    };
    return recap;
  });
}

export async function getMyAttendanceView(userId: string) {
  const [sessions, myRecords] = await Promise.all([
    getAttendanceSessions(),
    (async () => {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from("attendance_records")
        .select("session_id, status, note")
        .eq("participant_id", userId);

      if (error) {
        throw new Error(`Failed to fetch personal attendance: ${error.message}`);
      }

      return data ?? [];
    })(),
  ]);

  const map = new Map(myRecords.map((record) => [record.session_id, record]));

  const rows = sessions.map((session) => {
    const record = map.get(session.id);
    return {
      day: session.day_number,
      date: session.session_date,
      module: session.module_title,
      status: record?.status ?? "belum-diisi",
      note: record?.note ?? "-",
    };
  });

  const hadirCount = rows.filter((row) => row.status === "hadir").length;
  const percentage = Number(((hadirCount / (sessions.length || 16)) * 100).toFixed(1));
  const dayFiveAlpa = rows.some((row) => row.day === 5 && row.status === "alpa");

  return {
    rows,
    hadirCount,
    percentage,
    day_five_alpa: dayFiveAlpa,
    warning_penalty: dayFiveAlpa ? DAY_FIVE_ABSENCE_PENALTY : 0,
    passMinimum: hadirCount >= MINIMUM_ATTENDANCE_COUNT,
  };
}
