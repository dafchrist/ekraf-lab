import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { getMentorOverviewStats } from "@/features/reports/services/report-service";

export const dynamic = "force-dynamic";

export default async function MentorReportsPage() {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") redirect("/dashboard/peserta");

  const stats = await getMentorOverviewStats();

  return (
    <AppShell title="Laporan Mentor" subtitle="Ringkasan batch dan export CSV absensi, submission, nilai.">
      <div className={styles.topBar}>
        <div className={styles.topMeta}>
          <Badge tone="neutral">Peserta: {stats.participantCount}</Badge>
          <Badge tone="neutral">Tugas: {stats.assignmentCount}</Badge>
          <Badge tone="neutral">Submission: {stats.submissionCount}</Badge>
          <Badge tone="neutral">Nilai: {stats.gradeCount}</Badge>
        </div>
        <Link href="/dashboard/mentor" className={styles.backLink}>
          Kembali ke Dashboard Mentor
        </Link>
      </div>

      <section className={styles.section}>
        <div className={styles.cardList}>
          <Link href="/dashboard/mentor/rapor" className={styles.backLink}>
          Buka Rapor Peserta
          </Link>
          <Link href="/dashboard/mentor/laporan/export/absensi" className={styles.backLink}>
          Export CSV Absensi
          </Link>
          <Link href="/dashboard/mentor/laporan/export/submission" className={styles.backLink}>
          Export CSV Submission
          </Link>
          <Link href="/dashboard/mentor/laporan/export/nilai" className={styles.backLink}>
          Export CSV Nilai
          </Link>
          <Link href="/dashboard/mentor/laporan/export/kelulusan" className={styles.backLink}>
          Export CSV Kelulusan
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
