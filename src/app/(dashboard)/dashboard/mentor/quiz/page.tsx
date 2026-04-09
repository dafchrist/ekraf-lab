import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import {
  getMentorQuizOverview,
  getMentorQuizRows,
} from "@/features/materials/services/material-quiz-service";
import { getMaterialSessions } from "@/features/materials/services/material-service";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ day?: string }>;
};

export default async function MentorQuizMonitoringPage({ searchParams }: PageProps) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const params = await searchParams;
  const selectedDay = params.day ? Number(params.day) : undefined;

  const [overview, rows, sessions] = await Promise.all([
    getMentorQuizOverview(),
    getMentorQuizRows(selectedDay),
    getMaterialSessions(),
  ]);

  return (
    <AppShell title="Monitoring Quiz Materi" subtitle="Pantau progress, skor, dan jawaban quiz peserta per day.">
      <div className={styles.topBar}>
        <div className={styles.topMeta}>
          <Badge tone="neutral">Peserta mulai quiz: {overview.participantsStarted}/{overview.participantCount}</Badge>
          <Badge tone="neutral">Hari rilis: {overview.releasedDayCount}</Badge>
          <Badge tone="neutral">Completion: {overview.completionPercent}%</Badge>
          <Badge tone="neutral">Rata-rata skor quiz: {overview.averageQuizScore}%</Badge>
        </div>
        <Link href="/dashboard/mentor" className={styles.backLink}>
          Kembali ke Dashboard Mentor
        </Link>
      </div>

      <section className={styles.section}>
        <form method="get" className={styles.formRow}>
          <select
            name="day"
            defaultValue={params.day ?? ""}
            className={styles.select}
          >
            <option value="">Semua hari</option>
            {sessions.map((session) => (
              <option key={session.id} value={session.day_number}>
                Hari {session.day_number}
              </option>
            ))}
          </select>
          <SubmitButton idleText="Tampilkan" pendingText="Memuat..." className={styles.button} />
        </form>
      </section>

      <section className={styles.section}>
        {rows.length === 0 ? (
          <EmptyState
            title="Belum ada jawaban quiz"
            message="Jawaban quiz peserta akan tampil di sini setelah mereka mengisi quiz materi."
          />
        ) : (
          <div className={styles.cardList}>
            {rows.map((row) => (
              <article key={`${row.participant_id}-${row.day}`} className={styles.itemCard}>
                <div className={styles.itemMeta}>
                  <Badge tone="neutral">Hari {row.day}</Badge>
                  <Badge tone="neutral">{row.participant_name}</Badge>
                  <Badge tone={row.answered_count >= row.total_questions ? "success" : "warning"}>
                    {row.answered_count}/{row.total_questions} terjawab
                  </Badge>
                  <Badge tone="neutral">Skor: {row.average_score}%</Badge>
                </div>
                <p className={styles.itemSub}>
                  {row.module_title} · Update terakhir: {new Date(row.updated_at).toLocaleString("id-ID")}
                </p>

                <div className={styles.cardList}>
                  {row.answers
                    .sort((a, b) => a.question_index - b.question_index)
                    .map((answer) => (
                      <details key={`${row.participant_id}-${row.day}-${answer.question_index}`}>
                        <summary className={styles.detailsSummary}>
                          Jawaban Q{answer.question_index + 1} · {answer.score_percent}%
                        </summary>
                        <p className={styles.detailsBody}>{answer.answer_text || "-"}</p>
                      </details>
                    ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
