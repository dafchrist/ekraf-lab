create table if not exists public.rate_limit_buckets (
  key text primary key,
  window_start timestamptz not null default now(),
  count integer not null default 0,
  updated_at timestamptz not null default now()
);

create or replace function public.check_rate_limit(
  input_key text,
  max_requests integer,
  window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  now_ts timestamptz := now();
  window_interval interval := make_interval(secs => window_seconds);
  bucket_count integer;
begin
  if input_key is null or length(trim(input_key)) = 0 then
    return false;
  end if;

  if max_requests <= 0 or window_seconds <= 0 then
    return false;
  end if;

  loop
    update public.rate_limit_buckets
    set
      window_start = case
        when now_ts - window_start >= window_interval then now_ts
        else window_start
      end,
      count = case
        when now_ts - window_start >= window_interval then 1
        else count + 1
      end,
      updated_at = now_ts
    where key = input_key
    returning count into bucket_count;

    if found then
      return bucket_count <= max_requests;
    end if;

    begin
      insert into public.rate_limit_buckets (key, window_start, count, updated_at)
      values (input_key, now_ts, 1, now_ts);
      return true;
    exception
      when unique_violation then
        -- Concurrent insert by another request. Retry update path.
    end;
  end loop;
end;
$$;

grant execute on function public.check_rate_limit(text, integer, integer) to authenticated;
