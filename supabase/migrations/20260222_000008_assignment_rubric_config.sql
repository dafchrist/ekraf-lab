alter table public.assignments
add column if not exists rubric_config jsonb;
