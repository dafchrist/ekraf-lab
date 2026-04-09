-- Ekraf Lab initial schema
-- Source-of-truth schedule: docs/02.png and src/lib/programSchedule.ts

create extension if not exists pgcrypto;

create type public.user_role as enum ('admin_mentor', 'peserta');
create type public.attendance_status as enum ('hadir', 'izin', 'alpa');
create type public.submission_mode as enum ('file', 'git');
create type public.submission_state as enum ('draft', 'submitted', 'missing');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.user_role not null default 'peserta',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.program_sessions (
  id uuid primary key default gen_random_uuid(),
  day_number int not null unique check (day_number between 1 and 16),
  session_date date not null unique,
  phase text not null,
  module_title text not null,
  focus text,
  is_assessment boolean not null default false,
  submission_mode public.submission_mode not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.program_sessions(id) on delete cascade,
  participant_id uuid not null references public.profiles(id) on delete cascade,
  status public.attendance_status not null,
  note text,
  marked_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(session_id, participant_id)
);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.program_sessions(id) on delete cascade,
  title text not null,
  description text,
  file_path text,
  external_url text,
  is_published boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (file_path is not null or external_url is not null)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.program_sessions(id) on delete cascade,
  title text not null,
  description text,
  due_at timestamptz not null,
  submission_mode public.submission_mode not null,
  required_file_types text[] not null default '{}',
  max_score numeric(5,2) not null default 100,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  participant_id uuid not null references public.profiles(id) on delete cascade,
  attempt_number int not null default 1,
  state public.submission_state not null default 'submitted',
  file_path text,
  file_name text,
  repo_url text,
  live_url text,
  submitted_at timestamptz not null default now(),
  is_late boolean not null default false,
  late_days int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(assignment_id, participant_id, attempt_number)
);

create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  participant_id uuid not null references public.profiles(id) on delete cascade,
  submission_id uuid references public.submissions(id) on delete set null,
  score_auto numeric(5,2) not null default 0,
  score_manual numeric(5,2) not null default 0,
  penalty_late numeric(5,2) not null default 0,
  score_final numeric(5,2) not null default 0,
  feedback text,
  graded_by uuid references public.profiles(id),
  graded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(assignment_id, participant_id)
);

create table if not exists public.grade_components (
  id uuid primary key default gen_random_uuid(),
  grade_id uuid not null references public.grades(id) on delete cascade,
  criterion_key text not null,
  weight_percent numeric(5,2) not null,
  score_auto numeric(5,2) not null default 0,
  score_manual numeric(5,2) not null default 0,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(grade_id, criterion_key)
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin_mentor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin_mentor'
      and p.is_active = true
  );
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_program_sessions_updated_at on public.program_sessions;
create trigger trg_program_sessions_updated_at
before update on public.program_sessions
for each row execute function public.set_updated_at();

drop trigger if exists trg_attendance_records_updated_at on public.attendance_records;
create trigger trg_attendance_records_updated_at
before update on public.attendance_records
for each row execute function public.set_updated_at();

drop trigger if exists trg_materials_updated_at on public.materials;
create trigger trg_materials_updated_at
before update on public.materials
for each row execute function public.set_updated_at();

drop trigger if exists trg_assignments_updated_at on public.assignments;
create trigger trg_assignments_updated_at
before update on public.assignments
for each row execute function public.set_updated_at();

drop trigger if exists trg_submissions_updated_at on public.submissions;
create trigger trg_submissions_updated_at
before update on public.submissions
for each row execute function public.set_updated_at();

drop trigger if exists trg_grades_updated_at on public.grades;
create trigger trg_grades_updated_at
before update on public.grades
for each row execute function public.set_updated_at();

drop trigger if exists trg_grade_components_updated_at on public.grade_components;
create trigger trg_grade_components_updated_at
before update on public.grade_components
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.program_sessions enable row level security;
alter table public.attendance_records enable row level security;
alter table public.materials enable row level security;
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
alter table public.grades enable row level security;
alter table public.grade_components enable row level security;
alter table public.activity_logs enable row level security;

