import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { getMentorSubmissions } from "@/features/assignments/services/assignment-service";
import { gradeSubmissionAction } from "@/features/grading/actions/grade-submission";
import {
  computeAutoScore,
  computeComponentAutoContribution,
  computeComponentManualContribution,
  computeFinalScore,
  getGradeBySubmissionId,
  recoverManualCriterionRawScore,
} from "@/features/grading/services/grading-service";
import { resolveAssignmentRubric } from "@/features/grading/services/rubric-service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ submissionId?: string; success?: string; error?: string }>;
};

export default async function MentorGradingPage({ searchParams }: PageProps) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const params = await searchParams;
  const submissions = await getMentorSubmissions();
  const selected = submissions.find((row) => row.id === params.submissionId) ?? submissions[0];
  const grade = selected ? await getGradeBySubmissionId(selected.id) : null;
  const manualScorePreview = Number(grade?.score_manual ?? 0);
  const penaltyPreview = Number(grade?.penalty_late ?? 0);

  let rubricPreview: ReturnType<typeof resolveAssignmentRubric> = [];
  let scoreAutoPreview = 0;
  let existingComponentByKey = new Map<string, { weight_percent: number; score_manual: number }>();
  if (selected) {
    const supabase = await createSupabaseServerClient();
    const { data: assignment } = await supabase
      .from("assignments")
      .select("submission_mode, rubric_config, program_sessions(day_number)")
      .eq("id", selected.assignment_id)
      .single();
    const joinedSession = assignment?.program_sessions as
      | { day_number?: number | null }
      | Array<{ day_number?: number | null }>
      | null
      | undefined;
    const dayNumber = Array.isArray(joinedSession)
      ? joinedSession[0]?.day_number
      : joinedSession?.day_number;

    rubricPreview = resolveAssignmentRubric({
      rubricConfig: assignment?.rubric_config,
      submissionMode: (assignment?.submission_mode ?? "file") as "file" | "git",
      dayNumber,
    });

    scoreAutoPreview = Number(grade?.score_auto ?? computeAutoScore({
      submissionMode: (assignment?.submission_mode ?? "file") as "file" | "git",
      filePath: selected.file_path,
      repoUrl: selected.repo_url,
      liveUrl: selected.live_url,
    }));

    if (grade?.id) {
      const { data: components } = await supabase
        .from("grade_components")
        .select("criterion_key, weight_percent, score_manual")
        .eq("grade_id", grade.id);

      existingComponentByKey = new Map(
        (components ?? []).map((row) => [
          row.criterion_key,
          {
            weight_percent: Number(row.weight_percent ?? 0),
            score_manual: Number(row.score_manual ?? 0),
          },
        ]),
      );
    }
  }

  return (
    <AppShell title="Penilaian Mentor" subtitle="Berikan nilai manual dan feedback. Skor otomatis dihitung sistem.">
      <div className={styles.topBar}>
        <Badge tone="neutral">Submission: {submissions.length}</Badge>
        <Link href="/dashboard/mentor/tugas" className={styles.backLink}>
          Kembali ke Tugas Mentor
        </Link>
      </div>

      {submissions.length === 0 ? (
        <div className={styles.section}>
          <EmptyState title="Belum ada submission" message="Penilaian dimulai setelah peserta submit tugas." />
        </div>
      ) : (
        <>
          <section className={styles.section}>
            <form method="get" className={styles.formRow}>
              <select
                name="submissionId"
                defaultValue={selected?.id}
                className={styles.select}
              >
                {submissions.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.participant_name} · {row.assignment_title} · submission
                  </option>
                ))}
              </select>
              <SubmitButton idleText="Pilih" pendingText="Memuat..." className={styles.button} />
            </form>
          </section>

          {selected ? (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{selected.assignment_title}</h2>
              <p className={styles.itemSub}>
                Peserta: {selected.participant_name} · Submission tunggal ·
                {" "}
                {selected.is_late ? `late (${selected.late_days} hari)` : "on-time"}
              </p>
              <div className={styles.itemActions}>
                {selected.file_url ? (
                  <a href={selected.file_url} target="_blank" rel="noreferrer" className={styles.backLink}>
                    Lihat file
                  </a>
                ) : null}
                {selected.file_path ? (
                  <Link href={`/dashboard/mentor/submission/${selected.id}`} className={styles.backLink}>
                    Buka viewer
                  </Link>
                ) : null}
                {selected.repo_url ? (
                  <a href={selected.repo_url} target="_blank" rel="noreferrer" className={styles.backLink}>
                    Repo
                  </a>
                ) : null}
                {selected.live_url ? (
                  <a href={selected.live_url} target="_blank" rel="noreferrer" className={styles.backLink}>
                    Live
                  </a>
                ) : null}
              </div>

              {rubricPreview.length > 0 ? (
                <section className={styles.section}>
                  <h3 className={styles.sectionTitle}>Preview Rubrik Penilaian</h3>
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Kriteria</th>
                          <th>Bobot</th>
                          <th>Auto (kontribusi)</th>
                          <th>Manual (kontribusi)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rubricPreview.map((criterion) => {
                          const existing = existingComponentByKey.get(criterion.key);
                          const autoContribution = computeComponentAutoContribution({
                            rawCriterionScore: scoreAutoPreview,
                            weightPercent: criterion.weight_percent,
                          });
                          const manualContribution = existing
                            ? Number(existing.score_manual.toFixed(2))
                            : computeComponentManualContribution({
                              rawCriterionScore: manualScorePreview,
                              weightPercent: criterion.weight_percent,
                            });
                          return (
                            <tr key={criterion.key}>
                              <td>{criterion.label}</td>
                              <td>{criterion.weight_percent}%</td>
                              <td>{autoContribution}</td>
                              <td>{manualContribution}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className={styles.itemSub}>
                    Estimasi nilai akhir saat ini: {computeFinalScore({
                      scoreAuto: scoreAutoPreview,
                      scoreManual: manualScorePreview,
                      penaltyLate: penaltyPreview,
                    })}
                  </p>
                </section>
              ) : null}

              <form action={gradeSubmissionAction} className={styles.formGrid}>
                <input type="hidden" name="submission_id" value={selected.id} />
                <p>
                  <strong>Skor otomatis:</strong> {grade?.score_auto ?? 0}
                </p>
                <p>
                  <strong>Penalty telat:</strong> {grade?.penalty_late ?? 0}
                </p>
                <p className={styles.itemSub}>
                  Nilai manual dihitung otomatis dari input per kriteria rubrik.
                </p>
                {rubricPreview.map((criterion) => {
                  const existing = existingComponentByKey.get(criterion.key);
                  const rawDefault = existing && existing.weight_percent > 0
                    ? recoverManualCriterionRawScore({
                      storedContribution: existing.score_manual,
                      weightPercent: existing.weight_percent,
                    })
                    : 0;
                  return (
                    <div key={criterion.key} className={styles.formRow}>
                      <label style={{ minWidth: 220 }}>
                        {criterion.label} ({criterion.weight_percent}%)
                      </label>
                      <input
                        type="number"
                        name={`manual_${criterion.key}`}
                        min={0}
                        max={100}
                        step="0.1"
                        defaultValue={rawDefault}
                        className={styles.input}
                        required
                      />
                    </div>
                  );
                })}
                <textarea
                  name="feedback"
                  defaultValue={grade?.feedback ?? ""}
                  rows={4}
                  placeholder="Feedback mentor"
                  className={styles.textarea}
                />
                <SubmitButton idleText="Simpan Nilai" pendingText="Menyimpan nilai..." className={styles.button} />
              </form>

              {grade ? (
                <div className={styles.section}>
                  <Badge tone="success">Nilai akhir saat ini: {grade.score_final}</Badge>
                </div>
              ) : null}
            </section>
          ) : null}
        </>
      )}
    </AppShell>
  );
}
