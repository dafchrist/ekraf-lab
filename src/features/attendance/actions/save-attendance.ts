"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { logActivityBestEffort } from "@/lib/audit/log-activity";
import { getMaxConsecutiveAlpa } from "@/features/attendance/services/attendance-rules";

const validStatuses = new Set(["hadir", "izin", "alpa"]);

function redirectWithError(message: string, day?: string): never {
  const dayQuery = day ? `&day=${encodeURIComponent(day)}` : "";
  redirect(`/dashboard/mentor/absensi?error=${encodeURIComponent(message)}${dayQuery}`);
}

export async function saveAttendanceAction(formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirectWithError("Akses ditolak.");
  }

  const sessionId = String(formData.get("session_id") ?? "");
  const day = String(formData.get("day") ?? "");

  if (!sessionId) {
    redirectWithError("Session tidak valid.", day);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirectWithError("Sesi login tidak valid.", day);
  }

  const { data: sessionRow, error: sessionError } = await supabase
    .from("program_sessions")
    .select("day_number")
    .eq("id", sessionId)
    .single();

  if (sessionError || !sessionRow) {
    redirectWithError(`Session absensi tidak ditemukan: ${sessionError?.message ?? "unknown error"}`, day);
  }

  const participantIds = Array.from(formData.keys())
    .filter((key) => key.startsWith("status_"))
    .map((key) => key.replace("status_", ""));

  const rowsToUpsert: Array<{
    session_id: string;
    participant_id: string;
    status: "hadir" | "izin" | "alpa";
    note: string | null;
    marked_by: string;
  }> = [];
  const participantIdsToDelete: string[] = [];

  for (const participantId of participantIds) {
    const status = String(formData.get(`status_${participantId}`) ?? "").trim();
    const noteRaw = String(formData.get(`note_${participantId}`) ?? "").trim();

    if (!status) {
      participantIdsToDelete.push(participantId);
      continue;
    }

    if (!validStatuses.has(status)) {
      continue;
    }

    rowsToUpsert.push({
      session_id: sessionId,
      participant_id: participantId,
      status: status as "hadir" | "izin" | "alpa",
      note: noteRaw || null,
      marked_by: user.id,
    });
  }

  if (rowsToUpsert.length > 0) {
    const { error } = await supabase
      .from("attendance_records")
      .upsert(rowsToUpsert, { onConflict: "session_id,participant_id" });
    if (error) {
      redirectWithError(`Gagal menyimpan absensi: ${error.message}`, day);
    }
  }

  if (participantIdsToDelete.length > 0) {
    const { error } = await supabase
      .from("attendance_records")
      .delete()
      .eq("session_id", sessionId)
      .in("participant_id", participantIdsToDelete);
    if (error) {
      redirectWithError(`Gagal membersihkan absensi kosong: ${error.message}`, day);
    }
  }

  const reviewedParticipantIds = Array.from(new Set(participantIds));
  let deactivatedParticipantIds: string[] = [];
  const disqualificationReasons: Record<string, string> = {};
  const warningParticipantIds: string[] = [];

  if (reviewedParticipantIds.length > 0) {
    const { data: recapRows, error: recapError } = await supabase
      .from("attendance_records")
      .select("participant_id, status, program_sessions(day_number)")
      .in("participant_id", reviewedParticipantIds);

    if (recapError) {
      redirectWithError(`Gagal menghitung rekap ketidakhadiran: ${recapError.message}`, day);
    }

    type AttendanceRecapJoinRow = {
      participant_id: string;
      status: "hadir" | "izin" | "alpa";
      program_sessions:
        | { day_number: number | null }
        | { day_number: number | null }[]
        | null;
    };

    const dayStatusByParticipant = new Map<
      string,
      Array<{ dayNumber: number; status: "hadir" | "izin" | "alpa" }>
    >();

    for (const row of (recapRows ?? []) as AttendanceRecapJoinRow[]) {
      const joined = Array.isArray(row.program_sessions)
        ? row.program_sessions[0]
        : row.program_sessions;
      const dayNumber = Number(joined?.day_number ?? 0);
      if (!dayNumber) continue;
      const current = dayStatusByParticipant.get(row.participant_id) ?? [];
      current.push({ dayNumber, status: row.status });
      dayStatusByParticipant.set(row.participant_id, current);
    }

    for (const row of rowsToUpsert) {
      const maxConsecutiveAlpa = getMaxConsecutiveAlpa(dayStatusByParticipant.get(row.participant_id) ?? []);
      if (row.status === "alpa" && sessionRow.day_number === 5 && maxConsecutiveAlpa < 4) {
        warningParticipantIds.push(row.participant_id);
      }
      if (maxConsecutiveAlpa >= 4) {
        disqualificationReasons[row.participant_id] = "alpa_4x_beruntun";
      }
    }

    deactivatedParticipantIds = Object.keys(disqualificationReasons);

    if (deactivatedParticipantIds.length > 0) {
      const { error: deactivateError } = await supabase
        .from("profiles")
        .update({ is_active: false })
        .eq("role", "peserta")
        .in("id", deactivatedParticipantIds);

      if (deactivateError) {
        redirectWithError(`Absensi tersimpan, tetapi gagal membekukan akun: ${deactivateError.message}`, day);
      }
    }
  }

  await logActivityBestEffort({
    supabase,
    actorId: user.id,
    action: "attendance.saved",
    entityType: "attendance_session",
    entityId: sessionId,
    payload: {
      day,
      upserted_count: rowsToUpsert.length,
      deleted_count: participantIdsToDelete.length,
      warning_count: warningParticipantIds.length,
      warning_participants: warningParticipantIds.map((participantId) => ({
        participant_id: participantId,
        reason: "alpa_pada_hari_5_penalty",
      })),
      deactivated_count: deactivatedParticipantIds.length,
      deactivated_participants: deactivatedParticipantIds.map((participantId) => ({
        participant_id: participantId,
        reason: disqualificationReasons[participantId],
      })),
    },
  });

  revalidatePath("/dashboard/mentor/absensi");
  revalidatePath("/dashboard/peserta/absensi");
  revalidatePath("/dashboard");
  const successParts = ["Absensi berhasil disimpan."];
  if (warningParticipantIds.length > 0) {
    successParts.push(
      `${warningParticipantIds.length} peserta mendapat peringatan keras Hari 5 dan penalti nilai program.`,
    );
  }
  if (deactivatedParticipantIds.length > 0) {
    successParts.push(`${deactivatedParticipantIds.length} akun peserta dibekukan karena sudah 4x alpa berturut-turut.`);
  }
  const successMessage = successParts.join(" ");
  redirect(`/dashboard/mentor/absensi?success=${encodeURIComponent(successMessage)}&day=${encodeURIComponent(day)}`);
}
