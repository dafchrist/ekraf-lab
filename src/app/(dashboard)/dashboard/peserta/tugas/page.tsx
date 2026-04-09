import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { submitAssignmentAction } from "@/features/assignments/actions/submit-assignment";
import { getPesertaAssignmentsWithStatus } from "@/features/assignments/services/assignment-service";

export const dynamic = "force-dynamic";

export default async function PesertaTasksPage() {
  const role = await getCurrentUserRole();
  if (role === "admin_mentor") {
    redirect("/dashboard/mentor/tugas");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const assignmentRows = await getPesertaAssignmentsWithStatus(user.id);

  return (
    <AppShell title="Tugas Saya" subtitle="Submit tugas sesuai mode file atau git berdasarkan fase pembelajaran.">
      <div className={styles.topBar}>
        <Badge tone="neutral">Tugas tersedia: {assignmentRows.length}</Badge>
        <Link href="/dashboard/peserta" className={styles.backLink}>
          Kembali ke Dashboard Peserta
        </Link>
      </div>

      <section className={styles.section}>
        {assignmentRows.length === 0 ? (
          <EmptyState title="Belum ada tugas" message="Mentor belum mempublikasikan tugas." />
        ) : (
          <div className={styles.cardList}>
            {assignmentRows.map(({ assignment, latestSubmission, status }) => (
              <article key={assignment.id} className={styles.itemCard}>
                <div className={styles.itemMeta}>
                  <Badge tone={assignment.session.is_assessment ? "warning" : "neutral"}>
                    Hari {assignment.session.day_number}
                  </Badge>
                  <Badge tone="neutral">{assignment.submission_mode}</Badge>
                  <Badge tone={status === "on-time" ? "success" : status === "late" || status === "missing" ? "warning" : "neutral"}>
                    {status}
                  </Badge>
                </div>
                <h3 className={styles.itemTitle}>{assignment.title}</h3>
                <p className={styles.itemSub}>
                  Deadline: {new Date(assignment.due_at).toLocaleString("id-ID")}
                </p>
                {assignment.description ? <p className={styles.itemText}>{assignment.description}</p> : null}

                <form action={submitAssignmentAction} className={styles.formGrid}>
                  <input type="hidden" name="assignment_id" value={assignment.id} />
                  {assignment.submission_mode === "file" ? (
                    <>
                      {(() => {
                        const accept = assignment.required_file_types.length > 0
                          ? assignment.required_file_types.map((ext) => `.${ext.toLowerCase()}`).join(",")
                          : undefined;
                        return (
                          <input
                            type="file"
                            name="file_upload"
                            className={styles.fileInput}
                            accept={accept}
                            required
                          />
                        );
                      })()}
                      {assignment.required_file_types.length > 0 ? (
                        <p className={styles.itemSub}>
                          Format disarankan: {assignment.required_file_types.join(", ")}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <input
                        name="repo_url"
                        placeholder="Repo URL"
                        className={styles.input}
                        required
                      />
                      <input
                        name="live_url"
                        placeholder="Live URL (opsional, direkomendasikan)"
                        className={styles.input}
                      />
                      <p className={styles.itemSub}>
                        Repo URL wajib. Live URL opsional, tetapi sangat disarankan jika project sudah bisa diakses publik.
                      </p>
                    </>
                  )}

                  <SubmitButton idleText="Kirim Submission" pendingText="Mengirim submission..." className={styles.button} />
                </form>

                {latestSubmission ? (
                  <p className={styles.itemSub}>
                    Submission terakhir ·
                    {" "}
                    {new Date(latestSubmission.submitted_at).toLocaleString("id-ID")}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
