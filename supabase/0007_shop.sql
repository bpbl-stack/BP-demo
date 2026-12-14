-- 0007: members-only shop.
-- Products live in members_content (id 'shop'), readable only by members.
-- Order requests: a member can place and see their own; only the owner sees all.

create table if not exists public.shop_orders (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  email text,
  product_id text not null check (char_length(product_id) <= 60),
  product_name text not null check (char_length(product_name) <= 120),
  option text check (char_length(option) <= 60),
  qty int not null default 1 check (qty between 1 and 20),
  price text check (char_length(price) <= 40),
  note text check (char_length(note) <= 500),
  status text not null default 'new' check (status in ('new', 'paid', 'sent', 'cancelled'))
);
alter table public.shop_orders enable row level security;
revoke all on public.shop_orders from anon, authenticated;
grant select, insert on public.shop_orders to authenticated;
grant update (status), delete on public.shop_orders to authenticated;

drop policy if exists "members place orders" on public.shop_orders;
create policy "members place orders" on public.shop_orders for insert to authenticated
  with check (user_id = (select auth.uid()) and public.is_subscriber() and status = 'new');
drop policy if exists "see own orders or admin" on public.shop_orders;
create policy "see own orders or admin" on public.shop_orders for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
drop policy if exists "admin updates orders" on public.shop_orders;
create policy "admin updates orders" on public.shop_orders for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes orders" on public.shop_orders;
create policy "admin deletes orders" on public.shop_orders for delete to authenticated
  using (public.is_admin());

-- Fill in the member's email on the server, so it can't be spoofed.
create or replace function public.shop_order_fill() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.email := (select email from auth.users where id = new.user_id);
  new.status := 'new';
  return new;
end $$;
drop trigger if exists shop_order_fill on public.shop_orders;
create trigger shop_order_fill before insert on public.shop_orders
  for each row execute function public.shop_order_fill();
notify pgrst, 'reload schema';
