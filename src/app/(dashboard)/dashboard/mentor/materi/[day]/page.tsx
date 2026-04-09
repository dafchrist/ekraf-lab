import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { MaterialReader } from "@/features/materials/components/material-reader";
import { getMentorMaterialByDay } from "@/features/materials/services/material-service";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ day: string }>;
};

export default async function MentorMaterialDetailPage({ params }: PageProps) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta/materi");
  }

  const day = Number((await params).day);
  if (!Number.isInteger(day) || day < 1 || day > 16) {
    notFound();
  }

  const material = await getMentorMaterialByDay(day);
  if (!material) {
    notFound();
  }

  return (
    <AppShell title={`Materi Hari ${material.session.day_number}`} subtitle="Preview detail materi untuk mentor.">
      <p className={styles.detailBack}>
        <Link href="/dashboard/mentor/materi" className={styles.backLink}>
          Kembali ke Daftar Materi
        </Link>
      </p>
      <MaterialReader material={material} />
    </AppShell>
  );
}
