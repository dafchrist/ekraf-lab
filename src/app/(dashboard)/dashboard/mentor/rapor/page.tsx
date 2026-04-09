import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SimpleTable } from "@/components/ui/simple-table";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { getMentorReportCardRows } from "@/features/reports/services/report-service";

export const dynamic = "force-dynamic";

function average(values: number[]) {
  if (values.length === 0) return 0;
  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1));
}

type MentorReportCardsPageProps = {
  searchParams?: Promise<{
    peserta?: string;
    pesertaId?: string;
    status?: string;
  }>;
};

export default async function MentorReportCardsPage({ searchParams }: MentorReportCardsPageProps) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") redirect("/dashboard/peserta");

  const params = (await searchParams) ?? {};
  const pesertaFilter = params.peserta?.trim() ?? "";
  const pesertaIdFilter = params.pesertaId?.trim() ?? "";
  const statusFilter = params.status?.trim() ?? "";
  const allRows = await getMentorReportCardRows();
  const rows = allRows.filter((row) => {
    const matchName =
      pesertaFilter.length > 0 ? row.full_name.toLowerCase().includes(pesertaFilter.toLowerCase()) : true;
    const matchId = pesertaIdFilter.length > 0 ? row.participant_id === pesertaIdFilter : true;
    const matchStatus =
      statusFilter === "lulus"
        ? row.pass_program
        : statusFilter === "belum"
          ? !row.pass_program
          : statusFilter === "kehadiran_kurang"
            ? !row.attendance_pass_minimum
            : true;
    return matchName && matchId && matchStatus;
  });
  const averageAttendance = average(rows.map((row) => row.attendance_percent));
  const averageQuiz = average(rows.map((row) => row.quiz_average_score));
  const averageProgramScore = average(rows.map((row) => row.program_final_score));
  const passCount = rows.filter((row) => row.pass_program).length;
  const warningCount = rows.filter((row) => row.day_five_warning).length;

  return (
    <AppShell
      title="Rapor Peserta"
      subtitle="Rekap gabungan nilai tugas, progres quiz, dan tingkat kehadiran untuk evaluasi batch."
    >
      <div className={styles.topBar}>
        <div className={styles.topMeta}>
          <Badge tone="neutral">Peserta: {rows.length}</Badge>
          <Badge tone="neutral">Rata-rata hadir: {averageAttendance}%</Badge>
          <Badge tone="neutral">Rata-rata quiz: {averageQuiz}%</Badge>
          <Badge tone="neutral">Rata-rata nilai akhir: {averageProgramScore}</Badge>
          <Badge tone={warningCount > 0 ? "warning" : "neutral"}>
            Warning Hari 5: {warningCount}
          </Badge>
          <Badge tone={passCount > 0 ? "success" : "warning"}>
            Lulus program: {passCount}/{rows.length}
          </Badge>
        </div>
        <Link href="/dashboard/mentor" className={styles.backLink}>
          Kembali ke Dashboard Mentor
        </Link>
      </div>

      <section className={styles.section}>
        <form className={styles.formRow} method="get">
          <input
            type="search"
            name="peserta"
            defaultValue={pesertaFilter}
            placeholder="Filter nama peserta"
            className={styles.input}
          />
          <select name="pesertaId" defaultValue={pesertaIdFilter} className={styles.select}>
            <option value="">Semua peserta</option>
            {allRows.map((row) => (
              <option key={row.participant_id} value={row.participant_id}>
                {row.full_name}
              </option>
            ))}
          </select>
          <select name="status" defaultValue={statusFilter} className={styles.select}>
            <option value="">Semua status</option>
            <option value="lulus">Lulus program</option>
            <option value="belum">Belum lulus</option>
            <option value="kehadiran_kurang">Kehadiran kurang</option>
          </select>
          <button type="submit" className={styles.button}>
            Terapkan Filter
          </button>
          {pesertaFilter || pesertaIdFilter || statusFilter ? (
            <Link href="/dashboard/mentor/rapor" className={styles.backLink}>
              Reset
            </Link>
          ) : null}
        </form>
        {pesertaFilter || pesertaIdFilter || statusFilter ? (
          <p className={styles.mutedText}>
            Filter aktif:
            {pesertaFilter ? <> nama mengandung <strong>{pesertaFilter}</strong></> : null}
            {pesertaIdFilter ? (
              <>
                {" "}
                {pesertaFilter ? "·" : ""} peserta spesifik{" "}
                <strong>{allRows.find((row) => row.participant_id === pesertaIdFilter)?.full_name ?? pesertaIdFilter}</strong>
              </>
            ) : null}
            {statusFilter ? (
              <>
                {" "}
                {(pesertaFilter || pesertaIdFilter) ? "·" : ""} status <strong>{statusFilter}</strong>
              </>
            ) : null}
          </p>
        ) : null}

        {rows.length === 0 ? (
          <EmptyState
            title={pesertaFilter ? "Peserta tidak ditemukan" : "Belum ada data rapor"}
            message={
              pesertaFilter
                ? "Ubah kata kunci filter atau reset filter untuk melihat semua peserta."
                : "Aktifkan peserta dan isi nilai agar rapor bisa dihitung."
            }
          />
        ) : (
          <>
            <SimpleTable
              headers={["Peserta", "Kehadiran", "Quiz", "Nilai Tugas", "Nilai Program", "Status"]}
              rows={rows.map((row) => [
                row.full_name,
                `${row.attendance_percent}%`,
                `${row.quiz_average_score}%`,
                String(row.overall_grade_average),
                `${row.program_final_score}${row.attendance_penalty > 0 ? ` (-${row.attendance_penalty})` : ""}`,
                row.pass_program ? "Lulus" : "Belum",
              ])}
            />

            <div className={styles.cardList}>
              {rows.map((row) => (
                <article key={row.participant_id} className={styles.itemCard}>
                  <div className={styles.itemMeta}>
                    <Badge tone="neutral">{row.full_name}</Badge>
                    <Badge tone={row.attendance_pass_minimum ? "success" : "warning"}>
                      Kehadiran {row.attendance_percent}%
                    </Badge>
                    <Badge tone="neutral">Quiz {row.quiz_average_score}%</Badge>
                    <Badge tone="neutral">Tugas {row.overall_grade_average}</Badge>
                    {row.attendance_penalty > 0 ? (
                      <Badge tone="warning">Penalty Hari 5: -{row.attendance_penalty}</Badge>
                    ) : null}
                    <Badge tone={row.pass_program ? "success" : "warning"}>
                      Nilai akhir {row.program_final_score}
                    </Badge>
                  </div>

                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Komponen</th>
                          <th>Ringkasan</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Kehadiran</td>
                          <td>
                            {row.attendance_hadir} hadir, {row.attendance_izin} izin, {row.attendance_alpa} alpa
                          </td>
                          <td>
                            {row.day_five_warning
                              ? `Peringatan Hari 5 · penalty -${row.attendance_penalty}`
                              : row.attendance_pass_minimum
                                ? "Memenuhi minimum"
                                : "Belum memenuhi"}
                          </td>
                        </tr>
                        <tr>
                          <td>Quiz</td>
                          <td>
                            {row.quiz_days_completed}/{row.quiz_released_day_count} hari selesai · mulai{" "}
                            {row.quiz_days_started} hari
                          </td>
                          <td>{row.quiz_completion_percent}% completion</td>
                        </tr>
                        <tr>
                          <td>Nilai Tugas</td>
                          <td>
                            Rata-rata tugas {row.assignment_average} · Final project {row.final_project_average}
                          </td>
                          <td>{row.graded_count} penilaian masuk</td>
                        </tr>
                        <tr>
                          <td>Rapor Program</td>
                          <td>
                            Nilai program {row.program_final_score} (komposisi: hadir, tugas, final project)
                          </td>
                          <td>{row.pass_program ? "Lulus program" : "Perlu tindak lanjut"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </AppShell>
  );
}
