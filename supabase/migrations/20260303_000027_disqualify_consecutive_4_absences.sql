with ordered_absences as (
  select
    ar.participant_id,
    ps.day_number,
    ps.day_number - row_number() over (
      partition by ar.participant_id
      order by ps.day_number
    ) as streak_group
  from public.attendance_records ar
  join public.program_sessions ps on ps.id = ar.session_id
  where ar.status = 'alpa'
),
qualified_participants as (
  select participant_id
  from ordered_absences
  group by participant_id, streak_group
  having count(*) >= 4
)
update public.profiles p
set
  is_active = false,
  updated_at = now()
where p.role = 'peserta'
  and p.id in (select participant_id from qualified_participants);
