const NEXT_PUBLIC_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const NEXT_PUBLIC_SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function requireEnvValue(value: string | undefined, key: string): string {
  if (!value || value.length === 0) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

export function getSupabasePublicEnv() {
  return {
    url: requireEnvValue(NEXT_PUBLIC_SUPABASE_URL, "NEXT_PUBLIC_SUPABASE_URL"),
    anonKey: requireEnvValue(
      NEXT_PUBLIC_SUPABASE_ANON_KEY,
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    ),
  };
}

export function getSupabaseServiceRoleKey() {
  return SUPABASE_SERVICE_ROLE_KEY;
}
