-- 0008: public shop with a cart.
-- Products now live in site_content (id 'shop') so everyone can browse.
-- Checkout goes through place_order(), which re-reads prices and the
-- per-product "guests can buy" flag on the server, so nobody can fake them.

insert into public.site_content (id, data) values ('shop', '{}'::jsonb) on conflict (id) do nothing;

alter table public.shop_orders alter column product_id drop not null;
alter table public.shop_orders alter column product_name drop not null;
alter table public.shop_orders alter column user_id drop not null;
alter table public.shop_orders alter column user_id drop default;
alter table public.shop_orders add column if not exists items jsonb not null default '[]'::jsonb;
alter table public.shop_orders add column if not exists name text check (char_length(name) <= 120);
alter table public.shop_orders add column if not exists total text check (char_length(total) <= 40);
alter table public.shop_orders add column if not exists is_guest boolean not null default false;
alter table public.shop_orders drop constraint if exists shop_orders_qty_check;
alter table public.shop_orders add constraint shop_orders_qty_check check (qty between 1 and 600);
alter table public.shop_orders drop constraint if exists shop_orders_status_check;
alter table public.shop_orders add constraint shop_orders_status_check
  check (status in ('new', 'awaiting_payment', 'paid', 'sent', 'cancelled'));

-- Orders are only created through place_order() now.
drop policy if exists "members place orders" on public.shop_orders;
revoke insert on public.shop_orders from authenticated;
drop trigger if exists shop_order_fill on public.shop_orders;

create or replace function public.place_order(p_items jsonb, p_name text default null, p_email text default null, p_note text default null)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  prods jsonb := coalesce((select data->'products' from public.site_content where id = 'shop'), '[]'::jsonb);
  member boolean := public.is_subscriber();
  uid uuid := (select auth.uid());
  em text; it jsonb; pr jsonb; q int; opt text;
  out_items jsonb := '[]'::jsonb; cur text := null; tot numeric := 0; n numeric; new_id bigint;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then raise exception 'empty_cart'; end if;
  if uid is not null then em := (select email from auth.users where id = uid); end if;
  if em is null then
    em := lower(trim(coalesce(p_email, '')));
    if char_length(em) > 254 or em !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid_email'; end if;
  end if;
  if (select count(*) from public.shop_orders where email = em and created_at > now() - interval '1 hour') >= 10 then raise exception 'too_many_orders'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    pr := null;
    select x into pr from jsonb_array_elements(prods) x where x->>'id' = it->>'id' limit 1;
    if pr is null then raise exception 'unknown_product'; end if;
    if coalesce((pr->>'sold_out')::boolean, false) then raise exception 'sold_out'; end if;
    if not member and not coalesce((pr->>'guest')::boolean, false) then raise exception 'members_only'; end if;
    q := greatest(1, least(coalesce((it->>'qty')::int, 1), 20));
    opt := left(nullif(trim(coalesce(it->>'option', '')), ''), 60);
    n := nullif(regexp_replace(coalesce(pr->>'price', ''), '[^0-9.]', '', 'g'), '')::numeric;
    if n is not null then tot := tot + n * q; end if;
    if cur is null then cur := nullif(trim(regexp_replace(coalesce(pr->>'price', ''), '[0-9.,\s]', '', 'g')), ''); end if;
    out_items := out_items || jsonb_build_object('id', pr->>'id', 'name', left(pr->>'name', 120), 'price', left(pr->>'price', 40), 'option', opt, 'qty', q);
  end loop;
  insert into public.shop_orders (user_id, email, name, items, total, note, is_guest, status, product_name, qty)
  values (uid, em, left(nullif(trim(coalesce(p_name, '')), ''), 120), out_items,
          left(coalesce(cur || ' ', '') || to_char(tot, 'FM999,999,990.00'), 40), left(nullif(trim(coalesce(p_note, '')), ''), 500),
          not member, 'new', left((out_items->0->>'name') || case when jsonb_array_length(out_items) > 1 then ' + ' || (jsonb_array_length(out_items) - 1) || ' more' else '' end, 120),
          (select coalesce(sum((x->>'qty')::int), 1) from jsonb_array_elements(out_items) x))
  returning id into new_id;
  return new_id;
end $$;
revoke all on function public.place_order(jsonb, text, text, text) from public;
grant execute on function public.place_order(jsonb, text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
