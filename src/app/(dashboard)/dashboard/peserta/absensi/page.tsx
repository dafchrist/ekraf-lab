import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { SimpleTable } from "@/components/ui/simple-table";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { getMyAttendanceView } from "@/features/attendance/services/attendance-service";

export const dynamic = "force-dynamic";

function statusLabel(status: string) {
  if (status === "hadir") return "Hadir";
  if (status === "izin") return "Izin";
  if (status === "alpa") return "Alpa";
  return "Belum diisi";
}

export default async function PesertaAttendancePage() {
  const role = await getCurrentUserRole();
  if (role === "admin_mentor") {
    redirect("/dashboard/mentor/absensi");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const attendance = await getMyAttendanceView(user.id);

  return (
    <AppShell
      title="Absensi Saya"
      subtitle="Riwayat kehadiran pribadi pada 16 sesi bootcamp."
    >
      <div className={styles.topBar}>
        <div className={styles.topMeta}>
          <Badge tone={attendance.passMinimum ? "success" : "warning"}>
            {attendance.hadirCount}/16 hadir
          </Badge>
          <Badge tone="neutral">{attendance.percentage}% kehadiran</Badge>
        </div>
        <Link href="/dashboard/peserta" className={styles.backLink}>
          Kembali ke Dashboard Peserta
        </Link>
      </div>

      <p className={styles.mutedText}>
        Status minimum sertifikasi: {attendance.passMinimum ? "Memenuhi" : "Belum memenuhi"} (target 13/16 hadir)
      </p>

      <section className={styles.section}>
        <SimpleTable
          headers={["Day", "Tanggal", "Modul", "Status", "Catatan"]}
          rows={attendance.rows.map((row) => [
            String(row.day),
            row.date,
            row.module,
            statusLabel(row.status),
            row.note,
          ])}
        />
      </section>
    </AppShell>
  );
}
