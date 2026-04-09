import { DAY_FIVE_ABSENCE_PENALTY } from "@/features/attendance/services/attendance-service";
import { getMaxConsecutiveAlpa } from "@/features/attendance/services/attendance-rules";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ParticipantRow } from "@/features/participants/types/participant";

export async function listParticipants() {
  const supabase = await createSupabaseServerClient();

  const [profilesResult, attendanceResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, is_active, created_at")
      .eq("role", "peserta")
      .order("created_at", { ascending: true }),
    supabase
      .from("attendance_records")
      .select("participant_id, status, program_sessions(day_number)"),
  ]);

  if (profilesResult.error) {
    throw new Error(`Failed to fetch participants: ${profilesResult.error.message}`);
  }

  if (attendanceResult.error) {
    throw new Error(`Failed to fetch participant attendance recap: ${attendanceResult.error.message}`);
  }

  type AttendanceJoinRow = {
    participant_id: string;
    status: "hadir" | "izin" | "alpa";
    program_sessions:
      | { day_number: number | null }
      | { day_number: number | null }[]
      | null;
  };

  const alpaCountByParticipant = new Map<string, number>();
  const dayFiveAlpa = new Set<string>();
  const dayStatusByParticipant = new Map<
    string,
    Array<{ dayNumber: number; status: "hadir" | "izin" | "alpa" }>
  >();

  for (const row of (attendanceResult.data ?? []) as AttendanceJoinRow[]) {
    const joined = Array.isArray(row.program_sessions)
      ? row.program_sessions[0]
      : row.program_sessions;
    const dayNumber = Number(joined?.day_number ?? 0);
    if (!dayNumber) continue;
    const current = dayStatusByParticipant.get(row.participant_id) ?? [];
    current.push({ dayNumber, status: row.status });
    dayStatusByParticipant.set(row.participant_id, current);

    if (row.status !== "alpa") continue;
    alpaCountByParticipant.set(
      row.participant_id,
      (alpaCountByParticipant.get(row.participant_id) ?? 0) + 1,
    );
    if (dayNumber === 5) {
      dayFiveAlpa.add(row.participant_id);
    }
  }

  return ((profilesResult.data ?? []) as Array<{
    id: string;
    full_name: string;
    is_active: boolean;
    created_at: string;
  }>).map((row) => {
    const alpaCount = alpaCountByParticipant.get(row.id) ?? 0;
    const maxConsecutiveAlpa = getMaxConsecutiveAlpa(dayStatusByParticipant.get(row.id) ?? []);
    let statusLabel = "Aktif";
    let statusTone: ParticipantRow["status_tone"] = "success";
    let statusReason: string | null = null;

    if (!row.is_active) {
      statusLabel = maxConsecutiveAlpa >= 4 ? "Didiskualifikasi" : "Nonaktif";
      statusTone = "warning";
      statusReason = maxConsecutiveAlpa >= 4 ? "Sudah 4x alpa berturut-turut" : null;
    } else if (dayFiveAlpa.has(row.id)) {
      statusLabel = "Peringatan";
      statusTone = "warning";
      statusReason = `Alpa pada Hari 5 · penalti nilai program ${DAY_FIVE_ABSENCE_PENALTY} poin`;
    } else if (maxConsecutiveAlpa >= 3) {
      statusLabel = "Peringatan";
      statusTone = "warning";
      statusReason = "Sudah 3x alpa berturut-turut · 1x lagi akan didiskualifikasi";
    }

    return {
      ...row,
      alpa_count: alpaCount,
      status_label: statusLabel,
      status_tone: statusTone,
      status_reason: statusReason,
    };
  });
}

export async function getActiveParticipantCount() {
  const supabase = await createSupabaseServerClient();

  const { count, error } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "peserta")
    .eq("is_active", true);

  if (error) {
    throw new Error(`Failed to count participants: ${error.message}`);
  }

  return count ?? 0;
}
