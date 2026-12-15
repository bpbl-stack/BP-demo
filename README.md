# Bikini Pickleball website

Static site (no build step) hosted on Vercel, with Supabase for the database, sign-in and image storage.

- `index.html`, `styles.css`, `app.js`: the whole site (landing page, main site, members area, admin).
- `config.js`: the Supabase Project URL and anon key. The anon key is public by design. Never put the service_role key here.
- `supabase/`: database setup. Run in order in Supabase > SQL Editor: `0001`, `0002`, `0003`. `0003` is safe to re-run.

Pages: `/` (registration page while the admin switch under Admin > Registration is on, main site when it is off), `/#members`, `/#account`, `/#admin` (owner only), `/#check` (self-test).

Admin is only `bikinipickleball@gmail.com`, enforced in the database (`public.is_admin()`), not just in the page.
