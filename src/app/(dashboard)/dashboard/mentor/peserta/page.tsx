import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { createParticipantAction } from "@/features/participants/actions/create-participant";
import {
  getActiveParticipantCount,
  listParticipants,
} from "@/features/participants/services/list-participants";

export const dynamic = "force-dynamic";

function formatDate(value: string): string {
  const date = new Date(value);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function MentorParticipantsPage() {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const [participants, activeCount] = await Promise.all([
    listParticipants(),
    getActiveParticipantCount(),
  ]);

  const slotsLeft = Math.max(0, 20 - activeCount);

  return (
    <AppShell
      title="Manajemen Peserta"
      subtitle="Kelola peserta aktif batch saat ini. Batas maksimal peserta aktif adalah 20 orang."
    >
      <div className={styles.topBar}>
        <div className={styles.topMeta}>
          <Badge tone={activeCount >= 20 ? "warning" : "success"}>{activeCount}/20 aktif</Badge>
          <Badge tone="neutral">Sisa slot: {slotsLeft}</Badge>
        </div>
        <Link href="/dashboard/mentor" className={styles.backLink}>
          Kembali ke Dashboard Mentor
        </Link>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Tambah Peserta Baru</h2>
        <form action={createParticipantAction} className={styles.formGrid}>
          <input
            name="full_name"
            placeholder="Nama lengkap peserta"
            required
            className={styles.input}
          />
          <input
            name="email"
            type="email"
            placeholder="Email peserta"
            required
            className={styles.input}
          />
          <p className={styles.itemSub}>
            Peserta login menggunakan OTP email. Password awal dibuat otomatis oleh sistem.
          </p>
          <SubmitButton
            idleText={activeCount >= 20 ? "Kuota penuh" : "Tambah Peserta"}
            pendingText="Menambahkan peserta..."
            disabled={activeCount >= 20}
            className={styles.button}
          />
        </form>
      </section>

      <section className={styles.sectionLarge}>
        <h2 className={styles.sectionTitle}>Daftar Peserta</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Status</th>
                <th>Rekap</th>
                <th>Alasan</th>
                <th>Tanggal Ditambahkan</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((participant) => (
                <tr key={participant.id}>
                  <td>{participant.full_name}</td>
                  <td>
                    <Badge tone={participant.status_tone}>{participant.status_label}</Badge>
                  </td>
                  <td>
                    {participant.alpa_count}x alpa
                  </td>
                  <td>{participant.status_reason ?? "-"}</td>
                  <td>{formatDate(participant.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.itemSub}>
          Aturan aktif: alpa pada Hari 5 memicu peringatan keras dan penalti nilai program 20 poin. Peserta hanya
          didiskualifikasi jika alpa 4 kali berturut-turut.
        </p>
      </section>
    </AppShell>
  );
}
