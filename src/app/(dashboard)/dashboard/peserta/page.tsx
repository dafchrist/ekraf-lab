import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import styles from "@/components/dashboard/dashboard-overview.module.css";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPesertaDashboardSummary } from "@/features/reports/services/report-service";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PesertaDashboardPage() {
  const role = await getCurrentUserRole();
  if (role === "admin_mentor") {
    redirect("/dashboard/mentor");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const summary = await getPesertaDashboardSummary(user.id);

  return (
    <AppShell
      title="Dashboard Peserta"
      subtitle="Area peserta untuk melihat materi, absensi, tugas, dan nilai pribadi."
    >
      <div className={styles.topRow}>
        <h2 className={styles.sectionTitle}>Ringkasan Progress</h2>
      </div>
      <div className={styles.cardGrid}>
        <Card title="Absensi Saya" description="Riwayat kehadiran 16 sesi.">
          <Badge tone={summary.attendance.passMinimum ? "success" : "warning"}>
            {summary.attendance.hadirCount}/16 hadir ({summary.attendance.percentage}%)
          </Badge>
          <p className={styles.cardAction}>
            <Link href="/dashboard/peserta/absensi">Lihat absensi</Link>
          </p>
        </Card>
        <Card title="Materi" description="Akses modul mingguan sesuai jadwal.">
          <Badge tone={summary.quizDaysCompleted === summary.quizReleasedDayCount ? "success" : "warning"}>
            Quiz {summary.quizDaysCompleted}/{summary.quizReleasedDayCount} selesai
          </Badge>
          <p className={styles.cardAction}>
            <Link href="/dashboard/peserta/materi">Lihat materi</Link>
          </p>
        </Card>
        <Card title="Tugas" description="Submit tugas file/git sesuai fase.">
          <Badge tone={summary.missingCount > 0 || summary.lateCount > 0 ? "warning" : "success"}>
            {summary.submittedCount}/{summary.totalAssignments} submitted
          </Badge>
          <p className={styles.cardAction}>
            <Link href="/dashboard/peserta/tugas">Lihat tugas</Link>
          </p>
        </Card>
        <Card title="Nilai" description="Lihat nilai dan feedback mentor.">
          <Badge tone="neutral">Rata-rata: {summary.averageScore}</Badge>
          <p className={styles.cardAction}>
            <Link href="/dashboard/peserta/nilai">Lihat nilai</Link>
          </p>
        </Card>
      </div>

      <div className={styles.subStats}>
        <Badge tone="neutral">On-time: {summary.onTimeCount}</Badge>
        <Badge tone="neutral">Late: {summary.lateCount}</Badge>
        <Badge tone="neutral">Missing: {summary.missingCount}</Badge>
        <Badge tone="neutral">Sudah dinilai: {summary.gradedCount}</Badge>
        <Badge tone="neutral">Progress submit: {summary.progressPercent}%</Badge>
        <Badge tone="neutral">Quiz mulai: {summary.quizDaysStarted}/{summary.quizReleasedDayCount}</Badge>
        <Badge tone="neutral">Quiz completion: {summary.quizCompletionPercent}%</Badge>
        <Badge tone="neutral">Quiz rata-rata: {summary.quizAverageScore}%</Badge>
        <Badge tone="neutral">Rata-rata tugas (Day 1-12): {summary.assignmentAverage}</Badge>
        <Badge tone="neutral">Rata-rata final project (Day 13-16): {summary.finalProjectAverage}</Badge>
        {summary.dayFiveWarning ? (
          <Badge tone="warning">Peringatan Hari 5: penalty nilai program -{summary.attendancePenalty}</Badge>
        ) : null}
        <Badge tone={summary.passProgram ? "success" : "warning"}>
          Nilai akhir program: {summary.programFinalScore} ({summary.passProgram ? "lulus" : "belum"})
        </Badge>
      </div>
    </AppShell>
  );
}
