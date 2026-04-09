update public.program_sessions
set module_title = regexp_replace(module_title, '^Minggu\\s+[0-9]+\\s*-\\s*', '')
where module_title ~ '^Minggu\\s+[0-9]+\\s*-\\s*';
