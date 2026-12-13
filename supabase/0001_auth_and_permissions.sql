-- Bikini Pickleball: roles, owner-admin rule, audit log, prize pool.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create type public.app_role as enum ('user', 'subscriber', 'admin');

-- The one main administrator. Change this value if the owner email ever changes.
create or replace function public.owner_email() returns text
language sql immutable as $$ select 'bikinipickleball@gmail.com'::text $$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  target text,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.audit_log enable row level security;

-- Helpers (security definer so policies can call them without recursion).
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p
                 where p.id = (select auth.uid()) and p.role = 'admin');
$$;

create or replace function public.is_subscriber() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p
                 where p.id = (select auth.uid()) and p.role in ('subscriber', 'admin'));
$$;

-- Create a profile for every new user. Admin is granted ONLY to the owner email
-- and ONLY once that email is confirmed (Google sign-in or clicked email link),
-- so nobody can claim it by signing up with an address they do not own.
create or replace function public.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do update set email = excluded.email;

  if new.email_confirmed_at is not null and lower(new.email) = public.owner_email() then
    update public.profiles set role = 'admin' where id = new.id;
  end if;
  return new;
end $$;

create trigger on_auth_user_sync
after insert or update of email, email_confirmed_at on auth.users
for each row execute function public.sync_profile();

-- Profiles: people see and edit only themselves (display name only). Admins see all.
create policy "read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "admins read all profiles" on public.profiles
  for select to authenticated using (public.is_admin());
create policy "update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;  -- role can never be self-edited

-- Audit log: admins read; rows are written only by the functions below.
create policy "admins read audit log" on public.audit_log
  for select to authenticated using (public.is_admin());
revoke all on public.audit_log from anon;
revoke insert, update, delete on public.audit_log from authenticated;

create or replace function public.log_admin_action(p_action text, p_target text, p_detail jsonb default '{}')
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not authorised' using errcode = '42501'; end if;
  insert into public.audit_log (actor_id, action, target, detail)
  values ((select auth.uid()), p_action, p_target, p_detail);
end $$;

-- Only admins can change roles, and never the owner's.
create or replace function public.admin_set_role(target uuid, new_role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
declare t_email text;
begin
  if not public.is_admin() then raise exception 'not authorised' using errcode = '42501'; end if;
  select email into t_email from public.profiles where id = target;
  if lower(t_email) = public.owner_email() then
    raise exception 'the owner role cannot be changed';
  end if;
  update public.profiles set role = new_role where id = target;
  insert into public.audit_log (actor_id, action, target, detail)
  values ((select auth.uid()), 'role_change', target::text, jsonb_build_object('role', new_role));
end $$;

revoke all on function public.log_admin_action(text, text, jsonb) from public, anon;
revoke all on function public.admin_set_role(uuid, public.app_role) from public, anon;
grant execute on function public.log_admin_action(text, text, jsonb) to authenticated;
grant execute on function public.admin_set_role(uuid, public.app_role) to authenticated;

-- Prize pool: everyone reads, only admins write, every change is logged.
create table public.prize_pool (
  id int primary key default 1 check (id = 1),
  season text not null default 'Season 01',
  current_amount numeric(12,2) not null default 3000 check (current_amount >= 0),
  target_amount numeric(12,2) not null default 10000 check (target_amount > 0),
  currency text not null default 'SGD',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
insert into public.prize_pool (id) values (1);

create table public.prize_items (
  id bigint generated always as identity primary key,
  label text not null,
  amount numeric(12,2) not null check (amount >= 0),
  sort int not null default 0
);
insert into public.prize_items (label, amount, sort) values
  ('Champion', 1288, 1), ('Fan Favourite', 500, 2), ('Best Dressed', 500, 3),
  ('Most Photogenic', 500, 4), ('Mini Games and Additional Prizes', 212, 5);

alter table public.prize_pool enable row level security;
alter table public.prize_items enable row level security;

create policy "anyone reads prize pool" on public.prize_pool for select using (true);
create policy "admins update prize pool" on public.prize_pool
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "anyone reads prize items" on public.prize_items for select using (true);
create policy "admins manage prize items" on public.prize_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.touch_prize_pool() returns trigger
language plpgsql security definer set search_path = '' as $$
begin new.updated_at = now(); new.updated_by = (select auth.uid()); return new; end $$;
create trigger prize_pool_touch before update on public.prize_pool
  for each row execute function public.touch_prize_pool();

create or replace function public.audit_row_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (actor_id, action, target, detail)
  values ((select auth.uid()), tg_table_name || '_' || lower(tg_op),
          case when tg_op = 'DELETE' then old.id::text else new.id::text end,
          jsonb_build_object(
            'old', case when tg_op <> 'INSERT' then to_jsonb(old) end,
            'new', case when tg_op <> 'DELETE' then to_jsonb(new) end));
  if tg_op = 'DELETE' then return old; else return new; end if;
end $$;
create trigger audit_prize_pool after update on public.prize_pool
  for each row execute function public.audit_row_change();
create trigger audit_prize_items after insert or update or delete on public.prize_items
  for each row execute function public.audit_row_change();
