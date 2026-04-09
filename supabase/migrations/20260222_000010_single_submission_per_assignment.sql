with ranked as (
  select
    id,
    row_number() over (
      partition by assignment_id, participant_id
      order by attempt_number desc, submitted_at desc, created_at desc, id desc
    ) as rn
  from public.submissions
)
delete from public.submissions s
using ranked r
where s.id = r.id
  and r.rn > 1;

alter table public.submissions
drop constraint if exists submissions_assignment_id_participant_id_attempt_number_key;

alter table public.submissions
add constraint submissions_assignment_participant_unique
unique (assignment_id, participant_id);
