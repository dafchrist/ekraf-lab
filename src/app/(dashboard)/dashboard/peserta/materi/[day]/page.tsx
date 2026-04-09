import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import styles from "@/components/dashboard/feature-page.module.css";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { MaterialReader } from "@/features/materials/components/material-reader";
import { getPesertaMaterialByDay } from "@/features/materials/services/material-service";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ day: string }>;
};

export default async function PesertaMaterialDetailPage({ params }: PageProps) {
  const role = await getCurrentUserRole();
  if (role === "admin_mentor") {
    redirect("/dashboard/mentor/materi");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const day = Number((await params).day);
  if (!Number.isInteger(day) || day < 1 || day > 16) {
    notFound();
  }

  const material = await getPesertaMaterialByDay(day);
  if (!material) {
    notFound();
  }

  const { data: attempts } = await supabase
    .from("material_quiz_attempts")
    .select("question_index, answer_text")
    .eq("participant_id", user.id)
    .eq("material_day", day)
    .order("question_index", { ascending: true });

  const initialAnswers = material.mini_quiz.map((_, index) => {
    const row = attempts?.find((attempt) => attempt.question_index === index);
    return row?.answer_text ?? "";
  });

  return (
    <AppShell title={`Materi Hari ${material.session.day_number}`} subtitle="Mode baca detail seperti e-book.">
      <p className={styles.detailBack}>
        <Link href="/dashboard/peserta/materi" className={styles.backLink}>
          Kembali ke Daftar Materi
        </Link>
      </p>
      <MaterialReader material={material} quizMode="interactive" initialQuizAnswers={initialAnswers} />
    </AppShell>
  );
}
