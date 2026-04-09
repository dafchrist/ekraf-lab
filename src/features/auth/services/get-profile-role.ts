import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AppRole = "admin_mentor" | "peserta";

export type CurrentProfileState = {
  role: AppRole;
  isActive: boolean;
  exists: boolean;
};

export async function getCurrentUserProfileState(): Promise<CurrentProfileState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      role: "peserta",
      isActive: false,
      exists: false,
    };
  }

  const { data } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .single();

  return {
    role: (data?.role as AppRole | null) ?? "peserta",
    isActive: Boolean(data?.is_active),
    exists: Boolean(data),
  };
}

export async function getCurrentUserRole(): Promise<AppRole> {
  const state = await getCurrentUserProfileState();
  return state.role;
}
