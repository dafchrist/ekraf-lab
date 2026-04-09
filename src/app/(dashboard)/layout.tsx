import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { QueryToast } from "@/components/ui/query-toast";
import { getCurrentUserProfileState } from "@/features/auth/services/get-profile-role";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const [{ data: authData }, profileState] = await Promise.all([
    supabase.auth.getUser(),
    getCurrentUserProfileState(),
  ]);
  const user = authData.user;

  if (!user) {
    redirect("/login");
  }

  if (profileState.role === "peserta" && !profileState.isActive) {
    redirect(`/login?error=${encodeURIComponent("Akun Anda dibekukan karena tidak memenuhi aturan kehadiran.")}`);
  }

  return (
    <>
      <QueryToast />
      {children}
    </>
  );
}
