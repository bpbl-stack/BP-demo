-- 0006: privacy-friendly site analytics.
-- No cookies, no IP addresses, no third parties. Each browser gets a random id
-- in localStorage. Anyone can log an event through track_event(); only the
-- owner can read, through analytics_summary().

create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor text not null check (visitor ~ '^[a-z0-9]{8,40}$'),
  event text not null check (event in ('view', 'section', 'play', 'signup_start', 'join_click')),
  path text check (char_length(path) <= 60),
  label text check (char_length(label) <= 120),
  ref text check (char_length(ref) <= 120),
  device text check (device in ('phone', 'tablet', 'desktop'))
);
create index if not exists site_events_time on public.site_events (created_at);
create index if not exists site_events_visitor on public.site_events (visitor, created_at);
alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;
drop policy if exists "admins read events" on public.site_events;
create policy "admins read events" on public.site_events for select to authenticated using (public.is_admin());
drop policy if exists "admins delete events" on public.site_events;
create policy "admins delete events" on public.site_events for delete to authenticated using (public.is_admin());
grant select, delete on public.site_events to authenticated;

create or replace function public.track_event(p_visitor text, p_event text, p_path text default null,
  p_label text default null, p_ref text default null, p_device text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  -- Light flood guard: at most 300 events per visitor per hour.
  if (select count(*) from public.site_events where visitor = p_visitor and created_at > now() - interval '1 hour') >= 300 then return; end if;
  insert into public.site_events (visitor, event, path, label, ref, device)
  values (lower(p_visitor), p_event, left(p_path, 60), left(p_label, 120), nullif(left(p_ref, 120), ''), p_device);
exception when check_violation then return;
end $$;
revoke all on function public.track_event(text, text, text, text, text, text) from public;
grant execute on function public.track_event(text, text, text, text, text, text) to anon, authenticated;

create or replace function public.analytics_summary(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  since timestamptz := date_trunc('day', now() at time zone 'Asia/Singapore') at time zone 'Asia/Singapore' - make_interval(days => greatest(1, least(p_days, 365)) - 1);
  prev timestamptz := since - make_interval(days => greatest(1, least(p_days, 365)));
  r jsonb;
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  with e as (select * from public.site_events where created_at >= since),
  ep as (select * from public.site_events where created_at >= prev and created_at < since)
  select jsonb_build_object(
    'visitors', (select count(distinct visitor) from e),
    'views', (select count(*) from e where event = 'view'),
    'prev_visitors', (select count(distinct visitor) from ep),
    'prev_views', (select count(*) from ep where event = 'view'),
    'plays', (select count(*) from e where event = 'play'),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'visitors', coalesce(x.v, 0), 'views', coalesce(x.pv, 0)) order by d), '[]')
              from generate_series((since at time zone 'Asia/Singapore')::date, (now() at time zone 'Asia/Singapore')::date, interval '1 day') d
              left join (select (created_at at time zone 'Asia/Singapore')::date dd, count(distinct visitor) v, count(*) filter (where event = 'view') pv from e group by 1) x on x.dd = d::date),
    'pages', (select coalesce(jsonb_agg(jsonb_build_object('k', path, 'n', n) order by n desc), '[]') from (select path, count(*) n from e where event = 'view' group by path order by n desc limit 10) t),
    'sections', (select coalesce(jsonb_agg(jsonb_build_object('k', label, 'n', n) order by n desc), '[]') from (select label, count(distinct visitor) n from e where event = 'section' group by label order by n desc limit 12) t),
    'played', (select coalesce(jsonb_agg(jsonb_build_object('k', label, 'n', n) order by n desc), '[]') from (select label, count(*) n from e where event = 'play' group by label order by n desc limit 10) t),
    'refs', (select coalesce(jsonb_agg(jsonb_build_object('k', ref, 'n', n) order by n desc), '[]') from (select coalesce(ref, 'Direct / typed in') ref, count(distinct visitor) n from e where event = 'view' group by 1 order by n desc limit 10) t),
    'devices', (select coalesce(jsonb_agg(jsonb_build_object('k', device, 'n', n) order by n desc), '[]') from (select coalesce(device, 'desktop') device, count(distinct visitor) n from e group by 1) t),
    'signups', (select count(*) from public.interest where created_at >= since),
    'new_accounts', (select count(*) from public.profiles where created_at >= since),
    'members', (select count(*) from public.profiles where role in ('subscriber', 'admin')),
    'votes', (select count(*) from public.poll_votes where created_at >= since)
  ) into r;
  return r;
end $$;
revoke all on function public.analytics_summary(int) from public, anon;
grant execute on function public.analytics_summary(int) to authenticated;
notify pgrst, 'reload schema';