-- profiles
create policy "profiles_select_self_or_admin"
on public.profiles for select
using (id = auth.uid() or public.is_admin_mentor());

create policy "profiles_insert_admin"
on public.profiles for insert
with check (public.is_admin_mentor() or id = auth.uid());

create policy "profiles_update_self_or_admin"
on public.profiles for update
using (id = auth.uid() or public.is_admin_mentor())
with check (id = auth.uid() or public.is_admin_mentor());

-- sessions
create policy "sessions_select_authenticated"
on public.program_sessions for select
to authenticated
using (true);

create policy "sessions_write_admin"
on public.program_sessions for all
using (public.is_admin_mentor())
with check (public.is_admin_mentor());

-- attendance
create policy "attendance_select_self_or_admin"
on public.attendance_records for select
using (participant_id = auth.uid() or public.is_admin_mentor());

create policy "attendance_write_admin"
on public.attendance_records for all
using (public.is_admin_mentor())
with check (public.is_admin_mentor());

-- materials
create policy "materials_select_authenticated"
on public.materials for select
to authenticated
using (is_published or public.is_admin_mentor());

create policy "materials_write_admin"
on public.materials for all
using (public.is_admin_mentor())
with check (public.is_admin_mentor());

-- assignments
create policy "assignments_select_authenticated"
on public.assignments for select
to authenticated
using (is_published or public.is_admin_mentor());

create policy "assignments_write_admin"
on public.assignments for all
using (public.is_admin_mentor())
with check (public.is_admin_mentor());

-- submissions
create policy "submissions_select_self_or_admin"
on public.submissions for select
using (participant_id = auth.uid() or public.is_admin_mentor());

create policy "submissions_insert_self"
on public.submissions for insert
with check (participant_id = auth.uid() or public.is_admin_mentor());

create policy "submissions_update_self_or_admin"
on public.submissions for update
using (participant_id = auth.uid() or public.is_admin_mentor())
with check (participant_id = auth.uid() or public.is_admin_mentor());

-- grades
create policy "grades_select_self_or_admin"
on public.grades for select
using (participant_id = auth.uid() or public.is_admin_mentor());

create policy "grades_write_admin"
on public.grades for all
using (public.is_admin_mentor())
with check (public.is_admin_mentor());

-- grade components
create policy "grade_components_select_via_grade"
on public.grade_components for select
using (
  public.is_admin_mentor()
  or exists (
    select 1
    from public.grades g
    where g.id = grade_components.grade_id
      and g.participant_id = auth.uid()
  )
);

create policy "grade_components_write_admin"
on public.grade_components for all
using (public.is_admin_mentor())
with check (public.is_admin_mentor());

-- activity logs
create policy "activity_logs_select_self_or_admin"
on public.activity_logs for select
using (actor_id = auth.uid() or public.is_admin_mentor());

create policy "activity_logs_insert_authenticated"
on public.activity_logs for insert
to authenticated
with check (actor_id = auth.uid() or public.is_admin_mentor());

-- storage bucket for assignment uploads
insert into storage.buckets (id, name, public)
values ('assignment-submissions', 'assignment-submissions', false)
on conflict (id) do nothing;

create policy "storage_submission_read_self_or_admin"
on storage.objects for select
to authenticated
using (
  bucket_id = 'assignment-submissions'
  and (
    public.is_admin_mentor()
    or owner = auth.uid()
  )
);

create policy "storage_submission_insert_self_or_admin"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'assignment-submissions'
  and (
    public.is_admin_mentor()
    or owner = auth.uid()
  )
);

create policy "storage_submission_update_self_or_admin"
on storage.objects for update
to authenticated
using (
  bucket_id = 'assignment-submissions'
  and (
    public.is_admin_mentor()
    or owner = auth.uid()
  )
)
with check (
  bucket_id = 'assignment-submissions'
  and (
    public.is_admin_mentor()
    or owner = auth.uid()
  )
);

create policy "storage_submission_delete_self_or_admin"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'assignment-submissions'
  and (
    public.is_admin_mentor()
    or owner = auth.uid()
  )
);
