import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function assertRateLimit(key: string, limit: number, windowMs: number) {
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.rpc("check_rate_limit", {
    input_key: key,
    max_requests: limit,
    window_seconds: windowSeconds,
  });

  if (error) {
    throw new Error(`Rate limit check failed: ${error.message}`);
  }

  if (!data) {
    throw new Error("Terlalu banyak request. Coba lagi beberapa saat.");
  }
}
