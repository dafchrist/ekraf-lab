import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { createAssignmentAction } from "@/features/assignments/actions/create-assignment";
import {
  getMentorAssignments,
  getSessionsForAssignments,
} from "@/features/assignments/services/assignment-service";
import { RubricBuilder } from "@/features/grading/components/rubric-builder";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function MentorTasksPage() {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const [sessions, assignments] = await Promise.all([
    getSessionsForAssignments(),
    getMentorAssignments(),
  ]);

  return (
    <AppShell title="Tugas Mentor" subtitle="Kelola assignment, deadline, rubrik, dan publikasi tugas.">
      <div className={styles.topBar}>
        <Badge tone="neutral">Total tugas: {assignments.length}</Badge>
        <div className={styles.topMeta}>
          <Link href="/dashboard/mentor/submission" className={styles.backLink}>
            Buka modul submission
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
        <h2 className={styles.sectionTitle}>Buat Tugas</h2>
        <form action={createAssignmentAction} className={styles.formGrid}>
          <select
            name="session_id"
            required
            className={styles.select}
          >
            <option value="">Pilih sesi</option>
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                Hari {session.day_number} - {session.module_title}
              </option>
            ))}
          </select>
          <input
            name="title"
            required
            placeholder="Judul tugas"
            className={styles.input}
          />
          <textarea
            name="description"
            placeholder="Deskripsi tugas"
            rows={3}
            className={styles.textarea}
          />
          <input
            name="due_at"
            type="datetime-local"
            required
            className={styles.input}
          />
          <select
            name="submission_mode"
            defaultValue="file"
            className={styles.select}
          >
            <option value="file">File Upload</option>
            <option value="git">Git (repo + live url)</option>
          </select>
          <input
            name="required_file_types"
            placeholder="Format file (contoh: zip,pdf) - opsional"
            className={styles.input}
          />
          <RubricBuilder />
          <input
            name="max_score"
            type="number"
            min={1}
            max={100}
            defaultValue={100}
            className={styles.input}
          />
          <label className={styles.checkboxLabel}>
            <input type="checkbox" name="is_published" defaultChecked />
            Publikasikan sekarang
          </label>
          <SubmitButton idleText="Simpan Tugas" pendingText="Menyimpan tugas..." className={styles.button} />
        </form>
      </section>

      <section className={styles.sectionLarge}>
        <h2 className={styles.sectionTitle}>Daftar Tugas</h2>
        {assignments.length === 0 ? (
          <EmptyState title="Belum ada tugas" message="Buat tugas pertama untuk memulai submission peserta." />
        ) : (
          <div className={styles.cardList}>
            {assignments.map((item) => (
              <article key={item.id} className={styles.itemCard}>
                <div className={styles.itemMeta}>
                  <Badge tone={item.session.is_assessment ? "warning" : "neutral"}>Hari {item.session.day_number}</Badge>
                  <Badge tone="neutral">{item.submission_mode}</Badge>
                  <Badge tone="neutral">{item.rubric_config ? "rubrik custom" : "rubrik default"}</Badge>
                  <Badge tone={item.is_published ? "success" : "neutral"}>
                    {item.is_published ? "published" : "draft"}
                  </Badge>
                </div>
                <h3 className={styles.itemTitle}>{item.title}</h3>
                <p className={styles.itemSub}>
                  Deadline: {new Date(item.due_at).toLocaleString("id-ID")}
                </p>
                {item.description ? <p className={styles.itemText}>{item.description}</p> : null}
              </article>
            ))}
          </div>
        )}
      </section>

    </AppShell>
  );
}
