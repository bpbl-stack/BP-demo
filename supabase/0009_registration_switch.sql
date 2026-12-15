-- 0009: registration is an on/off switch the admin controls, not a date.
-- On  = the registration page is the landing page and the form accepts sign-ups.
-- Off = visitors land on the main site and the form is refused.
-- closes_at stays in the table (older pages still send it) but no longer closes anything.
-- Safe to re-run.

update public.registration_settings set closes_at = '2100-01-01T00:00:00Z' where id = 1;

create or replace function public.submit_interest(
  p_name text, p_email text, p_mobile text, p_dob date, p_nationality text,
  p_residence text, p_instagram text, p_tiktok text, p_consent boolean,
  p_extra jsonb default '{}'::jsonb
) returns text language plpgsql security definer set search_path = '' as $$
declare
  s public.registration_settings%rowtype;
  nm text := trim(coalesce(p_name, ''));
  em text := lower(trim(coalesce(p_email, '')));
  ig text := nullif(regexp_replace(trim(coalesce(p_instagram, '')), '^@', ''), '');
  tt text := nullif(regexp_replace(trim(coalesce(p_tiktok, '')), '^@', ''), '');
  ex jsonb := coalesce(p_extra, '{}'::jsonb);
  kv record;
begin
  select * into s from public.registration_settings where id = 1;
  if not s.is_open then raise exception 'registrations_closed'; end if;
  if nm = '' or char_length(nm) > 120 then raise exception 'invalid_name'; end if;
  if char_length(em) > 254 or em !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid_email'; end if;
  if p_dob is null then raise exception 'invalid_dob'; end if;
  if date_part('year', age((now() at time zone 'Asia/Singapore')::date, p_dob)) < s.min_age then
    raise exception 'under_age';
  end if;
  if p_consent is not true then raise exception 'consent_required'; end if;
  if ig is not null and ig !~ '^[A-Za-z0-9._]{1,30}$' then raise exception 'invalid_instagram'; end if;
  if tt is not null and tt !~ '^[A-Za-z0-9._]{1,30}$' then raise exception 'invalid_tiktok'; end if;

  -- Extra answers: a flat object of at most 30 short text answers.
  if jsonb_typeof(ex) <> 'object' then raise exception 'invalid_extra'; end if;
  if (select count(*) from jsonb_object_keys(ex)) > 30 then raise exception 'invalid_extra'; end if;
  for kv in select key, value from jsonb_each(ex) loop
    if char_length(kv.key) > 120 or jsonb_typeof(kv.value) <> 'string'
       or char_length(kv.value #>> '{}') > 1000 then
      raise exception 'invalid_extra';
    end if;
  end loop;

  insert into public.interest (full_name, email, mobile, date_of_birth, nationality, residence, instagram, tiktok, consent, extra)
  values (nm, em, nullif(trim(coalesce(p_mobile, '')), ''), p_dob,
          nullif(trim(coalesce(p_nationality, '')), ''), nullif(trim(coalesce(p_residence, '')), ''),
          ig, tt, true, ex)
  on conflict (email) do nothing;

  if not found then return 'duplicate'; end if;
  return 'ok';
end $$;

revoke all on function public.submit_interest(text, text, text, date, text, text, text, text, boolean, jsonb) from public;
grant execute on function public.submit_interest(text, text, text, date, text, text, text, text, boolean, jsonb) to anon, authenticated;
