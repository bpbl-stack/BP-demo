-- Bikini Pickleball: fan voting, cheeky members' polls, and the members-only After Dark page.
-- Run AFTER 0003. Safe to run more than once.

-- 1) Polls. kind 'vote' = public Fan Vote page (anyone can see, members vote).
--    kind 'spicy' = members-only After Dark polls (hot or not, rate the look...).
create table if not exists public.polls (
  id bigint generated always as identity primary key,
  kind text not null default 'vote' check (kind in ('vote', 'spicy')),
  question text not null default '',
  details text not null default '',
  options jsonb not null default '[]'::jsonb,   -- [{ "label": "...", "image": "url or private path" }]
  is_open boolean not null default true,
  show_results boolean not null default true,   -- members see results after voting
  sort int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.polls enable row level security;
drop policy if exists "read polls" on public.polls;
create policy "read polls" on public.polls for select
  using (kind = 'vote' or public.is_subscriber() or public.is_admin());
drop policy if exists "admins manage polls" on public.polls;
create policy "admins manage polls" on public.polls for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 2) Votes: one per member per poll, final. Only through cast_vote().
create table if not exists public.poll_votes (
  poll_id bigint not null references public.polls(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  choice int not null,
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);
alter table public.poll_votes enable row level security;
drop policy if exists "see own votes" on public.poll_votes;
create policy "see own votes" on public.poll_votes for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
drop policy if exists "admins clear votes" on public.poll_votes;
create policy "admins clear votes" on public.poll_votes for delete to authenticated using (public.is_admin());

create or replace function public.cast_vote(p_poll bigint, p_choice int)
returns void language plpgsql security definer set search_path = '' as $$
declare p public.polls;
begin
  if (select auth.uid()) is null then raise exception 'Please sign in to vote.'; end if;
  if not public.is_subscriber() then raise exception 'Only approved members can vote.'; end if;
  select * into p from public.polls where id = p_poll;
  if not found then raise exception 'Poll not found.'; end if;
  if not p.is_open then raise exception 'This vote is closed.'; end if;
  if p_choice < 0 or p_choice >= jsonb_array_length(p.options) then raise exception 'Invalid choice.'; end if;
  insert into public.poll_votes (poll_id, user_id, choice) values (p_poll, (select auth.uid()), p_choice);
exception when unique_violation then raise exception 'You have already voted in this poll.';
end $$;

-- Results: admin always; members only after voting and when the poll shows results.
create or replace function public.poll_results(p_poll bigint)
returns table (choice int, votes bigint) language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.is_admin() or (
      exists (select 1 from public.polls where id = p_poll and show_results)
      and exists (select 1 from public.poll_votes where poll_id = p_poll and user_id = (select auth.uid())))) then
    return;
  end if;
  return query select v.choice, count(*) from public.poll_votes v where v.poll_id = p_poll group by v.choice;
end $$;

-- 3) Members-only editable content (After Dark page text and dares). Not public.
create table if not exists public.members_content (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.members_content enable row level security;
drop policy if exists "members read members content" on public.members_content;
create policy "members read members content" on public.members_content for select to authenticated
  using (public.is_subscriber() or public.is_admin());
drop policy if exists "admins write members content" on public.members_content;
create policy "admins write members content" on public.members_content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 4) Grants (new Supabase projects don't grant automatically).
grant select on public.polls to anon, authenticated;
grant insert, update, delete on public.polls to authenticated;
grant select, delete on public.poll_votes to authenticated;
grant select, insert, update, delete on public.members_content to authenticated;
revoke all on public.members_content from anon;
revoke all on public.poll_votes from anon;
revoke all on function public.cast_vote(bigint, int) from public, anon;
grant execute on function public.cast_vote(bigint, int) to authenticated;
grant execute on function public.poll_results(bigint) to authenticated;
