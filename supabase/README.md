# Supabase Local Assets

Folder ini berisi migration SQL untuk schema Ekraf Lab.

## File

- `migrations/20260221_000001_init_schema.sql`: tabel inti, RLS policy, storage policy.
- `migrations/20260221_000002_seed_program_sessions.sql`: seed Day 1-16 sinkron dengan jadwal resmi.
- `migrations/20260221_000003_profiles_on_signup.sql`: trigger auto-create `profiles` saat user signup.

## Cara Pakai

1. Buka Supabase SQL Editor.
2. Jalankan migration `20260221_000001_init_schema.sql`.
3. Jalankan migration `20260221_000002_seed_program_sessions.sql`.
4. Jalankan migration `20260221_000003_profiles_on_signup.sql`.

Jika sudah memakai Supabase CLI, file ini bisa dipindah ke alur `supabase db push`.
