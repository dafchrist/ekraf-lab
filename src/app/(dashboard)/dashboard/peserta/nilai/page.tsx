import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SimpleTable } from "@/components/ui/simple-table";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { getPesertaGrades } from "@/features/grading/services/grading-service";
import { getPesertaDashboardSummary } from "@/features/reports/services/report-service";

export const dynamic = "force-dynamic";

export default async function PesertaGradesPage() {
  const role = await getCurrentUserRole();
  if (role === "admin_mentor") {
    redirect("/dashboard/mentor/nilai");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const grades = await getPesertaGrades(user.id);
  const summary = await getPesertaDashboardSummary(user.id);
  const average =
    grades.length > 0
      ? Number((grades.reduce((sum, row) => sum + Number(row.score_final ?? 0), 0) / grades.length).toFixed(1))
      : 0;

  return (
    <AppShell title="Nilai Saya" subtitle="Ringkasan nilai tugas dan feedback mentor.">
      <div className={styles.topBar}>
        <Badge tone="neutral">Rata-rata: {average}</Badge>
        {summary.dayFiveWarning ? (
          <Badge tone="warning">Peringatan Hari 5: penalty -{summary.attendancePenalty}</Badge>
        ) : null}
        <Badge tone={summary.passProgram ? "success" : "warning"}>
          Nilai akhir program: {summary.programFinalScore} ({summary.passProgram ? "lulus" : "belum"})
        </Badge>
        <Link href="/dashboard/peserta" className={styles.backLink}>
          Kembali ke Dashboard Peserta
        </Link>
      </div>

      <section className={styles.section}>
        {grades.length === 0 ? (
          <EmptyState title="Belum ada nilai" message="Nilai akan muncul setelah mentor melakukan penilaian." />
        ) : (
          <>
            <SimpleTable
              headers={["Tugas", "Skor Auto", "Manual", "Penalty", "Final", "Feedback"]}
              rows={grades.map((row) => [
                row.assignment_title,
                String(row.score_auto),
                String(row.score_manual),
                String(row.penalty_late),
                String(row.score_final),
                row.feedback ?? "-",
              ])}
            />
            <div className={styles.cardList}>
              {grades.map((row) => (
                <article key={row.id} className={styles.itemCard}>
                  <div className={styles.itemMeta}>
                    <Badge tone="neutral">{row.assignment_title}</Badge>
                    <Badge tone="neutral">
                      Day {row.assignment_day ?? "-"} {row.assignment_phase ? `· ${row.assignment_phase}` : ""}
                    </Badge>
                    <Badge tone="success">Final: {row.score_final}</Badge>
                  </div>
                  {row.components && row.components.length > 0 ? (
                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>Kriteria</th>
                            <th>Bobot</th>
                            <th>Kontribusi Auto</th>
                            <th>Kontribusi Manual</th>
                            <th>Total Kontribusi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {row.components.map((component) => {
                            const totalContribution = Number(
                              (Number(component.score_auto ?? 0) + Number(component.score_manual ?? 0)).toFixed(2),
                            );
                            return (
                              <tr key={`${row.id}-${component.criterion_key}`}>
                                <td>{component.note ?? component.criterion_key}</td>
                                <td>{component.weight_percent}%</td>
                                <td>{component.score_auto}</td>
                                <td>{component.score_manual}</td>
                                <td>{totalContribution}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className={styles.itemSub}>Belum ada breakdown rubrik untuk nilai ini.</p>
                  )}
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </AppShell>
  );
}
