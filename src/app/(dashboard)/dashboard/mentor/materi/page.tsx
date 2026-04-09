import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import {
  getMaterialSessions,
  getMentorMaterials,
} from "@/features/materials/services/material-service";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ q?: string; day?: string }>;
};

export default async function MentorMaterialsPage({ searchParams }: PageProps) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const params = await searchParams;
  const day = params.day ? Number(params.day) : undefined;

  const [sessions, materials] = await Promise.all([
    getMaterialSessions(),
    getMentorMaterials({ day, q: params.q }),
  ]);

  return (
    <AppShell
      title="Materi Mentor"
      subtitle="Materi statis 16 modul yang disusun dari dokumen pelatihan."
    >
      <div className={styles.topBar}>
        <Badge tone="neutral">Total materi: {materials.length}</Badge>
        <Link href="/dashboard/mentor" className={styles.backLink}>
          Kembali ke Dashboard Mentor
        </Link>
      </div>
      <p className={styles.mutedText}>
        Materi pada tahap ini bersifat statis dari 16 modul pelatihan. Tidak menggunakan
        penyimpanan database.
      </p>

      <section className={styles.sectionLarge}>
        <h2 className={styles.sectionTitle}>Daftar Materi</h2>
        <form method="get" className={styles.formRow}>
          <input
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Cari judul/deskripsi"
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
          <SubmitButton idleText="Filter" pendingText="Memuat..." className={styles.button} />
        </form>

        {materials.length === 0 ? (
          <div className={styles.section}>
            <EmptyState title="Belum ada materi" message="Tambahkan materi pertama untuk sesi bootcamp." />
          </div>
        ) : (
          <div className={styles.cardList}>
            {materials.map((item) => (
              <article key={item.id} className={styles.itemCard}>
                <div className={styles.itemMeta}>
                  <Badge tone={item.session.is_assessment ? "warning" : "neutral"}>
                    Hari {item.session.day_number}
                  </Badge>
                  <Badge tone="success">published</Badge>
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
                  <Link href={`/dashboard/mentor/materi/${item.session.day_number}`} className={styles.backLink}>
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
