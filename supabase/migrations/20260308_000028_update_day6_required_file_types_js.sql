update public.assignments a
set
  submission_mode = 'file',
  required_file_types = array['js']::text[],
  updated_at = now()
from public.program_sessions s
where a.session_id = s.id
  and s.day_number = 6
  and a.submission_mode = 'file';
