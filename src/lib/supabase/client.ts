import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicEnv } from "@/lib/config/env";

export function createSupabaseBrowserClient() {
  const supabaseEnv = getSupabasePublicEnv();
  return createBrowserClient(
    supabaseEnv.url,
    supabaseEnv.anonKey,
  );
}
