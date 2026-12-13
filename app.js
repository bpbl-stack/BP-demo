/* Bikini Pickleball site: landing page, main site, members area, admin. */
(() => {
'use strict';
const CFG = window.BP_CONFIG || {};
const OWNER = (CFG.OWNER_EMAIL || 'bikinipickleball@gmail.com').toLowerCase();
const CONFIGURED = /^https:\/\/.+/.test(CFG.SUPABASE_URL || '') && (CFG.SUPABASE_ANON_KEY || '').length > 20;
const sb = CONFIGURED ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY,
  { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
const TZ_OFF = 8 * 3600e3; // Singapore time

/* ---------- default content (everything here is editable in Admin) ---------- */
const DEFAULTS = {
  seo: { title: 'Bikini Pickleball', description: 'Eight players. One court. Real prizes. The boldest pickleball show in Singapore.' },
  theme: { primary: '#5c011d', cream: '#faf3e6', accent: '#e8b04a', logo: '/assets/logo.png' },
  announcement: { on: false, text: 'Season 01 is coming. Join the Members’ Club for first access.', link_label: 'Join now', link: 'members' },
  order: ['hero', 'about', 'format', 'prize', 'players', 'schedule', 'watch', 'gallery', 'sponsors', 'faq', 'members_teaser', 'contact'],
  hero: { on: true, nav: '', eyebrow: 'Season 01 · Singapore', title: 'Pickleball,\nbut make it iconic.',
    subtitle: 'Eight players. One court. Cash prizes, individual awards and a place in the next season.',
    image: '', button: 'Meet the players', button_link: 'players', button2: 'Members’ Club', button2_link: 'members' },
  about: { on: true, nav: 'About', eyebrow: 'The show', title: 'What is Bikini Pickleball?',
    body: 'A competitive pickleball series with a beach-club attitude. Real matches, real rivalries, and a prize pool that grows all season.\n\nPlayers choose their own comfortable swimwear and cover options.', image: '' },
  format: { on: true, nav: 'Format', eyebrow: 'How it works', title: 'The format', items: [
    { icon: '🏓', title: '8 players', text: 'A hand-picked line-up competes across the season.' },
    { icon: '🔥', title: 'Weekly matches', text: 'Doubles and singles, filmed and released every week.' },
    { icon: '🗳️', title: 'Fans vote', text: 'Fans help decide the Fan Favourite award.' },
    { icon: '🏆', title: 'Prizes', text: 'Cash for the champion plus individual awards.' } ] },
  prize: { on: true, nav: 'Prizes', eyebrow: 'Prize pool', title: 'What’s at stake', text: 'The pool grows as the season goes on.', show_items: true },
  players: { on: true, nav: 'Players', eyebrow: 'The line-up', title: 'The players', intro: '', empty: 'Players will be revealed soon. Stay tuned.', items: [] },
  schedule: { on: true, nav: 'Schedule', eyebrow: 'Dates', title: 'Schedule', empty: 'Dates announced soon.', items: [] },
  watch: { on: true, nav: 'Watch', eyebrow: 'Episodes', title: 'Watch', empty: 'Episodes drop soon.', items: [] },
  gallery: { on: false, nav: 'Gallery', eyebrow: 'Behind the scenes', title: 'Gallery', items: [] },
  sponsors: { on: false, nav: 'Partners', eyebrow: 'Partners', title: 'Our partners', items: [] },
  faq: { on: true, nav: 'FAQ', eyebrow: 'Questions', title: 'FAQ', items: [
    { q: 'Who can take part?', a: 'Players aged 21 and over. Register your interest while registrations are open and we will be in touch.' },
    { q: 'Do I need to wear a bikini?', a: 'No. Players choose their own comfortable swimwear and cover options.' },
    { q: 'How do I get exclusive content?', a: 'Create a free account in the Members’ Club. Once approved you can see members-only posts and videos.' } ] },
  members_teaser: { on: true, nav: '', eyebrow: 'Members’ Club', title: 'Get closer to the court',
    text: 'Behind-the-scenes clips, early announcements and members-only content.', button: 'Join or sign in' },
  contact: { on: true, nav: 'Contact', eyebrow: 'Say hi', title: 'Get in touch', text: 'Partnerships, press or questions? Reach us here.',
    email: '', instagram: '', tiktok: '', youtube: '' },
  footer: { text: '© 2026 Bikini Pickleball. All rights reserved.', links: [] },
  members: { title: 'Members’ Club', intro: 'Sign in to see exclusive posts, videos and early news.',
    pending: 'Thanks for joining! Your membership is waiting for approval. We’ll let you in shortly.',
    empty: 'No exclusive content yet. Check back soon.', auto_approve: false },
  account: { title: 'Sign in', intro: 'Members and team, sign in here.' },
  landing: { eyebrow: 'Registrations open', countdown_label: 'Registrations close in', form_title: 'Register your interest',
    success: 'You’re on the list! We’ll email you soon.', duplicate: 'You’re already registered with this email. We’ll be in touch.',
    members_link: 'Members sign in', team_link: 'Team sign in', members_cta: 'Join the Members’ Club', members_cta_text: 'Fans: create a free account for exclusive content.' },
  nav_join: { label: 'Join' }
};
const REG_DEFAULT = { is_open: true, closes_at: new Date(Date.now() + 30 * 864e5).toISOString(), min_age: 21, content: {
  headline: 'Think you have\nwhat it takes?', pitch: 'Eight players. One court. A shot at cash prizes, individual awards and a place in the next season. Register your interest and we will email you.',
  note: 'Players choose their own comfortable swimwear and cover options.', consent: 'I consent to Bikini Pickleball storing my details and contacting me by email about the show.',
  button: 'Register my interest', fields: {
    name: { label: 'Full name', on: true, required: true }, email: { label: 'Email', on: true, required: true },
    mobile: { label: 'Mobile number', on: true, required: false }, dob: { label: 'Date of birth', on: true, required: true },
    nationality: { label: 'Nationality', on: true, required: true }, residence: { label: 'Country of residence', on: true, required: true },
    instagram: { label: 'Instagram handle', on: true, required: false }, tiktok: { label: 'TikTok handle', on: true, required: false } } } };

/* ---------- state ---------- */
const S = { content: clone(DEFAULTS), reg: clone(REG_DEFAULT), prize: null, prizeItems: [], session: null, profile: null,
  loaded: false, view: localStorage.getItem('bp_view') || 'main', adminTab: 'content', adminSec: 'hero', draft: null, dirty: false };

/* ---------- helpers ---------- */
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function merge(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (base && typeof base === 'object') { const out = { ...base }; if (over && typeof over === 'object' && !Array.isArray(over)) for (const k of Object.keys(over)) out[k] = k in base ? merge(base[k], over[k]) : over[k]; return out; }
  return over === undefined || over === null ? base : over;
}
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function safeUrl(u) { u = String(u || '').trim(); if (!u) return ''; if (/^(https?:|mailto:|tel:|\/)/i.test(u)) return u; if (/^[\w.-]+\.[a-z]{2,}/i.test(u)) return 'https://' + u; return ''; }
function toast(msg, err) { const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 3200); }
function modal(html) { $('#modal-body').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modal-body').innerHTML = ''; }
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
const isAdmin = () => !!(S.profile && S.profile.role === 'admin' && (S.session?.user?.email || '').toLowerCase() === OWNER);
const isMember = () => !!(S.profile && (S.profile.role === 'subscriber' || S.profile.role === 'admin'));
function regOpen() { return S.reg.is_open && Date.now() < new Date(S.reg.closes_at).getTime(); }
function sgParts(iso) { const d = new Date(new Date(iso).getTime() + TZ_OFF); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), hh: d.getUTCHours(), mm: d.getUTCMinutes() }; }
const pad = n => String(n).padStart(2, '0');
function sgDateStr(iso) { const p = sgParts(iso); return `${p.y}-${pad(p.m + 1)}-${pad(p.d)}`; }
function fmtSG(iso, withTime = true) {
  const p = sgParts(iso); const dt = new Date(Date.UTC(p.y, p.m, p.d));
  const day = dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  if (!withTime) return day; const h = p.hh % 12 || 12; return `${day} at ${h}:${pad(p.mm)} ${p.hh < 12 ? 'am' : 'pm'} SGT`;
}
function fmtDate(iso) { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
function money(n, cur) { return (cur || 'SGD') + ' ' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 }); }
function ytId(u) { const m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; }
function embedHtml(u) {
  u = safeUrl(u); if (!u) return ''; const y = ytId(u);
  if (y) return `<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/${y}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  const v = u.match(/vimeo\.com\/(\d+)/); if (v) return `<div class="embed"><iframe src="https://player.vimeo.com/video/${v[1]}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen></iframe></div>`;
  if (/\.(mp4|webm|mov)(\?|$)/i.test(u)) return `<div class="embed"><video src="${esc(u)}" controls autoplay playsinline></video></div>`;
  return `<p><a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Open video ↗</a></p>`;
}
function thumbOf(item) { if (item.thumbnail) return item.thumbnail; const y = ytId(item.url); return y ? `https://i.ytimg.com/vi/${y}/hqdefault.jpg` : ''; }
function applyTheme() {
  const t = S.content.theme, r = document.documentElement.style;
  if (/^#[0-9a-f]{6}$/i.test(t.primary)) r.setProperty('--p', t.primary);
  if (/^#[0-9a-f]{6}$/i.test(t.cream)) r.setProperty('--c', t.cream);
  if (/^#[0-9a-f]{6}$/i.test(t.accent)) r.setProperty('--a', t.accent);
  document.title = S.content.seo.title || 'Bikini Pickleball';
  const md = $('meta[name=description]'); if (md) md.content = S.content.seo.description || '';
}
const logo = () => esc(S.content.theme.logo || '/assets/logo.png');

/* ---------- data ---------- */
async function loadPublic() {
  if (!sb) return;
  const [c, r, p, pi] = await Promise.all([
    sb.from('site_content').select('data').eq('id', 'site').maybeSingle(),
    sb.from('registration_settings').select('*').eq('id', 1).maybeSingle(),
    sb.from('prize_pool').select('*').eq('id', 1).maybeSingle(),
    sb.from('prize_items').select('*').order('sort')]);
  if (c.data?.data) S.content = merge(clone(DEFAULTS), c.data.data);
  if (r.data) S.reg = { ...r.data, content: merge(clone(REG_DEFAULT.content), r.data.content || {}) };
  if (p.data) S.prize = p.data; if (pi.data) S.prizeItems = pi.data;
  S.loadErr = c.error || r.error ? (c.error || r.error).message : null;
}
async function loadProfile() {
  S.profile = null; if (!sb || !S.session) return;
  const { data } = await sb.from('profiles').select('*').eq('id', S.session.user.id).maybeSingle();
  S.profile = data;
}

/* ---------- router ---------- */
function route() { const h = location.hash.replace(/^#\/?/, '').split('?')[0]; return h || 'home'; }
function go(r) { if (location.hash === '#' + r) render(); else location.hash = r; }
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

function render() {
  applyTheme(); const r = route(); const app = $('#app'); let html;
  if (!CONFIGURED && r !== 'check') html = notConfigured();
  else if (r === 'admin') html = header() + (isAdmin() ? adminPage() : S.session ? `<div class="page"><div class="wrap"><div class="lock"><div class="ic">\u26d4</div><h2 style="color:var(--p)">Admin only</h2><p class="lead" style="margin:10px auto 20px">You\u2019re signed in as ${esc(S.session.user.email)}, which isn\u2019t the owner account.</p><button class="btn" data-signout>Sign out and switch account</button></div></div></div>` : authPage('Admin sign in', 'Only the Bikini Pickleball owner account can open the admin.'));
  else if (r === 'account') html = header() + (S.session ? accountPage() : authPage());
  else if (r === 'members' || r === 'join') html = header() + membersPage(r === 'join');
  else if (r === 'reset') html = header() + resetPage();
  else if (r === 'check') html = header() + checkPage();
  else if (r === 'landing' && isAdmin()) html = landingPage();
  else html = showLanding() ? landingPage() : mainSite();
  app.innerHTML = html + adminBar();
  after(r);
}
function showLanding() { if (!regOpen()) return false; if (isAdmin()) return S.view === 'landing'; return true; }

function after(r) {
  // interactions after render
  $$('[data-go]').forEach(b => b.onclick = e => { e.preventDefault(); const t = b.dataset.go; $('.hdr nav')?.classList.remove('open'); nav(t); });
  const mt = $('.menu-t'); if (mt) mt.onclick = () => $('.hdr nav').classList.toggle('open');
  $$('[data-signout]').forEach(b => b.onclick = signOut);
  $$('[data-view]').forEach(b => b.onclick = () => { S.view = b.dataset.view; localStorage.setItem('bp_view', S.view); if (route() === 'home') render(); else go('home'); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));
  const bar = $('.bar i'); if (bar) setTimeout(() => bar.style.width = bar.dataset.w + '%', 300);
  if ($('#reg-form')) bindLanding();
  if ($('#auth-form')) bindAuth();
  if ((r === 'members' || r === 'join') && isMember()) loadPosts();
  if (r === 'admin' && isAdmin()) bindAdmin();
  if (r === 'check') runChecks();
  if (r === 'reset') bindReset();
  bindMainInteractions();
  tick();
}
function nav(t) {
  if (!t) return; const u = safeUrl(t);
  if (/^https?:/i.test(t)) { window.open(u, '_blank', 'noopener'); return; }
  if (['members', 'join', 'account', 'admin', 'check'].includes(t)) return go(t);
  if (t === 'register' || t === 'top') { if (route() !== 'home') go('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const scroll = () => { const el = document.getElementById('s-' + t); if (el) el.scrollIntoView({ behavior: 'smooth' }); };
  if (route() !== 'home' || showLanding()) { if (isAdmin()) { S.view = 'main'; localStorage.setItem('bp_view', 'main'); } go('home'); setTimeout(scroll, 120); } else scroll();
}

/* ---------- shared chrome ---------- */
function header() {
  const C = S.content; const links = C.order.filter(k => C[k]?.on && C[k]?.nav).map(k => `<a href="#" data-go="${k}">${esc(C[k].nav)}</a>`).join('');
  const acct = S.session ? `<a href="#account">Account</a>` : `<a href="#account">Sign in</a>`;
  const ann = C.announcement.on && C.announcement.text ? `<div class="annc">${esc(C.announcement.text)} ${C.announcement.link ? `<a href="#" data-go="${esc(C.announcement.link)}">${esc(C.announcement.link_label || 'More')}</a>` : ''}</div>` : '';
  return `${ann}<header class="hdr"><div class="wrap"><a class="logo" href="#" data-go="top"><img src="${logo()}" alt="Bikini Pickleball"></a>
  <button class="menu-t" aria-label="Menu">☰</button><nav>${showLanding() ? '' : links}<a href="#members">Members</a>${isAdmin() ? '<a href="#admin">Admin</a>' : ''}${acct}${S.session ? '' : `<a href="#join" class="btn gold sm" style="opacity:1;color:var(--p2)">${esc(C.nav_join?.label || 'Join')}</a>`}</nav></div></header>`;
}
function footer() {
  const F = S.content.footer;
  return `<footer class="ft"><div class="wrap"><img src="${logo()}" alt=""><span>${esc(F.text)}${(F.links || []).map(l => safeUrl(l.url) ? `<a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.label)}</a>` : '').join('')}<a href="#account">Sign in</a></span></div></footer>`;
}
function adminBar() {
  if (!isAdmin()) return ''; const open = regOpen(); const r = route();
  const onLanding = r === 'landing' || (r === 'home' && showLanding()); const onMain = r === 'home' && !showLanding();
  return `<div class="abar"><span class="st">${open ? '🟢 Registrations open' : '🔴 Closed: main site is live'}</span>
  <button data-view="landing" class="${onLanding ? 'on' : ''}">Landing page</button><button data-view="main" class="${onMain ? 'on' : ''}">Main site</button>
  <button onclick="location.hash='members'" class="${r === 'members' ? 'on' : ''}">Members</button><button onclick="location.hash='admin'" class="${r === 'admin' ? 'on' : ''}">Admin</button><button data-signout>Sign out</button></div>`;
}
function notConfigured() {
  return `<div class="land"><div class="top"><img src="/assets/logo.png" alt="Bikini Pickleball"></div><div class="wrap center"><h1 style="font-size:48px">Almost there</h1>
  <p class="pitch">The site isn't connected to its database yet. Add the Supabase URL and anon key to <b>config.js</b>.</p><a class="btn light" href="#check">Run the self-test</a></div></div>`;
}

/* ---------- landing ---------- */
function landingPage() {
  const L = S.content.landing, R = S.reg, c = R.content, f = c.fields;
  const fld = (k, type, extra = '') => f[k]?.on === false ? '' : `<div class="fld"><label for="f-${k}">${esc(f[k]?.label || k)}${f[k]?.required ? ' *' : ''}</label><input id="f-${k}" name="${k}" type="${type}" ${f[k]?.required ? 'required' : ''} ${extra}></div>`;
  const open = regOpen();
  return `<div class="land"><div class="top"><img src="${logo()}" alt="Bikini Pickleball"></div>
  <div class="body"><div class="reveal"><span class="eyebrow">${esc(L.eyebrow)}</span><h1>${esc(c.headline)}</h1><p class="pitch">${esc(c.pitch)}</p>
   ${open ? `<div class="muted" style="color:var(--c);opacity:.75;font-size:13px;text-transform:uppercase;letter-spacing:.12em">${esc(L.countdown_label)}</div>
   <div class="cd" id="cd"><div><b data-u="d">0</b><span>Days</span></div><div><b data-u="h">0</b><span>Hours</span></div><div><b data-u="m">0</b><span>Mins</span></div><div><b data-u="s">0</b><span>Secs</span></div></div>
   <p style="opacity:.75;font-size:14px">Closes ${esc(fmtSG(R.closes_at))}</p>` : ''}
   ${c.note ? `<p style="opacity:.8;font-size:14px;margin-top:20px">${esc(c.note)}</p>` : ''}
   ${L.members_cta ? `<div style="margin-top:26px;padding-top:20px;border-top:1px solid rgba(255,255,255,.15)"><p style="opacity:.85;font-size:15px;margin:0 0 12px">${esc(L.members_cta_text)}</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn gold" href="#join">${esc(L.members_cta)}</a><a class="btn ghost" href="#account">Sign in</a></div></div>` : ''}</div>
  <div class="form reveal" id="form-box">${open ? `<h3>${esc(L.form_title)}</h3><form id="reg-form" novalidate>
   ${fld('name', 'text', 'autocomplete="name" maxlength="120"')}${fld('email', 'email', 'autocomplete="email" maxlength="254"')}
   <div class="row2">${fld('mobile', 'tel', 'autocomplete="tel" maxlength="40"')}${fld('dob', 'date', `max="${new Date().toISOString().slice(0, 10)}"`)}</div>
   <div class="row2">${fld('nationality', 'text', 'maxlength="80"')}${fld('residence', 'text', 'maxlength="80"')}</div>
   <div class="row2">${fld('instagram', 'text', 'placeholder="@yourhandle" maxlength="31"')}${fld('tiktok', 'text', 'placeholder="@yourhandle" maxlength="31"')}</div>
   <label class="chk"><input type="checkbox" name="age" required> I confirm I am ${esc(R.min_age)} or older.</label>
   <label class="chk"><input type="checkbox" name="consent" required> ${esc(c.consent)}</label>
   <div id="reg-msg"></div><button class="btn" style="width:100%;margin-top:6px" type="submit">${esc(c.button)}</button></form>`
   : `<div class="done"><div class="big">🏓</div><h3>Registrations are closed</h3></div>`}</div></div>
  <div class="links"><a href="#members">${esc(L.members_link)}</a> · <a href="#account">${esc(L.team_link)}</a></div></div>`;
}
function bindLanding() {
  const form = $('#reg-form'); const f = S.reg.content.fields;
  form.onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(form)); const msg = $('#reg-msg'); const err = t => msg.innerHTML = `<div class="msg err">${esc(t)}</div>`;
    for (const k of Object.keys(f)) if (f[k].on !== false && f[k].required && !String(d[k] || '').trim()) return err(`Please fill in ${f[k].label}.`);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email || '')) return err('Please enter a valid email.');
    if (!d.dob) return err('Please enter your date of birth.');
    const ig = (d.instagram || '').replace(/^@/, '').trim(), tt = (d.tiktok || '').replace(/^@/, '').trim();
    const handlesOn = f.instagram?.on !== false || f.tiktok?.on !== false;
    if (handlesOn && !ig && !tt) return err('Please add your Instagram or TikTok handle.');
    if ((ig && !/^[A-Za-z0-9._]{1,30}$/.test(ig)) || (tt && !/^[A-Za-z0-9._]{1,30}$/.test(tt))) return err('Handles can only use letters, numbers, dots and underscores.');
    const dob = new Date(d.dob), now = new Date(); let age = now.getFullYear() - dob.getFullYear(); if (now < new Date(now.getFullYear(), dob.getMonth(), dob.getDate())) age--;
    if (age < S.reg.min_age) return err(`Sorry, you must be ${S.reg.min_age} or older to take part.`);
    if (!d.age) return err('Please confirm your age.'); if (!d.consent) return err('Please tick the consent box.');
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending…';
    const { data, error } = await sb.rpc('submit_interest', { p_name: d.name || '', p_email: (d.email || '').toLowerCase().trim(), p_mobile: d.mobile || null, p_dob: d.dob,
      p_nationality: d.nationality || null, p_residence: d.residence || null, p_instagram: ig || null, p_tiktok: tt || null, p_consent: true });
    btn.disabled = false; btn.textContent = S.reg.content.button;
    if (error) { const m = error.message || ''; const map = { under_age: `Sorry, you must be ${S.reg.min_age} or older.`, registrations_closed: 'Registrations have closed.', invalid_email: 'Please check your email.', invalid_instagram: 'Please check your Instagram handle.', invalid_tiktok: 'Please check your TikTok handle.' };
      return err(Object.entries(map).find(([k]) => m.includes(k))?.[1] || 'Something went wrong. Please try again.'); }
    const L = S.content.landing;
    $('#form-box').innerHTML = `<div class="done"><div class="big">${data === 'duplicate' ? '👋' : '🎉'}</div><h3>${data === 'duplicate' ? 'Already registered' : 'You’re in!'}</h3><p>${esc(data === 'duplicate' ? L.duplicate : L.success)}</p></div>`;
  };
}
function tick() {
  clearInterval(tick.t); const cd = $('#cd'); if (!cd) return;
  const upd = () => { const ms = new Date(S.reg.closes_at).getTime() - Date.now(); if (ms <= 0) { clearInterval(tick.t); render(); return; }
    const u = { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
    for (const k in u) { const el = cd.querySelector(`[data-u=${k}]`); if (el) el.textContent = k === 'd' ? u[k] : pad(u[k]); } };
  upd(); tick.t = setInterval(upd, 1000);
}

/* ---------- main site ---------- */
function mainSite() {
  const C = S.content; const R = { hero, about, format, prize, players, schedule, watch, gallery, sponsors, faq, members_teaser, contact };
  return header() + C.order.filter(k => C[k]?.on && R[k]).map(k => R[k](C[k], k)).join('') + footer();
}
const sec = (k, cls, inner) => `<section class="s ${cls}" id="s-${k}"><div class="wrap reveal">${inner}</div></section>`;
const head = (x, light) => `${x.eyebrow ? `<span class="eyebrow">${esc(x.eyebrow)}</span>` : ''}<h2 ${light ? '' : 'style="color:var(--p)"'}>${esc(x.title)}</h2>`;
function hero(x) {
  return `<section class="hero" id="s-hero">${x.image ? `<div class="bg" style="background-image:url('${esc(safeUrl(x.image))}')"></div>` : ''}<div class="ball"></div>
  <div class="wrap reveal">${x.eyebrow ? `<span class="eyebrow">${esc(x.eyebrow)}</span>` : ''}<h1>${esc(x.title)}</h1><p>${esc(x.subtitle)}</p>
  <div class="ctas">${x.button ? `<a class="btn gold" href="#" data-go="${esc(x.button_link)}">${esc(x.button)}</a>` : ''}${x.button2 ? `<a class="btn ghost" href="#" data-go="${esc(x.button2_link)}">${esc(x.button2)}</a>` : ''}</div></div></section>`;
}
function about(x, k) { return sec(k, '', `<div class="grid2"><div>${head(x)}<p class="lead pre" style="margin-top:18px">${esc(x.body)}</p></div>${x.image ? `<img class="img-r" src="${esc(safeUrl(x.image))}" alt="">` : `<img src="/assets/icon.png" alt="" style="border-radius:24px;max-width:360px;justify-self:center;width:100%">`}</div>`); }
function format(x, k) { return sec(k, 'alt', `${head(x)}<div class="cards">${(x.items || []).map(i => `<div class="card"><div class="ic">${esc(i.icon)}</div><h3>${esc(i.title)}</h3><p class="pre">${esc(i.text)}</p></div>`).join('')}</div>`); }
function prize(x, k) {
  const p = S.prize || { current_amount: 0, target_amount: 1, currency: 'SGD', season: '' }; const w = Math.min(100, Math.round(p.current_amount / p.target_amount * 100));
  return sec(k, 'dark', `${head(x, true)}<p class="lead" style="margin:14px 0 26px">${esc(x.text)}</p><div class="prize-amt">${esc(money(p.current_amount, p.currency))}</div>
  <div class="bar"><i data-w="${w}"></i></div><div style="opacity:.8;font-size:14px">${w}% of the ${esc(money(p.target_amount, p.currency))} target${p.season ? ' · ' + esc(p.season) : ''}</div>
  ${x.show_items && S.prizeItems.length ? `<div class="prize-list">${S.prizeItems.map(i => `<div><span>${esc(i.label)}</span><b>${esc(money(i.amount, p.currency))}</b></div>`).join('')}</div>` : ''}`);
}
function players(x, k) {
  const it = x.items || [];
  return sec(k, '', `${head(x)}${x.intro ? `<p class="lead pre" style="margin-top:14px">${esc(x.intro)}</p>` : ''}${it.length ? `<div class="players">${it.map((p, i) => `<button class="player" data-player="${i}">${p.photo ? `<img src="${esc(safeUrl(p.photo))}" alt="${esc(p.name)}" loading="lazy">` : `<div class="ph">BP</div>`}<div class="cap"><b>${esc(p.name)}</b><span>${esc(p.tagline || '')}</span></div></button>`).join('')}</div>` : `<div class="empty">${esc(x.empty)}</div>`}`);
}
function schedule(x, k) { const it = x.items || []; return sec(k, 'alt', `${head(x)}${it.length ? `<div class="tl">${it.map(e => `<div class="ev"><div class="d">${esc(e.date)}</div><div><b>${esc(e.title)}</b>${e.location ? `<div class="muted">📍 ${esc(e.location)}</div>` : ''}${e.details ? `<p class="pre" style="margin:6px 0 0">${esc(e.details)}</p>` : ''}</div></div>`).join('')}</div>` : `<div class="empty">${esc(x.empty)}</div>`}`); }
function watch(x, k) { const it = x.items || []; return sec(k, '', `${head(x)}${it.length ? `<div class="vids">${it.map((v, i) => `<button class="vid" data-vid="${i}">${thumbOf(v) ? `<img src="${esc(safeUrl(thumbOf(v)))}" alt="" loading="lazy">` : ''}<div class="play">▶</div><div class="t">${esc(v.title)}</div></button>`).join('')}</div>` : `<div class="empty">${esc(x.empty)}</div>`}`); }
function gallery(x, k) { const it = x.items || []; return it.length ? sec(k, 'alt', `${head(x)}<div class="gal">${it.map((g, i) => `<button data-gal="${i}"><img src="${esc(safeUrl(g.image))}" alt="${esc(g.caption || '')}" loading="lazy"></button>`).join('')}</div>`) : ''; }
function sponsors(x, k) { const it = x.items || []; return it.length ? sec(k, '', `<div class="center">${head(x)}</div><div class="sponsors">${it.map(s => `<a ${safeUrl(s.url) ? `href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener"` : ''} title="${esc(s.name)}">${s.logo ? `<img src="${esc(safeUrl(s.logo))}" alt="${esc(s.name)}">` : `<b>${esc(s.name)}</b>`}</a>`).join('')}</div>`) : ''; }
function faq(x, k) { return sec(k, 'alt', `${head(x)}<div class="faq">${(x.items || []).map(q => `<details><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join('')}</div>`); }
function members_teaser(x, k) { return sec(k, 'dark', `<div class="grid2"><div>${head(x, true)}<p class="lead" style="margin:16px 0 24px">${esc(x.text)}</p><a class="btn gold" href="${S.session ? '#members' : '#join'}">${esc(x.button)}</a></div><div class="center" style="font-size:110px">🔒</div></div>`); }
function contact(x, k) {
  const l = []; if (x.email) l.push(`<a class="btn" href="mailto:${esc(x.email)}">✉ ${esc(x.email)}</a>`);
  const soc = (u, n, base) => { if (!u) return; const url = /^https?:/.test(u) ? u : base + u.replace(/^@/, ''); l.push(`<a class="btn ghost" style="color:var(--p)" href="${esc(safeUrl(url))}" target="_blank" rel="noopener">${n}</a>`); };
  soc(x.instagram, 'Instagram', 'https://instagram.com/'); soc(x.tiktok, 'TikTok', 'https://tiktok.com/@'); soc(x.youtube, 'YouTube', 'https://youtube.com/@');
  return sec(k, '', `${head(x)}<p class="lead pre" style="margin-top:14px">${esc(x.text)}</p><div class="socials">${l.join('')}</div>`);
}
function bindMainInteractions() {
  const C = S.content;
  $$('[data-player]').forEach(b => b.onclick = () => { const p = C.players.items[+b.dataset.player]; const ig = (p.instagram || '').replace(/^@/, '');
    modal(`<div class="grid2" style="gap:24px;align-items:start">${p.photo ? `<img class="img-r" style="aspect-ratio:3/4" src="${esc(safeUrl(p.photo))}" alt="">` : ''}<div><span class="eyebrow">${esc(p.tagline || '')}</span><h2 style="color:var(--p)">${esc(p.name)}</h2>
    ${p.country ? `<p class="muted">${esc(p.country)}</p>` : ''}<p class="pre">${esc(p.bio || '')}</p>${ig ? `<a class="btn" href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener">@${esc(ig)} on Instagram</a>` : ''}</div></div>`); });
  $$('[data-vid]').forEach(b => b.onclick = () => { const v = C.watch.items[+b.dataset.vid]; modal(`<h3 class="h" style="font-size:26px;color:var(--p);margin-bottom:12px">${esc(v.title)}</h3>${embedHtml(v.url)}${v.description ? `<p class="pre">${esc(v.description)}</p>` : ''}`); });
  $$('[data-gal]').forEach(b => b.onclick = () => { const g = C.gallery.items[+b.dataset.gal]; modal(`<img src="${esc(safeUrl(g.image))}" style="border-radius:12px;margin:0 auto" alt="">${g.caption ? `<p class="center">${esc(g.caption)}</p>` : ''}`); });
}

/* ---------- auth ---------- */
const G_ICON = '<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
function authPage(title, intro) {
  const A = S.content.account;
  return `<div class="page"><div class="wrap"><div class="auth"><h2>${esc(title || A.title)}</h2><p class="muted">${esc(intro || A.intro)}</p>${authForm()}</div></div></div>`;
}
function authForm(join) {
  return `<button class="gbtn" id="g-btn">${G_ICON} ${join ? 'Continue' : 'Sign in'} with Google</button><div class="or">or with email</div>
  <div class="tabs"><button class="${join ? '' : 'on'}" data-mode="in">Sign in</button><button class="${join ? 'on' : ''}" data-mode="up">Create account</button></div>
  <form id="auth-form"><div class="fld" id="name-f" hidden><label>Your name</label><input name="name" autocomplete="name" maxlength="80"></div>
  <div class="fld"><label>Email</label><input name="email" type="email" required autocomplete="email"></div>
  <div class="fld"><label>Password</label><input name="password" type="password" required minlength="8" autocomplete="current-password"></div>
  <div id="auth-msg"></div><button class="btn" style="width:100%" type="submit" id="auth-sub">Sign in</button></form>
  <p class="center" style="font-size:14px;margin-top:14px"><button class="linkb" id="forgot">Forgot password?</button></p>`;
}
function bindAuth() {
  let mode = $('[data-mode=up].on') ? 'up' : 'in'; const form = $('#auth-form'); const msg = (t, k = 'err') => $('#auth-msg').innerHTML = `<div class="msg ${k}">${esc(t)}</div>`;
  const back = ['home', 'join'].includes(route()) ? 'members' : route();
  $('#g-btn').onclick = async () => { localStorage.setItem('bp_after', back === 'account' ? '' : back);
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/' } });
    if (error) msg(/provider is not enabled/i.test(error.message) ? 'Google sign-in isn’t switched on yet. Use email for now.' : error.message); };
  $$('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; $$('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
    $('#name-f').hidden = mode !== 'up'; $('#auth-sub').textContent = mode === 'up' ? 'Create account' : 'Sign in'; form.password.autocomplete = mode === 'up' ? 'new-password' : 'current-password'; $('#auth-msg').innerHTML = ''; });
  form.onsubmit = async e => {
    e.preventDefault(); const email = form.email.value.trim().toLowerCase(), password = form.password.value; const b = $('#auth-sub'); b.disabled = true;
    try {
      if (mode === 'up') {
        if (password.length < 8) return msg('Use at least 8 characters for your password.');
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: form.name.value.trim() }, emailRedirectTo: location.origin + '/#' + (back === 'account' ? 'members' : back) } });
        if (error) return msg(/rate limit/i.test(error.message) ? 'Too many sign-ups right now. Please try again in a few minutes.' : error.message);
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) { $$('[data-mode=in]')[0].click(); form.email.value = email; return msg('This email already has an account. Sign in below, or press "Forgot password?" to set a new password.', 'info'); }
        if (!data.session) { $('#auth-form').innerHTML = `<div class="msg ok">Almost done! We sent a confirmation link to <b>${esc(email)}</b>. Click it, and you\u2019ll be signed in automatically. (Check your spam folder too.)</div><button type="button" class="btn" style="width:100%" onclick="location.reload()">I\u2019ve confirmed, sign me in</button>`; return; }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) return msg(/confirm/i.test(error.message) ? 'Please confirm your email first. Check your inbox (and spam) for the link.' : /rate limit/i.test(error.message) ? 'Too many attempts. Please wait a minute and try again.' : 'Wrong email or password. If you signed up with Google, use the Google button. Otherwise press "Forgot password?".');
      }
    } finally { b.disabled = false; }
  };
  if (mode === 'up') { $('#name-f').hidden = false; $('#auth-sub').textContent = 'Create account'; form.password.autocomplete = 'new-password'; }
  $('#forgot').onclick = async () => { const email = form.email.value.trim(); if (!email) return msg('Type your email above first, then press Forgot password.', 'info');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/#reset' }); msg(error ? error.message : 'If that email has an account, a reset link is on its way.', error ? 'err' : 'ok'); };
}
function resetPage() { return `<div class="page"><div class="wrap"><div class="auth"><h2>New password</h2>${S.session ? `<form id="reset-form"><div class="fld"><label>New password</label><input name="p" type="password" minlength="8" required autocomplete="new-password"></div><div id="auth-msg"></div><button class="btn" style="width:100%">Save password</button></form>` : '<p>Open the reset link from your email again. It may have expired.</p>'}</div></div></div>`; }
function bindReset() { const f = $('#reset-form'); if (!f) return; f.onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.updateUser({ password: f.p.value });
  if (error) $('#auth-msg').innerHTML = `<div class="msg err">${esc(error.message)}</div>`; else { toast('Password updated'); go(isAdmin() ? 'admin' : 'members'); } }; }
function accountPage() {
  const u = S.session.user, role = isAdmin() ? 'Admin (owner)' : isMember() ? 'Member' : 'Waiting for member approval';
  return `<div class="page"><div class="wrap"><div class="auth"><h2>Your account</h2><p><b>${esc(u.email)}</b><br><span class="muted">${esc(role)}</span></p>
  <div class="fld"><label>Display name</label><input id="dn" value="${esc(S.profile?.display_name || '')}" maxlength="80"></div><button class="btn sm" id="dn-save">Save name</button>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:24px">${isAdmin() ? '<a class="btn" href="#admin">Open admin</a>' : ''}<a class="btn ${isAdmin() ? 'ghost' : ''}" href="#members" style="${isAdmin() ? 'color:var(--p)' : ''}">Members’ Club</a><button class="btn ghost" style="color:var(--p)" data-signout>Sign out</button></div></div></div></div>`;
}
document.addEventListener('click', async e => { if (e.target.id === 'dn-save') { const v = $('#dn').value.trim(); const { error } = await sb.from('profiles').update({ display_name: v }).eq('id', S.session.user.id); toast(error ? error.message : 'Saved', !!error); } });
async function signOut() { await sb.auth.signOut(); S.session = null; S.profile = null; go('home'); render(); toast('Signed out'); }

/* ---------- members ---------- */
function membersPage(join) {
  const M = S.content.members;
  if (!S.session) return `<div class="page"><div class="wrap"><div class="lock"><div class="ic">🔒</div><h2 style="color:var(--p)">${esc(M.title)}</h2><p class="lead" style="margin:10px auto 26px">${esc(M.intro)}</p></div><div class="auth">${authForm(join)}</div></div></div>`;
  if (!isMember()) return `<div class="page"><div class="wrap"><div class="lock"><div class="ic">⏳</div><h2 style="color:var(--p)">${esc(M.title)}</h2><p class="lead" style="margin:10px auto">${esc(M.pending)}</p><p class="muted">Signed in as ${esc(S.session.user.email)}</p><button class="btn ghost" style="color:var(--p)" data-signout>Sign out</button></div></div></div>`;
  return `<div class="page"><div class="wrap"><div class="lock"><span class="eyebrow">Members only</span><h2 style="color:var(--p)">${esc(M.title)}</h2></div><div class="posts" id="posts"><p class="center muted">Loading…</p></div></div></div>${footer()}`;
}
async function loadPosts() {
  const box = $('#posts'); const { data, error } = await sb.from('members_posts').select('*').eq('published', true).order('pinned', { ascending: false }).order('created_at', { ascending: false });
  if (error) { box.innerHTML = `<div class="msg err">${esc(error.message)}</div>`; return; }
  if (!data.length) { box.innerHTML = `<div class="empty">${esc(S.content.members.empty)}</div>`; return; }
  const paths = data.filter(p => p.image_path).map(p => p.image_path); let urls = {};
  if (paths.length) { const { data: s } = await sb.storage.from('members-media').createSignedUrls(paths, 3600); (s || []).forEach(x => urls[x.path] = x.signedUrl); }
  box.innerHTML = data.map(p => `<article class="post reveal in">${p.image_path && urls[p.image_path] ? `<img src="${esc(urls[p.image_path])}" alt="">` : ''}<div class="in">
   <div class="when">${esc(fmtDate(p.created_at))}${p.pinned ? '<span class="pin">PINNED</span>' : ''}</div><h3>${esc(p.title)}</h3>${p.video_url ? embedHtml(p.video_url).replace('autoplay=1', 'autoplay=0').replace(' autoplay', '') : ''}
   <p class="pre">${esc(p.body)}</p>${safeUrl(p.link_url) ? `<a class="btn" href="${esc(safeUrl(p.link_url))}" target="_blank" rel="noopener">${esc(p.link_label || 'Open')}</a>` : ''}</div></article>`).join('');
}

/* ---------- admin ---------- */
const T = (key, label, hint) => ({ key, type: 'text', label, hint }), TA = (key, label, hint) => ({ key, type: 'textarea', label, hint }),
  IMG = (key, label) => ({ key, type: 'image', label }), TOG = (key, label) => ({ key, type: 'toggle', label }), COL = (key, label) => ({ key, type: 'color', label }),
  LNK = (key, label) => ({ key, type: 'text', label, hint: 'A section name (players, about, prize, schedule, watch, faq, contact), members, or a full https:// link' }),
  LIST = (key, label, fields, title) => ({ key, type: 'list', label, fields, title });
const SHOW = TOG('on', 'Show this section'), NAV = T('nav', 'Menu label', 'Leave empty to hide it from the top menu'), EB = T('eyebrow', 'Small heading'), TI = T('title', 'Title');
const SCHEMA = {
  theme: { label: 'Brand & colours', fields: [COL('primary', 'Main colour (burgundy)'), COL('cream', 'Background colour (ivory)'), COL('accent', 'Accent colour (gold)'), IMG('logo', 'Logo (light version, for dark backgrounds)')] },
  seo: { label: 'Search & sharing', fields: [T('title', 'Browser tab title'), TA('description', 'Search description')] },
  announcement: { label: 'Announcement bar', fields: [TOG('on', 'Show the announcement bar'), T('text', 'Message'), T('link_label', 'Link text'), LNK('link', 'Link goes to')] },
  layout: { label: 'Section order', special: 'layout' },
  hero: { label: 'Top banner', fields: [SHOW, EB, TA('title', 'Big title'), TA('subtitle', 'Subtitle'), IMG('image', 'Background photo'), T('button', 'Button 1 text'), LNK('button_link', 'Button 1 goes to'), T('button2', 'Button 2 text'), LNK('button2_link', 'Button 2 goes to')] },
  about: { label: 'About', fields: [SHOW, NAV, EB, TI, TA('body', 'Text'), IMG('image', 'Photo')] },
  format: { label: 'Format', fields: [SHOW, NAV, EB, TI, LIST('items', 'Cards', [T('icon', 'Emoji'), T('title', 'Title'), TA('text', 'Text')], 'title')] },
  prize: { label: 'Prize section', fields: [SHOW, NAV, EB, TI, TA('text', 'Text'), TOG('show_items', 'Show the prize breakdown')], note: 'Amounts are edited under Prize pool.' },
  players: { label: 'Players', fields: [SHOW, NAV, EB, TI, TA('intro', 'Intro'), T('empty', 'Text when no players yet'),
    LIST('items', 'Players', [T('name', 'Name'), T('tagline', 'Tagline'), IMG('photo', 'Photo'), T('country', 'Country'), T('instagram', 'Instagram handle'), TA('bio', 'Bio')], 'name')] },
  schedule: { label: 'Schedule', fields: [SHOW, NAV, EB, TI, T('empty', 'Text when empty'), LIST('items', 'Events', [T('date', 'Date (e.g. 12 Feb)'), T('title', 'Event'), T('location', 'Location'), TA('details', 'Details')], 'title')] },
  watch: { label: 'Videos', fields: [SHOW, NAV, EB, TI, T('empty', 'Text when empty'), LIST('items', 'Videos', [T('title', 'Title'), T('url', 'YouTube, Vimeo or .mp4 link'), IMG('thumbnail', 'Thumbnail (optional, YouTube is automatic)'), TA('description', 'Description')], 'title')] },
  gallery: { label: 'Gallery', fields: [SHOW, NAV, EB, TI, LIST('items', 'Photos', [IMG('image', 'Photo'), T('caption', 'Caption')], 'caption')] },
  sponsors: { label: 'Partners', fields: [SHOW, NAV, EB, TI, LIST('items', 'Partners', [T('name', 'Name'), IMG('logo', 'Logo'), T('url', 'Website')], 'name')] },
  faq: { label: 'FAQ', fields: [SHOW, NAV, EB, TI, LIST('items', 'Questions', [T('q', 'Question'), TA('a', 'Answer')], 'q')] },
  members_teaser: { label: 'Members promo', fields: [SHOW, NAV, EB, TI, TA('text', 'Text'), T('button', 'Button text')] },
  contact: { label: 'Contact', fields: [SHOW, NAV, EB, TI, TA('text', 'Text'), T('email', 'Public email'), T('instagram', 'Instagram handle or link'), T('tiktok', 'TikTok handle or link'), T('youtube', 'YouTube handle or link')] },
  footer: { label: 'Footer', fields: [T('text', 'Footer text'), LIST('links', 'Footer links', [T('label', 'Text'), T('url', 'Link')], 'label')] },
  members: { label: 'Members page text', fields: [TI, TA('intro', 'Text for signed-out visitors'), TA('pending', 'Text while waiting for approval'), T('empty', 'Text when there are no posts')] },
  nav_join: { label: 'Join button (top menu)', fields: [T('label', 'Button text')] },
  account: { label: 'Sign-in page text', fields: [TI, TA('intro', 'Intro')] },
  landing: { label: 'Landing page extras', fields: [EB, T('countdown_label', 'Countdown label'), T('form_title', 'Form title'), TA('success', 'Message after signing up'), TA('duplicate', 'Message if already registered'), T('members_cta', 'Members button text (leave empty to hide)'), T('members_cta_text', 'Text above the members button'), T('members_link', 'Members link text'), T('team_link', 'Team link text')], note: 'Headline, pitch and form wording are under Registration.' }
};
const SEC_NAMES = { hero: 'Top banner', about: 'About', format: 'Format', prize: 'Prize pool', players: 'Players', schedule: 'Schedule', watch: 'Videos', gallery: 'Gallery', sponsors: 'Partners', faq: 'FAQ', members_teaser: 'Members promo', contact: 'Contact' };
const TABS = [['content', 'Website content'], ['registration', 'Registration & reveal'], ['signups', 'Sign-ups'], ['members', 'Members'], ['posts', 'Members content'], ['prize', 'Prize pool'], ['activity', 'Activity log']];

function adminPage() {
  if (!S.draft) S.draft = clone(S.content);
  return `<div class="adm"><aside><div class="grp">Admin</div>${TABS.map(([k, l]) => `<button data-tab="${k}" class="${S.adminTab === k ? 'on' : ''}">${l}</button>`).join('')}
   <div class="grp">Help</div><button onclick="location.hash='check'">Self-test</button></aside><main id="adm-main"></main></div>`;
}
function bindAdmin() { $$('[data-tab]').forEach(b => b.onclick = () => { if (S.dirty && !window.confirm('You have unsaved changes. Leave without saving?')) return; S.dirty = false; S.draft = clone(S.content); S.adminTab = b.dataset.tab; render(); }); renderTab(); }
function renderTab() { const m = $('#adm-main'); ({ content: tabContent, registration: tabReg, signups: tabSignups, members: tabMembers, posts: tabPosts, prize: tabPrize, activity: tabActivity })[S.adminTab](m); }

/* content editor */
function getP(o, path) { return path.reduce((a, k) => a?.[k], o); }
function setP(o, path, v) { const last = path[path.length - 1]; const p = getP(o, path.slice(0, -1)); p[last] = v; }
function fieldHtml(f, path, val) {
  const id = 'f' + path.join('_'); const dp = esc(JSON.stringify(path)); const hint = f.hint ? `<div class="hint">${esc(f.hint)}</div>` : '';
  if (f.type === 'toggle') return `<label class="tog"><input type="checkbox" data-p="${dp}" ${val ? 'checked' : ''}> ${esc(f.label)}</label>`;
  if (f.type === 'textarea') return `<div class="fld"><label for="${id}">${esc(f.label)}</label><textarea id="${id}" rows="3" data-p="${dp}">${esc(val)}</textarea>${hint}</div>`;
  if (f.type === 'color') return `<div class="fld"><label>${esc(f.label)}</label><div class="imgf"><input type="color" data-p="${dp}" value="${esc(val)}" style="width:60px;height:40px;padding:2px"><input type="text" data-p="${dp}" value="${esc(val)}"></div></div>`;
  if (f.type === 'image') return `<div class="fld"><label>${esc(f.label)}</label><div class="imgf"><img src="${esc(safeUrl(val) || 'data:,')}" alt="" ${val ? '' : 'style="visibility:hidden"'}><input type="text" data-p="${dp}" value="${esc(val)}" placeholder="Paste an image link or upload"><label class="btn sm" style="cursor:pointer">Upload<input type="file" accept="image/*" hidden data-up="${dp}"></label>${val ? `<button class="ibtn del" data-clear="${dp}">Remove</button>` : ''}</div></div>`;
  if (f.type === 'list') {
    const arr = val || [];
    return `<div class="fld"><label>${esc(f.label)} (${arr.length})</label>${arr.map((it, i) => `<div class="item"><div class="ih"><b>${esc(it[f.title] || `Item ${i + 1}`)}</b>
     <button class="ibtn" data-mv="${dp}" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑</button><button class="ibtn" data-mv="${dp}" data-i="${i}" data-d="1" ${i < arr.length - 1 ? '' : 'disabled'}>↓</button><button class="ibtn del" data-rm="${dp}" data-i="${i}">Delete</button></div>
     ${f.fields.map(sf => fieldHtml(sf, [...path, i, sf.key], it[sf.key] ?? '')).join('')}</div>`).join('')}<button class="btn sm" data-add="${dp}">+ Add</button></div>`;
  }
  return `<div class="fld"><label for="${id}">${esc(f.label)}</label><input id="${id}" type="text" data-p="${dp}" value="${esc(val)}">${hint}</div>`;
}
function tabContent(m) {
  const keys = Object.keys(SCHEMA); const k = S.adminSec; const sc = SCHEMA[k];
  let body;
  if (sc.special === 'layout') body = `<p class="muted">Drag order with the arrows. Untick to hide a section.</p>${S.draft.order.map((s, i) => `<div class="sec-row"><input type="checkbox" data-p="${esc(JSON.stringify([s, 'on']))}" ${S.draft[s]?.on ? 'checked' : ''}><span>${esc(SEC_NAMES[s] || s)}</span>
    <button class="ibtn" data-ord="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑</button><button class="ibtn" data-ord="${i}" data-d="1" ${i < S.draft.order.length - 1 ? '' : 'disabled'}>↓</button></div>`).join('')}`;
  else body = (sc.note ? `<div class="msg info">${esc(sc.note)}</div>` : '') + sc.fields.map(f => fieldHtml(f, [k, f.key], S.draft[k]?.[f.key] ?? '')).join('');
  m.innerHTML = `<h2>Website content</h2><p class="muted">Pick a part of the site, edit it, then press Save. Changes go live straight away.</p>
  <div class="sbar"><select id="sec-pick" style="padding:9px;border-radius:10px;border:1.5px solid #d9c9c2;font-weight:600">${keys.map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${esc(SCHEMA[x].label)}</option>`).join('')}</select>
   <button class="btn sm" id="c-save">Save changes</button><button class="btn sm ghost" style="color:var(--p)" id="c-view">View site</button>${S.dirty ? '<span class="dirty">● Unsaved changes</span>' : ''}</div>
  <div class="panel"><h3>${esc(sc.label)}</h3>${body}</div>
  <div class="panel"><h3>Danger zone</h3><button class="btn sm danger" id="c-reset">Reset this part to the original text</button></div>`;
  const dirty = () => { if (!S.dirty) { S.dirty = true; const sb2 = $('.sbar'); if (sb2 && !$('.dirty', sb2)) sb2.insertAdjacentHTML('beforeend', '<span class="dirty">● Unsaved changes</span>'); } };
  $('#sec-pick').onchange = e => { S.adminSec = e.target.value; tabContent(m); };
  $$('[data-p]', m).forEach(el => { const ev = el.type === 'checkbox' || el.type === 'color' ? 'change' : 'input';
    el.addEventListener(ev, () => { const p = JSON.parse(el.dataset.p); setP(S.draft, p, el.type === 'checkbox' ? el.checked : el.value); dirty();
      if (el.type === 'color') { const t = el.parentNode.querySelector('input[type=text]'); if (t) t.value = el.value; } }); });
  $$('[data-add]', m).forEach(b => b.onclick = () => { const p = JSON.parse(b.dataset.add); const arr = getP(S.draft, p) || []; arr.push({}); setP(S.draft, p, arr); S.dirty = true; tabContent(m); });
  $$('[data-rm]', m).forEach(b => b.onclick = () => { if (!window.confirm('Delete this item?')) return; const p = JSON.parse(b.dataset.rm); getP(S.draft, p).splice(+b.dataset.i, 1); S.dirty = true; tabContent(m); });
  $$('[data-mv]', m).forEach(b => b.onclick = () => { const a = getP(S.draft, JSON.parse(b.dataset.mv)); const i = +b.dataset.i, j = i + +b.dataset.d; [a[i], a[j]] = [a[j], a[i]]; S.dirty = true; tabContent(m); });
  $$('[data-ord]', m).forEach(b => b.onclick = () => { const a = S.draft.order; const i = +b.dataset.ord, j = i + +b.dataset.d; [a[i], a[j]] = [a[j], a[i]]; S.dirty = true; tabContent(m); });
  $$('[data-clear]', m).forEach(b => b.onclick = () => { setP(S.draft, JSON.parse(b.dataset.clear), ''); S.dirty = true; tabContent(m); });
  $$('[data-up]', m).forEach(inp => inp.onchange = async () => { const file = inp.files[0]; if (!file) return; const url = await uploadPublic(file); if (url) { setP(S.draft, JSON.parse(inp.dataset.up), url); S.dirty = true; tabContent(m); } });
  $('#c-save').onclick = saveContent; $('#c-view').onclick = () => window.open('/', '_blank');
  $('#c-reset').onclick = () => { if (k === 'layout') { S.draft.order = clone(DEFAULTS.order); } else if (!window.confirm(`Reset "${sc.label}" to the original text? You still need to press Save.`)) return; else S.draft[k] = clone(DEFAULTS[k]); S.dirty = true; tabContent(m); };
}
async function uploadPublic(file, bucket = 'site-media') {
  if (file.size > 8 * 1024 * 1024) { toast('Image is over 8 MB. Please use a smaller one.', true); return null; }
  toast('Uploading…'); const path = `${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')}`;
  const { error } = await sb.storage.from(bucket).upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type });
  if (error) { toast('Upload failed: ' + error.message, true); return null; }
  toast('Uploaded'); return bucket === 'site-media' ? sb.storage.from(bucket).getPublicUrl(path).data.publicUrl : path;
}
async function saveContent() {
  const b = $('#c-save'); b.disabled = true; b.textContent = 'Saving…';
  const { error } = await sb.from('site_content').upsert({ id: 'site', data: S.draft });
  b.disabled = false; b.textContent = 'Save changes';
  if (error) return toast('Could not save: ' + error.message, true);
  S.content = merge(clone(DEFAULTS), clone(S.draft)); S.dirty = false; applyTheme(); toast('Saved. The site is updated.'); renderTab();
}
window.addEventListener('beforeunload', e => { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

/* registration */
function tabReg(m) {
  const R = clone(S.reg); const c = R.content; let sel = sgDateStr(R.closes_at); const p0 = sgParts(R.closes_at); let time = `${pad(p0.hh)}:${pad(p0.mm)}`; let cy = p0.y, cmo = p0.m;
  const fieldsKeys = Object.keys(c.fields);
  m.innerHTML = `<h2>Registration & reveal</h2><p class="muted">While registrations are open, visitors see the landing page. When they close (or the date passes), the main site appears.</p>
  <div class="panel"><h3>Status</h3><label class="tog"><input type="checkbox" id="r-open" ${R.is_open ? 'checked' : ''}> Registrations open (show the landing page)</label>
   <div class="msg ${regOpen() ? 'ok' : 'info'}">${regOpen() ? 'Right now the public sees the landing page.' : 'Right now the public sees the main site.'}</div></div>
  <div class="panel"><h3>Reveal date (Singapore time)</h3><div style="display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start"><div class="cal" id="cal"></div>
   <div><div class="fld"><label>Time (SGT)</label><input type="time" id="r-time" value="${time}" style="width:160px"></div><div class="chips">${[7, 14, 30, 60].map(d => `<button class="ibtn" data-plus="${d}">+${d} days</button>`).join('')}</div>
   <div id="r-sum" class="msg info" style="max-width:340px"></div></div></div></div>
  <div class="panel"><h3>Landing page wording</h3>${[['headline', 'Headline', 1], ['pitch', 'Pitch', 1], ['note', 'Small note', 1], ['consent', 'Consent tick-box text', 1], ['button', 'Button text']].map(([k, l, ta]) => `<div class="fld"><label>${l}</label>${ta ? `<textarea rows="2" data-rc="${k}">${esc(c[k])}</textarea>` : `<input data-rc="${k}" value="${esc(c[k])}">`}</div>`).join('')}
   <div class="fld"><label>Minimum age</label><input type="number" id="r-age" min="18" max="99" value="${R.min_age}" style="width:100px"></div></div>
  <div class="panel"><h3>Form fields</h3><div class="tscroll"><table class="t"><tr><th>Field</th><th>Label shown</th><th>Show</th><th>Required</th></tr>${fieldsKeys.map(k => { const lock = ['name', 'email', 'dob'].includes(k);
   return `<tr><td>${k}</td><td><input data-fl="${k}" value="${esc(c.fields[k].label)}" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:6px"></td><td><input type="checkbox" data-fo="${k}" ${c.fields[k].on !== false ? 'checked' : ''} ${lock ? 'disabled' : ''}></td><td><input type="checkbox" data-fr="${k}" ${c.fields[k].required ? 'checked' : ''} ${lock ? 'disabled' : ''}></td></tr>`; }).join('')}</table></div>
   <p class="hint">Name, email and date of birth are always required (the age check needs them).</p></div>
  <div class="sbar" style="position:static;border:0"><button class="btn" id="r-save">Save registration settings</button><button class="btn ghost" style="color:var(--p)" data-view="landing">Preview landing page</button></div>`;
  const today = sgDateStr(new Date().toISOString());
  const iso = () => new Date(`${sel}T${time}:00+08:00`).toISOString();
  const summary = () => { const ms = new Date(iso()) - Date.now(); const d = Math.round(ms / 864e5); $('#r-sum').innerHTML = `Closes <b>${esc(fmtSG(iso()))}</b>, ${ms < 0 ? 'which is in the past' : d === 0 ? 'today' : `in ${d} day${d === 1 ? '' : 's'}`}.`; };
  const cal = () => {
    const first = new Date(Date.UTC(cy, cmo, 1)), days = new Date(Date.UTC(cy, cmo + 1, 0)).getUTCDate(), lead = (first.getUTCDay() + 6) % 7;
    let h = `<div class="ch"><button data-cm="-1">‹</button><span>${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</span><button data-cm="1">›</button></div><div class="g">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span>${d}</span>`).join('')}${'<i></i>'.repeat(lead)}`;
    for (let d = 1; d <= days; d++) { const ds = `${cy}-${pad(cmo + 1)}-${pad(d)}`; h += `<button data-day="${ds}" class="${ds === sel ? 'sel' : ''} ${ds === today ? 'today' : ''}" ${ds < today ? 'disabled' : ''}>${d}</button>`; }
    $('#cal').innerHTML = h + '</div>';
    $$('[data-cm]').forEach(b => b.onclick = () => { cmo += +b.dataset.cm; if (cmo < 0) { cmo = 11; cy--; } if (cmo > 11) { cmo = 0; cy++; } cal(); });
    $$('[data-day]').forEach(b => b.onclick = () => { sel = b.dataset.day; cal(); summary(); });
  };
  cal(); summary();
  $('#r-time').onchange = e => { time = e.target.value || '12:00'; summary(); };
  $$('[data-plus]').forEach(b => b.onclick = () => { sel = sgDateStr(new Date(Date.now() + +b.dataset.plus * 864e5).toISOString()); const p = sel.split('-'); cy = +p[0]; cmo = +p[1] - 1; cal(); summary(); });
  $$('[data-view]', m).forEach(b => b.onclick = () => { S.view = 'landing'; localStorage.setItem('bp_view', 'landing'); go('home'); });
  $('#r-save').onclick = async () => {
    const open = $('#r-open').checked; const closes = iso();
    if (open && new Date(closes) <= new Date()) return toast('Pick a reveal date in the future, or untick "Registrations open".', true);
    const nc = clone(c); $$('[data-rc]').forEach(el => nc[el.dataset.rc] = el.value);
    fieldsKeys.forEach(k => { nc.fields[k].label = $(`[data-fl=${k}]`).value; if (!['name', 'email', 'dob'].includes(k)) { nc.fields[k].on = $(`[data-fo=${k}]`).checked; nc.fields[k].required = $(`[data-fr=${k}]`).checked; } });
    const age = Math.max(18, Math.min(99, parseInt($('#r-age').value, 10) || 21));
    const { error } = await sb.from('registration_settings').update({ is_open: open, closes_at: closes, min_age: age, content: nc }).eq('id', 1);
    if (error) return toast('Could not save: ' + error.message, true);
    await loadPublic(); toast('Saved. ' + (regOpen() ? 'Landing page is showing.' : 'Main site is live.')); render();
  };
}

/* sign-ups */
async function tabSignups(m) {
  m.innerHTML = `<h2>Sign-ups</h2><p class="muted">Everyone who registered on the landing page. Only you can see this.</p><div class="sbar"><input id="q" placeholder="Search name, email, handle…" style="padding:9px 12px;border-radius:10px;border:1.5px solid #d9c9c2;min-width:240px">
  <select id="qs" style="padding:9px;border-radius:10px;border:1.5px solid #d9c9c2"><option value="">All statuses</option><option>new</option><option>contacted</option><option>shortlisted</option><option>rejected</option></select><button class="btn sm" id="csv">Download CSV</button><span id="cnt" class="muted"></span></div><div class="panel tscroll" id="list">Loading…</div>`;
  const { data, error } = await sb.from('interest').select('*').order('created_at', { ascending: false });
  if (error) { $('#list').innerHTML = `<div class="msg err">${esc(error.message)}</div>`; return; }
  const age = d => { const b = new Date(d), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };
  const draw = () => { const q = $('#q').value.toLowerCase(), st = $('#qs').value;
    const rows = data.filter(r => (!st || r.status === st) && (!q || [r.full_name, r.email, r.instagram, r.tiktok, r.residence, r.nationality].join(' ').toLowerCase().includes(q)));
    $('#cnt').textContent = `${rows.length} of ${data.length}`;
    $('#list').innerHTML = rows.length ? `<table class="t"><tr><th>Name</th><th>Contact</th><th>Age / From</th><th>Socials</th><th>Status & notes</th><th></th></tr>${rows.map(r => `<tr>
     <td><b>${esc(r.full_name)}</b><div class="muted">${esc(fmtDate(r.created_at))}</div></td><td><a href="mailto:${esc(r.email)}">${esc(r.email)}</a><div>${esc(r.mobile || '')}</div></td>
     <td>${age(r.date_of_birth)}<div class="muted">${esc([r.nationality, r.residence].filter(Boolean).join(' / '))}</div></td>
     <td>${r.instagram ? `<a href="https://instagram.com/${esc(r.instagram)}" target="_blank" rel="noopener">IG @${esc(r.instagram)}</a><br>` : ''}${r.tiktok ? `<a href="https://tiktok.com/@${esc(r.tiktok)}" target="_blank" rel="noopener">TT @${esc(r.tiktok)}</a>` : ''}</td>
     <td><select data-st="${r.id}">${['new', 'contacted', 'shortlisted', 'rejected'].map(s => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}</select><textarea data-nt="${r.id}" rows="1" placeholder="Notes" style="width:100%;margin-top:4px;font-size:12px">${esc(r.notes || '')}</textarea></td>
     <td><button class="ibtn del" data-del="${r.id}">Delete</button></td></tr>`).join('')}</table>` : '<p class="muted">No sign-ups yet.</p>';
    $$('[data-st]').forEach(s => s.onchange = async () => { const { error } = await sb.from('interest').update({ status: s.value }).eq('id', s.dataset.st); if (!error) data.find(r => r.id == s.dataset.st).status = s.value; toast(error ? error.message : 'Status updated', !!error); });
    $$('[data-nt]').forEach(t => t.onchange = async () => { const { error } = await sb.from('interest').update({ notes: t.value }).eq('id', t.dataset.nt); if (!error) data.find(r => r.id == t.dataset.nt).notes = t.value; toast(error ? error.message : 'Note saved', !!error); });
    $$('[data-del]').forEach(b => b.onclick = async () => { if (!window.confirm('Delete this sign-up permanently?')) return; const { error } = await sb.from('interest').delete().eq('id', b.dataset.del);
      if (error) return toast(error.message, true); data.splice(data.findIndex(r => r.id == b.dataset.del), 1); draw(); toast('Deleted'); });
  };
  $('#q').oninput = draw; $('#qs').onchange = draw; draw();
  $('#csv').onclick = () => { const cols = ['created_at', 'full_name', 'email', 'mobile', 'date_of_birth', 'nationality', 'residence', 'instagram', 'tiktok', 'status', 'notes'];
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`; const csv = [cols.join(','), ...data.map(r => cols.map(c => q(r[c])).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `bp-signups-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); };
}

/* members */
async function tabMembers(m) {
  const auto = !!S.content.members.auto_approve;
  m.innerHTML = `<h2>Members</h2><p class="muted">People who created an account. Approve them to unlock the Members’ Club.</p>
  <div class="panel"><label class="tog"><input type="checkbox" id="auto" ${auto ? 'checked' : ''}> Approve new members automatically (once they confirm their email)</label><p class="hint">Off: you approve each person here. On: anyone who signs up and confirms their email gets in.</p></div>
  <div class="sbar"><input id="mq" placeholder="Search email or name…" style="padding:9px 12px;border-radius:10px;border:1.5px solid #d9c9c2;min-width:240px"><span id="mc" class="muted"></span></div><div class="panel tscroll" id="ml">Loading…</div>`;
  $('#auto').onchange = async e => { const d = clone(S.content); d.members.auto_approve = e.target.checked; const { error } = await sb.from('site_content').upsert({ id: 'site', data: d });
    if (error) { e.target.checked = !e.target.checked; return toast(error.message, true); } S.content = d; S.draft = clone(d); toast('Saved'); };
  const { data, error } = await sb.from('profiles').select('*').order('created_at', { ascending: false });
  if (error) { $('#ml').innerHTML = `<div class="msg err">${esc(error.message)}</div>`; return; }
  const label = { user: 'Waiting', subscriber: 'Member', admin: 'Owner' };
  const draw = () => { const q = $('#mq').value.toLowerCase(); const rows = data.filter(p => !q || (p.email + ' ' + (p.display_name || '')).toLowerCase().includes(q));
    $('#mc').textContent = `${data.filter(p => p.role === 'subscriber').length} members · ${data.filter(p => p.role === 'user').length} waiting`;
    $('#ml').innerHTML = rows.length ? `<table class="t"><tr><th>Person</th><th>Joined</th><th>Status</th><th></th></tr>${rows.map(p => `<tr><td><b>${esc(p.display_name || '')}</b><div>${esc(p.email)}</div></td><td>${esc(fmtDate(p.created_at))}</td>
     <td><span class="pill ${p.role}">${label[p.role]}</span></td><td>${p.role === 'admin' ? '' : p.role === 'user' ? `<button class="btn sm" data-role="subscriber" data-id="${p.id}">Approve</button>` : `<button class="ibtn del" data-role="user" data-id="${p.id}">Remove access</button>`}</td></tr>`).join('')}</table>` : '<p class="muted">No accounts yet.</p>';
    $$('[data-role]').forEach(b => b.onclick = async () => { const { error } = await sb.rpc('admin_set_role', { target: b.dataset.id, new_role: b.dataset.role });
      if (error) return toast(error.message, true); data.find(p => p.id === b.dataset.id).role = b.dataset.role; draw(); toast(b.dataset.role === 'subscriber' ? 'Approved' : 'Access removed'); });
  };
  $('#mq').oninput = draw; draw();
}

/* members posts */
async function tabPosts(m, editId) {
  m.innerHTML = `<h2>Members content</h2><p class="muted">Exclusive posts only approved members can see. Photos here are private.</p><div id="pe"></div><div class="sbar"><button class="btn sm" id="np">+ New post</button></div><div id="pl">Loading…</div>`;
  const { data, error } = await sb.from('members_posts').select('*').order('pinned', { ascending: false }).order('created_at', { ascending: false });
  if (error) { $('#pl').innerHTML = `<div class="msg err">${esc(error.message)}</div>`; return; }
  const editor = async p => {
    p = p || { title: '', body: '', image_path: '', video_url: '', link_url: '', link_label: '', pinned: false, published: true };
    let prev = ''; if (p.image_path) { const { data: s } = await sb.storage.from('members-media').createSignedUrl(p.image_path, 600); prev = s?.signedUrl || ''; }
    $('#pe').innerHTML = `<div class="panel"><h3>${p.id ? 'Edit post' : 'New post'}</h3><div class="fld"><label>Title</label><input id="pt" value="${esc(p.title)}"></div><div class="fld"><label>Text</label><textarea id="pb" rows="5">${esc(p.body)}</textarea></div>
     <div class="fld"><label>Photo (private)</label><div class="imgf"><img id="pimg" src="${esc(prev || 'data:,')}" ${prev ? '' : 'style="visibility:hidden"'} alt=""><span id="ppath" class="muted" style="flex:1">${esc(p.image_path || 'No photo')}</span><label class="btn sm" style="cursor:pointer">Upload<input type="file" accept="image/*" hidden id="pfile"></label><button class="ibtn del" id="pclr">Remove</button></div></div>
     <div class="fld"><label>Video link (YouTube, Vimeo or .mp4)</label><input id="pv" value="${esc(p.video_url || '')}"><div class="hint">For truly private videos, use an unlisted YouTube or private Vimeo link.</div></div>
     <div class="row2"><div class="fld"><label>Button link</label><input id="pu" value="${esc(p.link_url || '')}"></div><div class="fld"><label>Button text</label><input id="pll" value="${esc(p.link_label || '')}"></div></div>
     <label class="tog"><input type="checkbox" id="ppin" ${p.pinned ? 'checked' : ''}> Pin to top</label><label class="tog"><input type="checkbox" id="ppub" ${p.published ? 'checked' : ''}> Published (visible to members)</label>
     <button class="btn sm" id="psave">Save post</button> <button class="btn sm ghost" style="color:var(--p)" id="pcancel">Cancel</button></div>`;
    $('#pfile').onchange = async e => { const f = e.target.files[0]; if (!f) return; const path = await uploadPublic(f, 'members-media'); if (path) { p.image_path = path; $('#ppath').textContent = path; const { data: s } = await sb.storage.from('members-media').createSignedUrl(path, 600); $('#pimg').src = s?.signedUrl || ''; $('#pimg').style.visibility = 'visible'; } };
    $('#pclr').onclick = () => { p.image_path = null; $('#ppath').textContent = 'No photo'; $('#pimg').style.visibility = 'hidden'; };
    $('#pcancel').onclick = () => $('#pe').innerHTML = '';
    $('#psave').onclick = async () => { const row = { title: $('#pt').value, body: $('#pb').value, image_path: p.image_path || null, video_url: $('#pv').value || null, link_url: $('#pu').value || null, link_label: $('#pll').value || null, pinned: $('#ppin').checked, published: $('#ppub').checked };
      if (!row.title.trim()) return toast('Add a title first.', true);
      const { error } = p.id ? await sb.from('members_posts').update(row).eq('id', p.id) : await sb.from('members_posts').insert(row);
      if (error) return toast(error.message, true); toast('Post saved'); tabPosts(m); };
    $('#pe').scrollIntoView({ behavior: 'smooth' });
  };
  $('#np').onclick = () => editor();
  $('#pl').innerHTML = data.length ? data.map(p => `<div class="panel" style="display:flex;gap:12px;align-items:center"><div style="flex:1"><b>${esc(p.title)}</b> ${p.pinned ? '<span class="pill admin">Pinned</span>' : ''} ${p.published ? '' : '<span class="pill user">Draft</span>'}<div class="muted" style="font-size:13px">${esc(fmtDate(p.created_at))} · ${esc((p.body || '').slice(0, 90))}</div></div>
   <button class="ibtn" data-ed="${p.id}">Edit</button><button class="ibtn del" data-pd="${p.id}">Delete</button></div>`).join('') : '<div class="empty">No posts yet. Press "New post" to add one.</div>';
  $$('[data-ed]').forEach(b => b.onclick = () => editor(data.find(p => p.id == b.dataset.ed)));
  $$('[data-pd]').forEach(b => b.onclick = async () => { if (!window.confirm('Delete this post?')) return; const p = data.find(x => x.id == b.dataset.pd);
    const { error } = await sb.from('members_posts').delete().eq('id', p.id); if (error) return toast(error.message, true);
    if (p.image_path) await sb.storage.from('members-media').remove([p.image_path]); toast('Deleted'); tabPosts(m); });
}

/* prize pool */
async function tabPrize(m) {
  await loadPublic(); const p = clone(S.prize || { season: 'Season 01', current_amount: 0, target_amount: 10000, currency: 'SGD' }); let items = clone(S.prizeItems); const removed = [];
  const draw = () => { m.innerHTML = `<h2>Prize pool</h2><div class="panel"><h3>Totals</h3><div class="row2"><div class="fld"><label>Season</label><input id="ps" value="${esc(p.season)}"></div><div class="fld"><label>Currency</label><input id="pc" value="${esc(p.currency)}"></div></div>
    <div class="row2"><div class="fld"><label>Current amount</label><input type="number" min="0" id="pa" value="${p.current_amount}"></div><div class="fld"><label>Target amount</label><input type="number" min="1" id="pt2" value="${p.target_amount}"></div></div></div>
    <div class="panel"><h3>Breakdown</h3>${items.map((i, n) => `<div class="row2" style="grid-template-columns:2fr 1fr auto;align-items:end"><div class="fld"><label>Award</label><input data-il="${n}" value="${esc(i.label)}"></div><div class="fld"><label>Amount</label><input type="number" min="0" data-ia="${n}" value="${i.amount}"></div><button class="ibtn del" style="margin-bottom:14px" data-ir="${n}">Delete</button></div>`).join('')}<button class="btn sm" id="ia">+ Add award</button></div>
    <button class="btn" id="psv">Save prize pool</button>`;
    const sync = () => { p.season = $('#ps').value; p.currency = $('#pc').value; p.current_amount = +$('#pa').value || 0; p.target_amount = +$('#pt2').value || 1; items.forEach((i, n) => { i.label = $(`[data-il="${n}"]`).value; i.amount = +$(`[data-ia="${n}"]`).value || 0; }); };
    $('#ia').onclick = () => { sync(); items.push({ label: '', amount: 0 }); draw(); };
    $$('[data-ir]').forEach(b => b.onclick = () => { sync(); const [x] = items.splice(+b.dataset.ir, 1); if (x.id) removed.push(x.id); draw(); });
    $('#psv').onclick = async () => { sync(); const errs = [];
      const r1 = await sb.from('prize_pool').update({ season: p.season, currency: p.currency, current_amount: p.current_amount, target_amount: p.target_amount }).eq('id', 1); if (r1.error) errs.push(r1.error.message);
      if (removed.length) { const r = await sb.from('prize_items').delete().in('id', removed); if (r.error) errs.push(r.error.message); }
      for (const [n, i] of items.entries()) { const row = { label: i.label || 'Award', amount: i.amount, sort: n + 1 }; const r = i.id ? await sb.from('prize_items').update(row).eq('id', i.id) : await sb.from('prize_items').insert(row); if (r.error) errs.push(r.error.message); }
      if (errs.length) return toast(errs[0], true); toast('Prize pool saved'); tabPrize(m); };
  }; draw();
}

/* activity */
async function tabActivity(m) {
  m.innerHTML = `<h2>Activity log</h2><p class="muted">The last 100 changes made in the admin.</p><div class="panel tscroll" id="al">Loading…</div>`;
  const { data, error } = await sb.from('audit_log').select('*').order('created_at', { ascending: false }).limit(100);
  $('#al').innerHTML = error ? `<div class="msg err">${esc(error.message)}</div>` : data.length ? `<table class="t"><tr><th>When</th><th>What</th><th>Item</th></tr>${data.map(a => `<tr><td>${esc(new Date(a.created_at).toLocaleString('en-GB'))}</td><td>${esc(a.action.replace(/_/g, ' '))}</td><td>${esc(a.target || '')}</td></tr>`).join('')}</table>` : '<p class="muted">Nothing yet.</p>';
}

/* ---------- self-test ---------- */
function checkPage() { return `<div class="page"><div class="wrap" style="max-width:760px"><h2 style="color:var(--p)">Self-test</h2><p class="muted">Checks the live setup. It only reads, it changes nothing.</p><ul class="checks panel" id="checks"><li>Running…</li></ul></div></div>`; }
async function runChecks() {
  const out = []; const add = (ok, t, fix) => out.push(`<li>${ok === true ? '✅' : ok === 'warn' ? '⚠️' : '❌'} <b>${esc(t)}</b>${fix && ok !== true ? `<div class="hint">${esc(fix)}</div>` : ''}</li>`);
  const show = () => $('#checks') && ($('#checks').innerHTML = out.join(''));
  add(location.protocol === 'https:', 'Secure https address', 'Open the site with https://');
  add(/bikinipickleballofficial\.com$/.test(location.hostname) ? true : 'warn', 'On bikinipickleballofficial.com', 'You are on ' + location.hostname + '. Fine for testing.');
  add(CONFIGURED, 'Supabase details in config.js', 'Paste your Project URL and anon key into config.js.'); show(); if (!CONFIGURED) return;
  try { const r = await fetch(CFG.SUPABASE_URL + '/auth/v1/settings', { headers: { apikey: CFG.SUPABASE_ANON_KEY } }); const j = await r.json();
    add(r.ok, 'Supabase answers', 'Check the URL and key.'); add(j.mailer_autoconfirm === false, '"Confirm email" is on', 'Supabase > Authentication > Sign In / Providers > Email: turn on Confirm email.');
    add(j.external?.google ? true : 'warn', 'Google sign-in enabled', 'Optional. Supabase > Authentication > Providers > Google.'); } catch (e) { add(false, 'Supabase answers', e.message); }
  const a = await sb.from('registration_settings').select('id').limit(1); add(!a.error, 'Registration table (0002) installed', a.error?.message);
  const b = await sb.from('site_content').select('id').limit(1); add(!b.error, 'Site content table (0003) installed', b.error?.message);
  const anon = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: false, storageKey: 'bp-check' } });
  const c = await anon.from('interest').select('id').limit(1); add(!!c.error || (c.data || []).length === 0, 'Public cannot read sign-ups', 'Re-run 0002_registration_interest.sql.');
  const d = await anon.from('members_posts').select('id').limit(1); add(!!d.error || (d.data || []).length === 0, 'Public cannot read members content', 'Re-run 0003_site_content_and_members.sql.');
  const e = await anon.rpc('submit_interest', { p_name: 'Check', p_email: 'check@example.com', p_mobile: null, p_dob: new Date().toISOString().slice(0, 10), p_nationality: null, p_residence: null, p_instagram: null, p_tiktok: null, p_consent: true });
  add(!!e.error && /under_age|registrations_closed/.test(e.error.message), 'Server refuses under-age sign-ups', e.error?.message || 'An under-age test was accepted!');
  add(isAdmin() ? true : 'warn', S.session ? `Signed in as ${S.session.user.email}${isAdmin() ? ' (admin)' : ' (not admin)'}` : 'Not signed in', 'Sign in as the owner to use the admin.');
  show();
}

/* ---------- boot ---------- */
async function boot() {
  if (!sb) { S.loaded = true; render(); return; }
  // Never await Supabase calls directly inside this callback (it deadlocks the auth lock); defer instead.
  sb.auth.onAuthStateChange((ev, session) => { setTimeout(() => onAuth(ev, session), 0); });
  async function onAuth(ev, session) {
    const had = !!S.session; S.session = session;
    if (ev === 'PASSWORD_RECOVERY') { await loadProfile(); location.hash = 'reset'; return; }
    if (ev === 'SIGNED_IN' && !had) { await loadProfile(); if (S.loaded) { const dest = localStorage.getItem('bp_after'); localStorage.removeItem('bp_after');
      if (dest) go(dest); else if (isAdmin() && ['account', 'home', ''].includes(route())) go('admin'); else if (['account', 'home', 'join'].includes(route())) go('members'); else render(); } }
    if (ev === 'SIGNED_OUT') { S.profile = null; if (S.loaded) render(); }
  }
  const { data } = await sb.auth.getSession(); S.session = data.session;
  if (/[?&]code=/.test(location.search) || /error_description/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
  await Promise.all([loadPublic(), loadProfile()]); S.loaded = true;
  const dest = localStorage.getItem('bp_after'); if (S.session && dest) { localStorage.removeItem('bp_after'); location.hash = dest; }
  if (isAdmin() && regOpen() && !localStorage.getItem('bp_view')) S.view = 'main';
  render();
  setInterval(async () => { if (route() === 'admin') return; const was = regOpen(); await loadPublic(); if (was !== regOpen()) render(); }, 60000);
}
boot();
})();
