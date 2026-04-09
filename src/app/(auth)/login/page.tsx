import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { getCurrentUserProfileState } from "@/features/auth/services/get-profile-role";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const supabase = await createSupabaseServerClient();
  const params = await searchParams;
  const [{ data: authData }, profileState] = await Promise.all([
    supabase.auth.getUser(),
    getCurrentUserProfileState(),
  ]);
  const user = authData.user;

  if (user && (profileState.role !== "peserta" || profileState.isActive)) {
    redirect("/dashboard");
  }

  const loginError = params.error
    ?? (user && profileState.role === "peserta" && !profileState.isActive
      ? "Akun Anda dibekukan karena tidak memenuhi aturan kehadiran."
      : undefined);

  return (
    <AppShell
      title="Login"
      subtitle="Masuk menggunakan OTP email Supabase (tanpa password)."
    >
      {loginError ? <p style={{ color: "#b42318", marginBottom: 12 }}>{loginError}</p> : null}
      <LoginForm />
    </AppShell>
  );
}
