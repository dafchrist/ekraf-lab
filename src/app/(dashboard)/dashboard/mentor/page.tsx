import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import styles from "@/components/dashboard/dashboard-overview.module.css";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { getMentorDashboardSummary } from "@/features/reports/services/report-service";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function MentorDashboardPage() {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const summary = await getMentorDashboardSummary();

  return (
    <AppShell
      title="Dashboard Mentor"
      subtitle="Area admin_mentor untuk mengelola peserta, absensi, materi, tugas, dan penilaian."
    >
      <div className={styles.topRow}>
        <h2 className={styles.sectionTitle}>Kontrol Program</h2>
        <Link href="/dashboard/mentor/peserta" className={styles.primaryLink}>
          Buka Manajemen Peserta
        </Link>
      </div>
      <div className={styles.cardGrid}>
        <Card title="Absensi" description="Input status hadir/izin/alpa per sesi.">
          <Badge tone="success">{summary.participantsMeetingAttendance}/{summary.participantCount} lolos minimum</Badge>
          <p className={styles.cardAction}>
            <Link href="/dashboard/mentor/absensi">Buka modul absensi</Link>
          </p>
        </Card>
        <Card title="Materi" description="Kelola materi per hari sesuai jadwal resmi.">
          <Badge tone="success">active</Badge>
          <p className={styles.cardAction}>
            <Link href="/dashboard/mentor/materi">Buka modul materi</Link>
          </p>
          <p className={styles.cardAction}>
            <Link href="/dashboard/mentor/quiz">Monitoring quiz peserta</Link>
          </p>
          <p className={styles.cardAction}>
            <Link href="/dashboard/mentor/contoh-project">Guide contoh project</Link>
          </p>
        </Card>
        <Card title="Tugas" description="Buat assignment, atur deadline, dan kelola rubrik penilaian.">
          <Badge tone="success">Assignment aktif: {summary.assignmentCount}</Badge>
          <p className={styles.cardAction}>
            <Link href="/dashboard/mentor/tugas">Buka modul tugas</Link>
          </p>
        </Card>
        <Card title="Submission" description="Pantau file tugas dan bukti upload peserta secara terpisah.">
          <Badge tone={summary.lateSubmissions > 0 ? "warning" : "success"}>
            {summary.onTimeSubmissions} on-time · {summary.lateSubmissions} late
          </Badge>
          <p className={styles.cardAction}>
            <Link href="/dashboard/mentor/submission">Buka modul submission</Link>
          </p>
        </Card>
        <Card title="Penilaian" description="Skor otomatis + manual feedback mentor.">
          <Badge tone="neutral">Rata-rata nilai: {summary.averageFinalScore}</Badge>
          <p className={styles.cardAction}>
            <Link href="/dashboard/mentor/nilai">Buka modul penilaian</Link>
          </p>
          <p className={styles.cardAction}>
            <Link href="/dashboard/mentor/rapor">Buka rapor peserta</Link>
          </p>
        </Card>
      </div>

      <div className={styles.subStats}>
        <Badge tone="neutral">Peserta aktif: {summary.participantCount}</Badge>
        <Badge tone="neutral">Tugas: {summary.assignmentCount}</Badge>
        <Badge tone="neutral">Submission: {summary.submissionCount}</Badge>
        <Badge tone="neutral">Nilai: {summary.gradeCount}</Badge>
        <Badge tone="neutral">Rata-rata kehadiran: {summary.averageAttendance}%</Badge>
        <Badge tone="neutral">
          Quiz mulai: {summary.quizParticipantsStarted}/{summary.quizParticipantCount}
        </Badge>
        <Badge tone="neutral">Quiz completion: {summary.quizCompletionPercent}%</Badge>
        <Badge tone="neutral">Quiz rata-rata: {summary.quizAverageScore}%</Badge>
        <Badge tone="neutral">Rata-rata nilai akhir program: {summary.averageProgramFinalScore}</Badge>
        <Badge tone={summary.participantsPassProgram > 0 ? "success" : "warning"}>
          Lulus program: {summary.participantsPassProgram}/{summary.participantCount}
        </Badge>
        <Link href="/dashboard/mentor/laporan" className={styles.subStatsLink}>
          Buka laporan & export CSV
        </Link>
      </div>
    </AppShell>
  );
}
