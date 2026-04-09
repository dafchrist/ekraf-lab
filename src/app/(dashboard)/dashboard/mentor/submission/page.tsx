import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import {
  getMentorAssignments,
  getMentorSubmissions,
} from "@/features/assignments/services/assignment-service";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ assignmentId?: string }>;
};

export default async function MentorSubmissionListPage({ searchParams }: PageProps) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const params = await searchParams;
  const [assignments, submissions] = await Promise.all([
    getMentorAssignments(),
    getMentorSubmissions(params.assignmentId),
  ]);

  return (
    <AppShell
      title="Submission Mentor"
      subtitle="Pantau file tugas peserta secara terpisah dari modul assignment, lalu lanjutkan ke viewer atau penilaian."
    >
      <div className={styles.topBar}>
        <Badge tone="neutral">Total submission: {submissions.length}</Badge>
        <div className={styles.topMeta}>
          <Link href="/dashboard/mentor/tugas" className={styles.backLink}>
            Buka modul tugas
          </Link>
          <Link href="/dashboard/mentor/nilai" className={styles.backLink}>
            Buka modul penilaian
          </Link>
          <Link href="/dashboard/mentor" className={styles.backLink}>
            Kembali ke Dashboard Mentor
          </Link>
        </div>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Filter Submission</h2>
        <form method="get" className={styles.formRow}>
          <select name="assignmentId" defaultValue={params.assignmentId ?? ""} className={styles.select}>
            <option value="">Semua tugas</option>
            {assignments.map((assignment) => (
              <option key={assignment.id} value={assignment.id}>
                Hari {assignment.session.day_number} - {assignment.title}
              </option>
            ))}
          </select>
          <SubmitButton idleText="Terapkan" pendingText="Memuat..." className={styles.button} />
        </form>
      </section>

      <section className={styles.sectionLarge}>
        <h2 className={styles.sectionTitle}>Daftar File Tugas</h2>
        {submissions.length === 0 ? (
          <EmptyState title="Belum ada submission" message="Submission peserta akan tampil di sini setelah mereka mengumpulkan tugas." />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Peserta</th>
                  <th>Tugas</th>
                  <th>File</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((row) => (
                  <tr key={row.id}>
                    <td>{row.participant_name}</td>
                    <td>{row.assignment_title}</td>
                    <td>{row.file_name ?? "submission"}</td>
                    <td>{row.is_late ? `late (${row.late_days} hari)` : "on-time"}</td>
                    <td>
                      <div className={styles.itemMeta}>
                        {row.file_url ? (
                          <a href={row.file_url} target="_blank" rel="noreferrer" className={styles.backLink}>
                            File
                          </a>
                        ) : null}
                        {row.file_path ? (
                          <Link href={`/dashboard/mentor/submission/${row.id}`} className={styles.backLink}>
                            Viewer
                          </Link>
                        ) : null}
                        {row.repo_url ? (
                          <a href={row.repo_url} target="_blank" rel="noreferrer" className={styles.backLink}>
                            Repo
                          </a>
                        ) : null}
                        {row.live_url ? (
                          <a href={row.live_url} target="_blank" rel="noreferrer" className={styles.backLink}>
                            Live
                          </a>
                        ) : null}
                        <Link href={`/dashboard/mentor/nilai?submissionId=${row.id}`} className={styles.backLink}>
                          Nilai
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppShell>
  );
}
