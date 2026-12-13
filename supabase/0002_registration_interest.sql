-- Bikini Pickleball: landing page registration + interest list.
-- Run AFTER 0001_auth_and_permissions.sql.

-- 1) Settings the admin edits: open/closed, closing time, minimum age, form wording.
create table public.registration_settings (
  id int primary key default 1 check (id = 1),
  is_open boolean not null default true,
  closes_at timestamptz not null default (now() + interval '30 days'),
  min_age int not null default 21 check (min_age between 18 and 99),
  content jsonb not null default '{
    "headline": "Think you have\nwhat it takes?",
    "pitch": "Eight players. One court. A shot at cash prizes, individual awards and a place in the next season. Register your interest and we will email you.",
    "note": "Players choose their own comfortable swimwear and cover options.",
    "consent": "I consent to Bikini Pickleball storing my details and contacting me by email about the show.",
    "button": "Register my interest",
    "fields": {
      "name":  {"label": "Full name", "on": true, "required": true},
      "email": {"label": "Email", "on": true, "required": true},
      "mobile":{"label": "Mobile number", "on": true, "required": false},
      "dob":   {"label": "Date of birth", "on": true, "required": true},
      "nationality": {"label": "Nationality", "on": true, "required": true},
      "residence":   {"label": "Country of residence", "on": true, "required": true},
      "instagram":   {"label": "Instagram handle", "on": true, "required": false},
      "tiktok":      {"label": "TikTok handle", "on": true, "required": false}
    }
  }'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
insert into public.registration_settings (id) values (1);
alter table public.registration_settings enable row level security;

-- The landing page needs to read these; only admins can change them.
create policy "anyone reads registration settings" on public.registration_settings
  for select using (true);
create policy "admins update registration settings" on public.registration_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
revoke insert, delete on public.registration_settings from anon, authenticated;

create or replace function public.touch_registration() returns trigger
language plpgsql security definer set search_path = '' as $$
begin new.updated_at = now(); new.updated_by = (select auth.uid()); return new; end $$;
create trigger registration_touch before update on public.registration_settings
  for each row execute function public.touch_registration();
create trigger audit_registration_settings after update on public.registration_settings
  for each row execute function public.audit_row_change();

-- Handy for the site: true while the landing page should be shown to the public.
create or replace function public.registration_open() returns boolean
language sql stable as $$
  select is_open and now() < closes_at from public.registration_settings where id = 1
$$;

-- 2) The interest list. Nobody can read it except admins.
create type public.interest_status as enum ('new', 'contacted', 'shortlisted', 'rejected');

create table public.interest (
  id bigint generated always as identity primary key,
  full_name text not null check (char_length(full_name) between 1 and 120),
  email text not null check (email = lower(email) and char_length(email) <= 254
                             and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  mobile text check (char_length(mobile) <= 40),
  date_of_birth date not null,
  nationality text check (char_length(nationality) <= 80),
  residence text check (char_length(residence) <= 80),
  instagram text check (instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  tiktok text check (tiktok ~ '^[A-Za-z0-9._]{1,30}$'),
  consent boolean not null check (consent),
  status public.interest_status not null default 'new',
  notes text,
  created_at timestamptz not null default now(),
  contacted_at timestamptz,
  unique (email)
);
alter table public.interest enable row level security;

create policy "admins read interest" on public.interest
  for select to authenticated using (public.is_admin());
create policy "admins update interest" on public.interest
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete interest" on public.interest
  for delete to authenticated using (public.is_admin());

-- Nobody inserts directly. Entries arrive only through submit_interest() below.
revoke all on public.interest from anon, authenticated;
grant select, delete on public.interest to authenticated;
grant update (status, notes, contacted_at) on public.interest to authenticated;

create or replace function public.interest_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.status is distinct from old.status and new.status = 'contacted' then
    new.contacted_at = now();
  end if;
  insert into public.audit_log (actor_id, action, target, detail)
  values ((select auth.uid()), 'interest_' || lower(tg_op),
          case when tg_op = 'DELETE' then old.id::text else new.id::text end,
          jsonb_build_object('status', case when tg_op = 'DELETE' then old.status else new.status end));
  if tg_op = 'DELETE' then return old; else return new; end if;
end $$;
create trigger interest_before_update before update on public.interest
  for each row execute function public.interest_audit();
create trigger interest_after_delete after delete on public.interest
  for each row execute function public.interest_audit();

-- 3) The only way in: validates everything on the server, including the age limit.
create or replace function public.submit_interest(
  p_name text, p_email text, p_mobile text, p_dob date, p_nationality text,
  p_residence text, p_instagram text, p_tiktok text, p_consent boolean
) returns text language plpgsql security definer set search_path = '' as $$
declare
  s public.registration_settings%rowtype;
  nm text := trim(coalesce(p_name, ''));
  em text := lower(trim(coalesce(p_email, '')));
  ig text := nullif(regexp_replace(trim(coalesce(p_instagram, '')), '^@', ''), '');
  tt text := nullif(regexp_replace(trim(coalesce(p_tiktok, '')), '^@', ''), '');
begin
  select * into s from public.registration_settings where id = 1;
  if not (s.is_open and now() < s.closes_at) then raise exception 'registrations_closed'; end if;
  if nm = '' or char_length(nm) > 120 then raise exception 'invalid_name'; end if;
  if char_length(em) > 254 or em !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid_email'; end if;
  if p_dob is null then raise exception 'invalid_dob'; end if;
  -- Age is checked on the server in Singapore time, whatever the browser sent.
  if date_part('year', age((now() at time zone 'Asia/Singapore')::date, p_dob)) < s.min_age then
    raise exception 'under_age';
  end if;
  if p_consent is not true then raise exception 'consent_required'; end if;
  if ig is not null and ig !~ '^[A-Za-z0-9._]{1,30}$' then raise exception 'invalid_instagram'; end if;
  if tt is not null and tt !~ '^[A-Za-z0-9._]{1,30}$' then raise exception 'invalid_tiktok'; end if;

  insert into public.interest (full_name, email, mobile, date_of_birth, nationality, residence, instagram, tiktok, consent)
  values (nm, em, nullif(trim(coalesce(p_mobile, '')), ''), p_dob,
          nullif(trim(coalesce(p_nationality, '')), ''), nullif(trim(coalesce(p_residence, '')), ''),
          ig, tt, true)
  on conflict (email) do nothing;

  if not found then return 'duplicate'; end if;
  return 'ok';
end $$;

revoke all on function public.submit_interest(text, text, text, date, text, text, text, text, boolean) from public;
grant execute on function public.submit_interest(text, text, text, date, text, text, text, text, boolean) to anon, authenticated;
