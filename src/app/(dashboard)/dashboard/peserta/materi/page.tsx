import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import {
  getPesertaMaterials,
  getPesertaMaterialSessions,
} from "@/features/materials/services/material-service";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ q?: string; day?: string; assessment?: string }>;
};

export default async function PesertaMaterialsPage({ searchParams }: PageProps) {
  const role = await getCurrentUserRole();
  if (role === "admin_mentor") {
    redirect("/dashboard/mentor/materi");
  }

  const params = await searchParams;
  const day = params.day ? Number(params.day) : undefined;
  const assessmentOnly = params.assessment === "1";

  const [sessions, materials] = await Promise.all([
    getPesertaMaterialSessions(),
    getPesertaMaterials({ day, q: params.q, assessmentOnly }),
  ]);

  return (
    <AppShell
      title="Materi Peserta"
      subtitle="Materi hanya tampil jika tanggal sesi sudah tiba atau terlewati."
    >
      <div className={styles.topBar}>
        <Badge tone="neutral">Materi tersedia: {materials.length}</Badge>
        <Link href="/dashboard/peserta" className={styles.backLink}>
          Kembali ke Dashboard Peserta
        </Link>
      </div>

      <section className={styles.section}>
        <form method="get" className={styles.formRow}>
          <input
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Cari materi"
            className={styles.input}
          />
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
          <label className={styles.checkboxLabel}>
            <input type="checkbox" name="assessment" value="1" defaultChecked={assessmentOnly} />
            Hanya assessment
          </label>
          <SubmitButton idleText="Filter" pendingText="Memuat..." className={styles.button} />
        </form>
      </section>

      <section className={styles.section}>
        {materials.length === 0 ? (
          <EmptyState title="Materi tidak ditemukan" message="Coba ubah kata kunci atau filter sesi." />
        ) : (
          <div className={styles.cardList}>
            {materials.map((item) => (
              <article key={item.id} className={styles.itemCard}>
                <div className={styles.itemMeta}>
                  <Badge tone={item.session.is_assessment ? "warning" : "neutral"}>
                    Hari {item.session.day_number}
                  </Badge>
                  <Badge tone="neutral">{item.session.phase}</Badge>
                  {item.session.is_assessment ? <Badge tone="warning">assessment</Badge> : null}
                </div>
                <h3 className={styles.itemTitle}>{item.title}</h3>
                <p className={styles.itemSub}>
                  {item.session.module_title} · {item.session.session_date}
                </p>
                <p className={styles.itemText}>{item.description}</p>
                <p className={styles.itemSub}>{item.summary}</p>
                <p className={styles.itemText}>
                  <strong>Praktik:</strong> {item.practice}
                </p>
                {item.assessment_note ? (
                  <p className={styles.itemText}>
                    <strong>Catatan:</strong> {item.assessment_note}
                  </p>
                ) : null}
                <div className={styles.itemActions}>
                  <Badge tone="neutral">Materi statis</Badge>
                  {item.pdf_download_url ? (
                    <a href={item.pdf_download_url} className={styles.backLink}>
                      Download PDF
                    </a>
                  ) : null}
                  <Link href={`/dashboard/peserta/materi/${item.session.day_number}`} className={styles.backLink}>
                    Baca detail
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
