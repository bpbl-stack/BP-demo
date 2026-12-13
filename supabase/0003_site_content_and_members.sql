-- Bikini Pickleball: editable site content, members area, image storage.
-- Run AFTER 0001_auth_and_permissions.sql and 0002_registration_interest.sql.
-- Safe to run more than once.

-- 1) Admin is the owner email and nobody else, ever.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p
                 where p.id = (select auth.uid()) and p.role = 'admin'
                   and lower(p.email) = public.owner_email());
$$;

-- Members = approved accounts (role 'subscriber') plus the admin.
create or replace function public.is_subscriber() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p
                 where p.id = (select auth.uid()) and p.role in ('subscriber', 'admin'));
$$;

-- Admin can approve or remove members, but can never create another admin.
create or replace function public.admin_set_role(target uuid, new_role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
declare t_email text;
begin
  if not public.is_admin() then raise exception 'not authorised' using errcode = '42501'; end if;
  if new_role = 'admin' then raise exception 'only the owner can be admin'; end if;
  select email into t_email from public.profiles where id = target;
  if lower(t_email) = public.owner_email() then
    raise exception 'the owner role cannot be changed';
  end if;
  update public.profiles set role = new_role where id = target;
  insert into public.audit_log (actor_id, action, target, detail)
  values ((select auth.uid()), 'role_change', target::text, jsonb_build_object('role', new_role, 'email', t_email));
end $$;

-- 2) All editable website content lives here as JSON (one row per area).
create table if not exists public.site_content (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
alter table public.site_content enable row level security;
insert into public.site_content (id) values ('site') on conflict (id) do nothing;

drop policy if exists "anyone reads site content" on public.site_content;
create policy "anyone reads site content" on public.site_content for select using (true);
drop policy if exists "admins write site content" on public.site_content;
create policy "admins write site content" on public.site_content
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke insert, update, delete on public.site_content from anon;

create or replace function public.touch_site_content() returns trigger
language plpgsql security definer set search_path = '' as $$
begin new.updated_at = now(); new.updated_by = (select auth.uid()); return new; end $$;
drop trigger if exists site_content_touch on public.site_content;
create trigger site_content_touch before insert or update on public.site_content
  for each row execute function public.touch_site_content();
drop trigger if exists audit_site_content on public.site_content;
create trigger audit_site_content after insert or update on public.site_content
  for each row execute function public.audit_row_change();

-- 3) New accounts: owner becomes admin; others become members automatically
--    only if the admin switched on "auto-approve members" in the admin.
create or replace function public.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare auto boolean;
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do update set email = excluded.email;

  if new.email_confirmed_at is not null then
    if lower(new.email) = public.owner_email() then
      update public.profiles set role = 'admin' where id = new.id;
    else
      select coalesce((data -> 'members' ->> 'auto_approve')::boolean, false) into auto
        from public.site_content where id = 'site';
      if coalesce(auto, false) then
        update public.profiles set role = 'subscriber' where id = new.id and role = 'user';
      end if;
    end if;
  end if;
  return new;
end $$;

-- 4) Members-only posts. Only approved members (and the admin) can read them.
create table if not exists public.members_posts (
  id bigint generated always as identity primary key,
  title text not null default '',
  body text not null default '',
  image_path text,
  video_url text,
  link_url text,
  link_label text,
  pinned boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.members_posts enable row level security;
drop policy if exists "members read posts" on public.members_posts;
create policy "members read posts" on public.members_posts
  for select to authenticated using ((public.is_subscriber() and published) or public.is_admin());
drop policy if exists "admins manage posts" on public.members_posts;
create policy "admins manage posts" on public.members_posts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.members_posts from anon;

create or replace function public.touch_members_post() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists members_posts_touch on public.members_posts;
create trigger members_posts_touch before update on public.members_posts
  for each row execute function public.touch_members_post();
drop trigger if exists audit_members_posts on public.members_posts;
create trigger audit_members_posts after insert or update or delete on public.members_posts
  for each row execute function public.audit_row_change();

-- 5) Image storage. "site-media" is public (website pictures).
--    "members-media" is private: only members can open its files.
insert into storage.buckets (id, name, public) values ('site-media', 'site-media', true)
  on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('members-media', 'members-media', false)
  on conflict (id) do update set public = false;

drop policy if exists "bp admin uploads" on storage.objects;
create policy "bp admin uploads" on storage.objects for insert to authenticated
  with check (bucket_id in ('site-media', 'members-media') and public.is_admin());
drop policy if exists "bp admin updates" on storage.objects;
create policy "bp admin updates" on storage.objects for update to authenticated
  using (bucket_id in ('site-media', 'members-media') and public.is_admin());
drop policy if exists "bp admin deletes" on storage.objects;
create policy "bp admin deletes" on storage.objects for delete to authenticated
  using (bucket_id in ('site-media', 'members-media') and public.is_admin());
drop policy if exists "bp members read private media" on storage.objects;
create policy "bp members read private media" on storage.objects for select to authenticated
  using (bucket_id = 'members-media' and public.is_subscriber());
drop policy if exists "bp admin lists site media" on storage.objects;
create policy "bp admin lists site media" on storage.objects for select to authenticated
  using (bucket_id = 'site-media' and public.is_admin());

-- 6) Make sure the owner is admin if they already signed up before this ran.
update public.profiles p set role = 'admin'
  from auth.users u
 where u.id = p.id and lower(u.email) = public.owner_email() and u.email_confirmed_at is not null;
-- And nobody else is.
update public.profiles set role = 'user'
 where role = 'admin' and lower(email) <> public.owner_email();

-- 7) Table privileges. Newer Supabase projects don't grant these automatically.
--    Row Level Security policies above still decide which ROWS each person can touch.
grant usage on schema public to anon, authenticated;
grant select on public.registration_settings, public.prize_pool, public.prize_items, public.site_content to anon, authenticated;
grant update on public.registration_settings, public.prize_pool to authenticated;
grant insert, update, delete on public.prize_items, public.site_content to authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select, delete on public.interest to authenticated;
grant update (status, notes, contacted_at) on public.interest to authenticated;
grant select, insert, update, delete on public.members_posts to authenticated;
grant select on public.audit_log to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.submit_interest(text, text, text, date, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.admin_set_role(uuid, public.app_role) to authenticated;
grant execute on function public.is_admin(), public.is_subscriber(), public.registration_open() to anon, authenticated;
notify pgrst, 'reload schema';
