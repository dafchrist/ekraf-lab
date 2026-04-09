-- Relink grade rows that lost submission_id after duplicate submission cleanup.
-- Assumes migration 000010 (single submission per assignment-participant) has been applied.

update public.grades g
set
  submission_id = s.id,
  updated_at = now()
from public.submissions s
where g.submission_id is null
  and g.assignment_id = s.assignment_id
  and g.participant_id = s.participant_id;
