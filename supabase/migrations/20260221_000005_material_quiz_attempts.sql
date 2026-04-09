create table if not exists public.material_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.profiles(id) on delete cascade,
  material_day int not null check (material_day between 1 and 16),
  question_index int not null check (question_index >= 0),
  answer_text text not null default '',
  score_percent int not null default 0 check (score_percent between 0 and 100),
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (participant_id, material_day, question_index)
);

drop trigger if exists trg_material_quiz_attempts_updated_at on public.material_quiz_attempts;
create trigger trg_material_quiz_attempts_updated_at
before update on public.material_quiz_attempts
for each row execute function public.set_updated_at();

alter table public.material_quiz_attempts enable row level security;

create policy "material_quiz_attempts_select_self_or_admin"
on public.material_quiz_attempts for select
using (participant_id = auth.uid() or public.is_admin_mentor());

create policy "material_quiz_attempts_insert_self_or_admin"
on public.material_quiz_attempts for insert
with check (participant_id = auth.uid() or public.is_admin_mentor());

create policy "material_quiz_attempts_update_self_or_admin"
on public.material_quiz_attempts for update
using (participant_id = auth.uid() or public.is_admin_mentor())
with check (participant_id = auth.uid() or public.is_admin_mentor());
