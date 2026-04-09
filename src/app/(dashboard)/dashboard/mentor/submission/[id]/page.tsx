import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import featureStyles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { getSubmissionViewerData } from "@/features/assignments/services/submission-viewer-service";
import { runAutoGradeSubmissionAction } from "@/features/grading/actions/run-auto-grade-submission";
import { analyzeSubmissionViewerData } from "@/features/grading/services/submission-auto-analysis";
import localStyles from "./page.module.css";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ entry?: string; success?: string; error?: string }>;
};

function buildHref(id: string, entry?: string) {
  return entry
    ? `/dashboard/mentor/submission/${encodeURIComponent(id)}?entry=${encodeURIComponent(entry)}`
    : `/dashboard/mentor/submission/${encodeURIComponent(id)}`;
}

export default async function MentorSubmissionViewerPage({ params, searchParams }: PageProps) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const [{ id }, query] = await Promise.all([params, searchParams]);

  let viewer: Awaited<ReturnType<typeof getSubmissionViewerData>> | null = null;
  let errorMessage: string | null = null;

  try {
    viewer = await getSubmissionViewerData(id, query.entry);
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Gagal membuka isi submission.";
  }

  const analysis = viewer ? analyzeSubmissionViewerData(viewer) : null;

  return (
    <AppShell
      title="Viewer Submission"
      subtitle="Buka isi file tugas langsung dari dashboard mentor, termasuk eksplorasi ZIP dan preview HTML."
    >
      <div className={featureStyles.topBar}>
        <div className={featureStyles.topMeta}>
          <Badge tone="neutral">Review tugas</Badge>
          <Badge tone="success">ZIP viewer</Badge>
        </div>
        <div className={featureStyles.topMeta}>
          <Link href="/dashboard/mentor/tugas" className={featureStyles.backLink}>
            Kembali ke Tugas
          </Link>
          <Link href="/dashboard/mentor/nilai" className={featureStyles.backLink}>
            Kembali ke Penilaian
          </Link>
        </div>
      </div>

      {errorMessage ? (
        <section className={featureStyles.sectionLarge}>
          <EmptyState title="Viewer tidak bisa dibuka" message={errorMessage} />
        </section>
      ) : viewer ? (
        <>
          {query.success ? (
            <div className={featureStyles.successAlert}>{query.success}</div>
          ) : null}
          {query.error ? (
            <div className={featureStyles.errorAlert}>{query.error}</div>
          ) : null}
          {viewer.warningMessage ? (
            <div className={featureStyles.errorAlert}>{viewer.warningMessage}</div>
          ) : null}
          <section className={featureStyles.section}>
            <h2 className={featureStyles.sectionTitle}>{viewer.submission.assignment_title}</h2>
            <p className={featureStyles.mutedText}>
              Peserta: {viewer.submission.participant_name} ·
              {" "}
              {viewer.submission.is_late ? `late (${viewer.submission.late_days} hari)` : "on-time"} ·
              {" "}
              {new Date(viewer.submission.submitted_at).toLocaleString("id-ID")}
            </p>
            <div className={featureStyles.topMeta}>
              <Badge tone="neutral">Mode: {viewer.submission.submission_mode}</Badge>
              {viewer.submission.file_name ? <Badge tone="neutral">File: {viewer.submission.file_name}</Badge> : null}
              <Badge tone="neutral">Entry terbaca: {viewer.entries.length}</Badge>
              {viewer.submission.repo_url ? (
                <a href={viewer.submission.repo_url} target="_blank" rel="noreferrer" className={featureStyles.backLink}>
                  Repo
                </a>
              ) : null}
              {viewer.submission.live_url ? (
                <a href={viewer.submission.live_url} target="_blank" rel="noreferrer" className={featureStyles.backLink}>
                  Live
                </a>
              ) : null}
            </div>
            {analysis ? (
              <div className={featureStyles.itemCard}>
                <div className={featureStyles.itemMeta}>
                  <Badge tone="success">Skor auto: {analysis.score}</Badge>
                  <Badge tone="neutral">Hari {analysis.day ?? "-"}</Badge>
                  <Badge tone="neutral">
                    Lolos {analysis.checks.filter((item) => item.passed).length}/{analysis.checks.length}
                  </Badge>
                </div>
                <p className={featureStyles.itemText}>{analysis.summary}</p>
                <form action={runAutoGradeSubmissionAction} className={featureStyles.formRow}>
                  <input type="hidden" name="submission_id" value={viewer.submission.id} />
                  <SubmitButton
                    idleText="Simpan Analisis Otomatis"
                    pendingText="Memproses..."
                    className={featureStyles.button}
                  />
                  <Link
                    href={`/dashboard/mentor/nilai?submissionId=${encodeURIComponent(viewer.submission.id)}`}
                    className={featureStyles.backLink}
                  >
                    Buka Penilaian Manual
                  </Link>
                </form>
              </div>
            ) : null}
            {analysis ? (
              <div className={localStyles.metricsGrid}>
                {analysis.rubricScores.map((item) => (
                  <article key={item.rubricKey} className={localStyles.metricCard}>
                    <p className={localStyles.metricLabel}>{item.label}</p>
                    <p className={localStyles.metricValue}>{item.score}</p>
                    <p className={localStyles.metricSub}>
                      Status: {item.status} · Confidence: {item.confidence}% · Lolos {item.passedChecks}/{item.totalChecks}
                    </p>
                  </article>
                ))}
              </div>
            ) : null}
          </section>

          {viewer.submission.submission_mode !== "file" ? (
            <section className={featureStyles.sectionLarge}>
              <EmptyState
                title="Submission ini bukan file upload"
                message="Viewer ZIP hanya berlaku untuk submission mode file. Untuk mode git, gunakan link repo dan live."
              />
            </section>
          ) : viewer.entries.length === 0 ? (
            <section className={featureStyles.sectionLarge}>
              <EmptyState title="Isi file tidak ditemukan" message="File upload ada, tetapi viewer tidak menemukan entry yang dapat ditampilkan." />
            </section>
          ) : (
            <section className={localStyles.layout}>
              <aside className={`${localStyles.panel} ${localStyles.sidebar}`}>
                <h3 className={localStyles.sideTitle}>Daftar File</h3>
                <p className={localStyles.sideSub}>
                  Pilih file dari ZIP untuk membaca kode. Jika file HTML dipilih, viewer akan mencoba merender preview dasar.
                </p>
                <div className={localStyles.fileList}>
                  {viewer.entries.map((entry) => {
                    const active = entry.path === viewer.selectedEntry?.path;
                    return (
                      <Link
                        key={entry.path}
                        href={buildHref(viewer.submission.id, entry.path)}
                        className={`${localStyles.fileLink} ${active ? localStyles.fileLinkActive : ""}`}
                      >
                        <span>[{entry.extension || "file"}]</span>
                        <span>{entry.path}</span>
                      </Link>
                    );
                  })}
                </div>
              </aside>

              <div className={localStyles.panel}>
                {viewer.selectedEntry ? (
                  <>
                    <div className={localStyles.viewerHead}>
                      <div className={localStyles.metaRow}>
                        <Badge tone="neutral">{viewer.selectedEntry.extension || "file"}</Badge>
                        <Badge tone="neutral">{viewer.selectedEntry.isText ? "text" : "binary"}</Badge>
                        <Link
                          href={`/dashboard/mentor/nilai?submissionId=${encodeURIComponent(viewer.submission.id)}`}
                          className={featureStyles.backLink}
                        >
                          Nilai submission ini
                        </Link>
                      </div>
                      <p className={localStyles.path}>{viewer.selectedEntry.path}</p>
                    </div>

                    <div className={localStyles.split}>
                      <section className={localStyles.codeWrap}>
                        <div className={localStyles.codeTitle}>Isi File</div>
                        {viewer.selectedEntry.isText && viewer.selectedEntry.textContent ? (
                          <pre className={localStyles.codeBody}>
                            <code>{viewer.selectedEntry.textContent}</code>
                          </pre>
                        ) : (
                          <div className={localStyles.empty}>File biner tidak ditampilkan sebagai teks.</div>
                        )}
                      </section>

                      <section className={localStyles.previewWrap}>
                        <div className={localStyles.previewTitle}>Preview Render</div>
                        {viewer.previewHtml ? (
                          <iframe
                            title={`Preview ${viewer.selectedEntry.name}`}
                            srcDoc={viewer.previewHtml}
                            sandbox="allow-scripts allow-forms"
                            className={localStyles.previewFrame}
                          />
                        ) : (
                          <div className={localStyles.empty}>
                            Preview render tersedia saat Anda memilih file HTML yang bisa diproses.
                          </div>
                        )}
                      </section>
                    </div>
                  </>
                ) : (
                  <div className={localStyles.empty}>Pilih salah satu file untuk melihat isinya.</div>
                )}
              </div>
            </section>
          )}

          {analysis ? (
            <section className={featureStyles.sectionLarge}>
              <h3 className={featureStyles.sectionTitle}>Saran Penilaian</h3>
              <div className={localStyles.recommendList}>
                {analysis.recommendations.map((text, index) => (
                  <article key={`${index}:${text}`} className={localStyles.recommendItem}>
                    <p className={localStyles.recommendTitle}>Prioritas {index + 1}</p>
                    <p className={localStyles.recommendText}>{text}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {analysis ? (
            <section className={featureStyles.sectionLarge}>
              <h3 className={featureStyles.sectionTitle}>Skor Per Rubrik</h3>
              <div className={featureStyles.tableWrap}>
                <table className={featureStyles.table}>
                  <thead>
                    <tr>
                      <th>Rubrik</th>
                      <th>Bobot</th>
                      <th>Skor</th>
                      <th>Status</th>
                      <th>Confidence</th>
                      <th>Saran</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.rubricScores.map((item) => (
                      <tr key={item.rubricKey}>
                        <td>{item.label}</td>
                        <td>{item.weight}%</td>
                        <td>{item.score}</td>
                        <td>{item.status}</td>
                        <td>{item.confidence}%</td>
                        <td>{item.recommendation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {analysis ? (
            <section className={featureStyles.sectionLarge}>
              <h3 className={featureStyles.sectionTitle}>Ringkasan Analisis Otomatis</h3>
              <div className={featureStyles.tableWrap}>
                <table className={featureStyles.table}>
                  <thead>
                    <tr>
                      <th>Kriteria</th>
                      <th>Bobot</th>
                      <th>Status</th>
                      <th>Confidence</th>
                      <th>File sumber</th>
                      <th>Snippet</th>
                      <th>Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.checks.map((check) => (
                      <tr key={check.key}>
                        <td>{check.label}</td>
                        <td>{check.weight}%</td>
                        <td>{check.passed ? "lolos" : "belum"}</td>
                        <td>{check.confidence}%</td>
                        <td>
                          {check.evidencePaths.length > 0 ? (
                            <div className={featureStyles.itemMeta}>
                              {check.evidencePaths.map((path) => (
                                <Link
                                  key={`${check.key}:${path}`}
                                  href={buildHref(viewer.submission.id, path)}
                                  className={featureStyles.backLink}
                                >
                                  {path}
                                </Link>
                              ))}
                            </div>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td>
                          {check.evidenceSnippets.length > 0 ? (
                            <div className={featureStyles.itemMeta}>
                              {check.evidenceSnippets.slice(0, 3).map((snippet) => (
                                <span key={`${check.key}:${snippet}`}>{snippet}</span>
                              ))}
                            </div>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td>{check.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
        </>
      ) : null}
    </AppShell>
  );
}
