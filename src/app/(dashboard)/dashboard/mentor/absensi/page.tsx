import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { SimpleTable } from "@/components/ui/simple-table";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { saveAttendanceAction } from "@/features/attendance/actions/save-attendance";
import {
  getActiveParticipants,
  getAttendanceBySession,
  getAttendanceRecap,
  getAttendanceSessions,
} from "@/features/attendance/services/attendance-service";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ day?: string; success?: string; error?: string }>;
};

export default async function MentorAttendancePage({ searchParams }: PageProps) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const params = await searchParams;
  const [sessions, participants, recapRows] = await Promise.all([
    getAttendanceSessions(),
    getActiveParticipants(),
    getAttendanceRecap(),
  ]);

  const selectedDay = Number(params.day ?? sessions[0]?.day_number ?? 1);
  const selectedSession = sessions.find((session) => session.day_number === selectedDay) ?? sessions[0];

  const attendanceRows = selectedSession ? await getAttendanceBySession(selectedSession.id) : [];
  const attendanceMap = new Map(
    attendanceRows.map((row) => [row.participant_id, { status: row.status, note: row.note ?? "" }]),
  );

  return (
    <AppShell
      title="Absensi Mentor"
      subtitle="Input status hadir/izin/alpa per sesi. Alpa pada Hari 5 memicu peringatan keras dan penalti nilai program, sedangkan diskualifikasi hanya berlaku saat alpa 4 kali berturut-turut."
    >
      <div className={styles.topBar}>
        <div className={styles.topMeta}>
          <Badge tone="neutral">Peserta aktif: {participants.length}</Badge>
          <Badge tone="warning">Minimum hadir: 13/16</Badge>
        </div>
        <Link href="/dashboard/mentor" className={styles.backLink}>
          Kembali ke Dashboard Mentor
        </Link>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Pilih Sesi</h2>
        <form method="get" className={styles.formRow}>
          <select
            name="day"
            defaultValue={String(selectedSession?.day_number ?? 1)}
            className={styles.select}
          >
            {sessions.map((session) => (
              <option key={session.id} value={session.day_number}>
                Hari {session.day_number} - {session.session_date}
              </option>
            ))}
          </select>
          <SubmitButton idleText="Tampilkan" pendingText="Memuat..." className={styles.button} />
        </form>
      </section>

      {selectedSession ? (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Input Absensi - Hari {selectedSession.day_number}</h2>
          <p className={styles.itemSub}>
            {selectedSession.module_title} · {selectedSession.session_date}
          </p>

          <form action={saveAttendanceAction} className={styles.section}>
            <input type="hidden" name="session_id" value={selectedSession.id} />
            <input type="hidden" name="day" value={String(selectedSession.day_number)} />
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Peserta</th>
                    <th>Status</th>
                    <th>Catatan</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((participant) => {
                    const row = attendanceMap.get(participant.id);
                    return (
                      <tr key={participant.id}>
                        <td>{participant.full_name}</td>
                        <td>
                          <select
                            name={`status_${participant.id}`}
                            defaultValue={row?.status ?? ""}
                            className={styles.select}
                          >
                            <option value="">-- pilih --</option>
                            <option value="hadir">Hadir</option>
                            <option value="izin">Izin</option>
                            <option value="alpa">Alpa</option>
                          </select>
                        </td>
                        <td>
                          <input
                            name={`note_${participant.id}`}
                            defaultValue={row?.note ?? ""}
                            placeholder="Opsional"
                            className={styles.input}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <SubmitButton idleText="Simpan Absensi" pendingText="Menyimpan absensi..." className={styles.button} />
          </form>
        </section>
      ) : null}

      <section className={styles.sectionLarge}>
        <h2 className={styles.sectionTitle}>Rekap Kehadiran Peserta</h2>
        <SimpleTable
          headers={["Nama", "Hadir", "Izin", "Alpa", "% Hadir", "Status"]}
          rows={recapRows.map((row) => [
            row.full_name,
            String(row.hadir_count),
            String(row.izin_count),
            String(row.alpa_count),
            `${row.percentage}%`,
            row.day_five_alpa
              ? `Peringatan Hari 5 (-${row.warning_penalty})`
              : row.pass_minimum
                ? "Lolos minimum"
                : "Belum memenuhi",
          ])}
        />
      </section>
    </AppShell>
  );
}
