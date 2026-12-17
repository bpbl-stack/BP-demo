/* Bikini Pickleball site: landing page, main site, members area, admin. */
(() => {
'use strict';
const CFG = window.BP_CONFIG || {};
const OWNER = (CFG.OWNER_EMAIL || 'bikinipickleball@gmail.com').toLowerCase();
const CONFIGURED = /^https:\/\/.+/.test(CFG.SUPABASE_URL || '') && (CFG.SUPABASE_ANON_KEY || '').length > 20;
/* A stalled connection used to leave pages on "Loading…": reads give up after 8s and try once more. Uploads and saves are left alone. */
const sbFetch = async (u, o = {}) => { const m = String(o.method || 'GET').toUpperCase();
  if ((m !== 'GET' && m !== 'HEAD') || o.signal || !(window.AbortSignal && AbortSignal.timeout)) return fetch(u, o);
  try { return await fetch(u, { ...o, signal: AbortSignal.timeout(8000) }); } catch (e) { return fetch(u, { ...o, signal: AbortSignal.timeout(12000) }); } };
const sb = CONFIGURED ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY,
  { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }, global: { fetch: sbFetch } }) : null;
const TZ_OFF = 8 * 3600e3; // Singapore time

/* ---------- default content (everything here is editable in Admin) ---------- */
const DEFAULTS = {
  seo: { title: 'Bikini Pickleball', description: 'Eight players. One court. Real prizes. The boldest pickleball show in Singapore.' },
  theme: { primary: '#5c011d', cream: '#faf3e6', accent: '#e8b04a', logo: '/assets/logo.png' },
  announcement: { on: false, text: 'Season 01 is coming. Join the Members’ Club for first access.', link_label: 'Join now', link: 'members' },
  order: ['hero', 'watch', 'format', 'prize', 'players', 'schedule', 'members_teaser', 'gallery', 'sponsors', 'faq', 'contact'],
  hero: { on: true, nav: '', eyebrow: 'Season 01 \u00b7 Singapore', title: 'Pickleball\nhas never\nlooked like this',
    subtitle: 'Eight players. One court. Real cash prizes, real rivalries and a beach-club attitude.',
    image: '', video: '', button: 'Watch now', button_link: 'watch', button2: 'Join the Members\u2019 Club', button2_link: 'join',
    ticker_on: true, ticker_speed: 'Normal', ticker: [{ text: 'Real matches' }, { text: 'Real prize money' }, { text: 'Fans vote' }, { text: 'Singapore' }, { text: 'Season 01' }] },
  about: { on: true, nav: 'About', eyebrow: 'The show', title: 'About us', badges: [{ icon: '\ud83d\udcb0', text: 'Every match is for real money' }, { icon: '\ud83c\udfd3', text: 'Fast, filmed, competitive' }, { icon: '\ud83c\udf34', text: 'Beach-club energy' }],
    body: 'A competitive pickleball series with a beach-club attitude. Real matches, real rivalries, and a prize pool that grows all season.\n\nPlayers choose their own comfortable swimwear and cover options.', image: '' },
  format: { on: true, nav: 'Format', eyebrow: 'How it works', title: 'The format', items: [
    { icon: '🏓', title: '8 players', text: 'A hand-picked line-up competes across the season.' },
    { icon: '🔥', title: 'Weekly matches', text: 'Doubles and singles, filmed and released every week.' },
    { icon: '🗳️', title: 'Fans vote', text: 'Fans help decide the Fan Favourite award.' },
    { icon: '🏆', title: 'Prizes', text: 'Cash for the champion plus individual awards.' } ] },
  prize: { on: true, nav: 'Prizes', eyebrow: 'Prize pool', title: 'What’s at stake', text: 'The pool grows as the season goes on.', boxes: [{ label: '1st place', amount: 'SGD 5,000', note: '' }, { label: '2nd place', amount: 'SGD 2,500', note: '' }, { label: '3rd place', amount: 'SGD 1,000', note: '' }, { label: 'MVP', amount: 'SGD 500', note: '' }, { label: 'Fan favourite', amount: 'SGD 500', note: '' }] },
  players: { on: true, nav: 'Players', eyebrow: 'The line-up', title: 'The players', intro: '', empty: 'Players will be revealed soon. Stay tuned.', items: [] },
  schedule: { on: true, nav: 'Content', eyebrow: 'Latest', title: 'Content', empty: 'New posts and episodes are coming soon.', ig_feed: '', ig_count: 6, items: [] },
  watch: { on: true, nav: 'Episodes', eyebrow: 'Watch the show', title: 'Episodes', intro: 'Matches, behind the scenes and interviews.', empty: 'Episodes drop soon. Join the Members\u2019 Club to be first to watch.', items: [] },
  gallery: { on: false, nav: 'Gallery', eyebrow: 'Behind the scenes', title: 'Gallery', items: [] },
  sponsors: { on: false, nav: 'Partners', eyebrow: 'Partners', title: 'Our partners', items: [] },
  faq: { on: true, nav: 'FAQ', eyebrow: 'Questions', title: 'FAQ', items: [
    { q: 'Who can take part?', a: 'Players aged 21 and over. Register your interest while registrations are open and we will be in touch.' },
    { q: 'Do I need to wear a bikini?', a: 'No. Players choose their own comfortable swimwear and cover options.' },
    { q: 'How do I get exclusive content?', a: 'Create a free account in the Members’ Club. Once approved you can see members-only posts and episodes.' } ] },
  members_teaser: { on: true, nav: '', eyebrow: 'Members’ Club', title: 'Get closer to the court',
    text: 'Behind-the-scenes clips, early announcements and members-only content.', button: 'Join free' },
  contact: { on: true, nav: 'Contact', eyebrow: 'Say hi', title: 'Get in touch', text: 'Partnerships, press or questions? Reach us here.',
    email: '', instagram: '', tiktok: '', youtube: '' },
  footer: { text: '© 2026 Bikini Pickleball. All rights reserved.', links: [] },
  members: { title: 'Members’ Club', intro: 'Sign in to see exclusive posts, episodes and early news.',
    pending: 'Thanks for joining! Your membership is waiting for approval. We’ll let you in shortly.',
    empty: 'No exclusive content yet. Check back soon.', auto_approve: false },
  account: { title: 'Sign in', intro: 'Members, sign in here.' },
  landing: { eyebrow: 'Registrations open', countdown_label: 'Registrations close in', form_title: 'Register your interest',
    success: 'You’re on the list! We’ll email you soon.', duplicate: 'You’re already registered with this email. We’ll be in touch.',
    members_link: 'Members sign in', team_link: 'Team sign in', members_cta: 'Join the Members’ Club', members_cta_text: 'Fans: create a free account for exclusive content.' },
  nav_join: { label: 'Join' },
  privacy: { title: 'Privacy policy', body: 'Bikini Pickleball (bikinipickleballofficial.com) collects only what it needs to run the show and the Members\u2019 Club.\n\nWhat we collect: your name, email address and, if you register to play, the details you enter in the registration form. If you sign in with Google we receive your name, email address and profile picture from Google. We do not receive your Google password.\n\nHow we use it: to run your account, let you into the Members\u2019 Club, count your votes, review player registrations and send you messages about the show. We do not sell your data.\n\nWhere it is stored: with our hosting and database providers (Vercel and Supabase).\n\nYour choices: email us to see, correct or delete your data, or to close your account.\n\nContact: bikinipickleball@gmail.com' },
  vote: { nav: 'Vote', eyebrow: 'Fans decide', title: 'Fan Vote', intro: 'Pick your favourites. One vote per member per poll, so make it count.', signin: 'Members vote. Join free or sign in to cast yours.', empty: 'No votes running right now. Check back soon.' }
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
// Registration is an admin on/off switch: on = the landing page is the home page, off = the main site.
function regOpen() { return !!S.reg.is_open; }
const REG_FOREVER = '2100-01-01T00:00:00Z'; // closes_at is no longer used; kept far ahead so older database checks never close the form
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
  const ig = u.match(/instagram\.com\/(?:p|reel|reels|tv)\/([\w-]+)/); if (ig) return `<div class="embed tall"><iframe src="https://www.instagram.com/p/${ig[1]}/embed" allowfullscreen scrolling="no"></iframe></div>`;
  const tt = u.match(/tiktok\.com\/.*video\/(\d+)/); if (tt) return `<div class="embed tall"><iframe src="https://www.tiktok.com/embed/v2/${tt[1]}" allowfullscreen></iframe></div>`;
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(u)) return `<div class="embed"><video src="${esc(u)}" controls autoplay playsinline></video></div>`;
  return `<p><a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Open video ↗</a></p>`;
}
/* A handle (@name), a bare link (instagram.com/name) or a full link all become a working https link. */
function socialUrl(u, base, host) { u = String(u || '').trim(); if (!u) return ''; if (/^https?:/i.test(u)) return safeUrl(u);
  if (host.test(u)) return safeUrl(u.replace(/^\/+/, '')); return base + encodeURIComponent(u.replace(/^@/, '').replace(/\/+$/, '')); }
function igHandle(u) { u = String(u || '').trim(); const m = u.match(/instagram\.com\/([A-Za-z0-9._]+)/i); return (m ? m[1] : u.replace(/^@/, '')).replace(/\/+$/, ''); }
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
  if (S.editing) return;
  if (c.data?.data) S.content = merge(clone(DEFAULTS), c.data.data);
  const sc = S.content.schedule; if (sc.nav === 'Events') sc.nav = 'Content'; if (sc.title === 'Events') sc.title = 'Content'; if (/^What.s next$/.test(sc.eyebrow)) sc.eyebrow = 'Latest'; if (sc.empty === 'Dates announced soon.') sc.empty = DEFAULTS.schedule.empty;
  S.content.order = [...S.content.order.filter(k => DEFAULTS.order.includes(k)), ...DEFAULTS.order.filter(k => !S.content.order.includes(k))];
  if (r.data) S.reg = { ...r.data, content: merge(clone(REG_DEFAULT.content), r.data.content || {}) };
  if (p.data) S.prize = p.data; if (pi.data) S.prizeItems = pi.data;
  if (!c.data?.data?.prize?.boxes && S.prizeItems.length) { const cur = S.prize?.currency || 'SGD'; const bx = S.prizeItems.slice(0, 5).map(i => ({ label: i.label || 'Prize', amount: money(i.amount, cur), note: '' })); const ord = ['1st', '2nd', '3rd', '4th', '5th']; while (bx.length < 5) bx.push({ label: ord[bx.length] + ' place', amount: 'TBA', note: '' }); S.content.prize.boxes = bx; }
  const wt = S.content.watch; if (wt.nav === 'Videos') wt.nav = 'Episodes'; if (wt.title === 'Videos') wt.title = 'Episodes'; if (wt.eyebrow === 'Episodes') wt.eyebrow = 'Watch the show';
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
window.addEventListener('hashchange', () => {
  // Leaving Admin (for example with the black bar's Main site button) used to drop unsaved edits without a word.
  if (S.prevRoute === 'admin' && route() !== 'admin' && S.dirty && !S.editing) {
    if (!window.confirm('You have unsaved changes in Admin. Leave without saving?')) { history.replaceState(null, '', '#admin'); return; }
    S.dirty = false; S.draft = clone(S.content); }
  closeModal(); render(); window.scrollTo(0, 0); });

function render() { renderInner(); try { afterRender(); } catch (e) { /* analytics never breaks the page */ } }
/* privacy-friendly analytics: random id in localStorage, no cookies, owner not counted */
function vid() { let v = localStorage.getItem('bp_vid'); if (!v) { v = (Date.now().toString(36) + Math.random().toString(36).slice(2, 12)).toLowerCase(); localStorage.setItem('bp_vid', v); } return v; }
function entryRef() { let r = sessionStorage.getItem('bp_ref'); if (r === null) { let h = ''; try { h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {} if (h === location.hostname.replace(/^www\./, '')) h = ''; r = h; sessionStorage.setItem('bp_ref', r); } return r; }
function track(event, label) {
  if (!CONFIGURED || isAdmin() || /^(localhost|127\.)/.test(location.hostname)) return;
  const w = window.innerWidth, device = w < 700 ? 'phone' : w < 1100 && matchMedia('(pointer:coarse)').matches ? 'tablet' : 'desktop';
  sb.rpc('track_event', { p_visitor: vid(), p_event: event, p_path: (route() === 'home' && showLanding() ? 'landing' : route()).slice(0, 60), p_label: label ? String(label).slice(0, 120) : null, p_ref: entryRef() || null, p_device: device }).then(() => {}, () => {});
}
function afterRender() {
  if (!S.loaded) return; const r = route(); const key = r + '|' + (r === 'home' && regOpen() && S.view !== 'main' ? 'landing' : '');
  if (S.lastView !== key) { S.lastView = key; track('view'); S.seenSec = new Set(); }
  if (S.secObs) S.secObs.disconnect();
  if (r === 'home' && 'IntersectionObserver' in window) { S.secObs = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const k = e.target.id.replace(/^s-/, ''); if (S.seenSec.has(k)) return; S.seenSec.add(k); track('section', SEC_NAMES[k] || k); }), { rootMargin: '-45% 0px -45% 0px' }); // counted when it crosses the middle of the screen (tall sections could never be 35% visible on phones)
    $$('section[id^="s-"]').forEach(x => S.secObs.observe(x)); }
}
function renderInner() {
  applyTheme(); const r = route(); S.prevRoute = r; const app = $('#app'); let html;
  document.body.classList.toggle('editing', ED() && (r === 'home' || r === 'landing'));
  if (S.editing && !(r === 'home' || r === 'landing')) S.editing = false;
  if (!CONFIGURED && r !== 'check') html = notConfigured();
  else if (r === 'admin') html = header() + (isAdmin() ? adminPage() : S.session ? `<div class="page"><div class="wrap"><div class="lock"><div class="ic">\u26d4</div><h2 style="color:var(--p)">Admin only</h2><p class="lead" style="margin:10px auto 20px">You\u2019re signed in as ${esc(S.session.user.email)}, which isn\u2019t the owner account.</p><button class="btn" data-signout>Sign out and switch account</button></div></div></div>` : authPage('Admin sign in', 'Only the Bikini Pickleball owner account can open the admin.'));
  else if (r === 'account') html = header() + (S.session ? accountPage() : authPage());
  else if (r === 'members' || r === 'join') html = header() + membersPage(r === 'join');
  else if (r === 'vote') html = header() + votePage();
  else if (r === 'privacy') html = header() + `<div class="page"><div class="wrap" style="max-width:760px"><h2 class="big" style="margin-bottom:24px">${esc(S.content.privacy.title)}</h2><p class="pre" style="font-size:16px;line-height:1.7">${esc(S.content.privacy.body)}</p></div></div>` + footer();
  else if (r === 'lounge') html = header() + loungePage();
  else if (r === 'shop') html = header() + shopPage();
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
  $$('[data-go]').forEach(b => b.onclick = e => { e.preventDefault(); nav(b.dataset.go); });
  const mt = $('.menu-t'), ov = $('.ovl'); if (mt && ov) { mt.onclick = () => { ov.hidden = false; requestAnimationFrame(() => ov.classList.add('open')); document.body.style.overflow = 'hidden'; };
    const shut = () => { ov.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => ov.hidden = true, 250); }; $('.ovl-x').onclick = shut; $$('a', ov).forEach(a => a.addEventListener('click', shut)); }
  document.body.style.overflow = '';
  fitNav();
  const hd = $('.hdr'); if (hd) { const sc = () => hd.classList.toggle('scrolled', scrollY > 30); window.onscroll = sc; sc(); }
  $$('[data-signout]').forEach(b => b.onclick = signOut);
  $$('[data-view]').forEach(b => b.onclick = () => { S.view = b.dataset.view; localStorage.setItem('bp_view', S.view); const to = S.view === 'landing' && !regOpen() ? 'landing' : 'home'; if (route() === to) render(); else go(to); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
  const bar = $('.bar i'); if (bar) setTimeout(() => bar.style.width = bar.dataset.w + '%', 300);
  if ($('#reg-form')) bindLanding();
  if ($('#auth-form')) bindAuth();
  if ((r === 'members' || r === 'join') && isMember()) loadPosts();
  if (r === 'vote') loadPolls('vote', $('#polls'));
  if (r === 'lounge' && isMember() && $('#lounge')) loadLounge();
  if (r === 'shop' && $('#shop')) loadShop();
  const ok21 = $('#ok21'); if (ok21) ok21.onclick = () => { localStorage.setItem('bp_21', '1'); render(); };
  if (r === 'admin' && isAdmin()) bindAdmin();
  if (r === 'check') runChecks();
  if (r === 'reset') bindReset();
  bindMainInteractions();
  bindEditor();
}
function nav(t) {
  if (!t) return; const u = safeUrl(t);
  if (/^https?:/i.test(u)) { window.open(u, '_blank', 'noopener'); return; } // also bare links like www.example.com
  if (/^(mailto|tel):/i.test(u)) { location.href = u; return; }
  if (['members', 'join', 'account', 'admin', 'check', 'vote', 'lounge', 'shop'].includes(t)) return go(S.session && t === 'join' ? 'members' : t);
  if (t === 'register' || t === 'top') { if (route() !== 'home') go('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  // Photos further up can finish loading mid-scroll and push the section down, so check once more when the scroll ends.
  const scroll = () => { const el = document.getElementById('s-' + t); if (!el) return; el.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => { const top = el.getBoundingClientRect().top, canGo = innerHeight + scrollY < document.documentElement.scrollHeight - 2; if (top < 20 || (top > 110 && canGo)) el.scrollIntoView({ behavior: 'smooth' }); }, 900); };
  if (route() !== 'home' || showLanding()) { if (isAdmin()) { S.view = 'main'; localStorage.setItem('bp_view', 'main'); } go('home'); setTimeout(scroll, 120); } else scroll();
}

/* ---------- shared chrome ---------- */
function header() {
  const C = S.content; const items = C.order.filter(k => C[k]?.on && C[k]?.nav).map(k => [k, C[k].nav]);
  const ann = C.announcement.on && C.announcement.text ? `<div class="annc">${esc(C.announcement.text)} ${C.announcement.link ? `<a href="#" data-go="${esc(C.announcement.link)}">${esc(C.announcement.link_label || 'More')}</a>` : ''}</div>` : '';
  const acct = S.session ? `<a class="pill-btn ghost" href="#account">Account</a>` : `<a class="pill-btn ghost hide-xs" href="#account">Sign in</a><a class="pill-btn gold" href="#join">${esc(C.nav_join?.label || 'Join')}</a>`;
  const links = showLanding() ? [...(C.vote?.nav ? [['vote', C.vote.nav]] : []), ['shop', 'Shop']] : [...items.slice(0, 5), ...(C.vote?.nav ? [['vote', C.vote.nav]] : []), ['shop', 'Shop'], ...items.slice(5)];
  return `${ann}<header class="hdr"><div class="pill"><a class="logo" href="#" data-go="top"><img src="${logo()}" alt="Bikini Pickleball"></a>
  <nav class="inline">${links.slice(0, 8).map(([k, l]) => `<a href="#" data-go="${k}">${esc(l)}</a>`).join('')}</nav>
  <div class="acts">${acct}<button class="menu-t${links.length > 8 ? ' more' : ''}" aria-label="Open menu"><span></span><span></span></button></div></div></header>
  <div class="ovl" hidden><button class="ovl-x" aria-label="Close menu">×</button><nav>${links.map(([k, l], i) => `<a href="#" data-go="${k}" style="--i:${i}">${esc(l)}</a>`).join('')}<a href="#members" style="--i:${links.length}">Members’ Club</a>${S.session ? '' : `<a href="#account" style="--i:${links.length + 1}">Sign in</a>`}</nav>
  <div class="ovl-ft">${S.content.contact.email ? `<a href="mailto:${esc(S.content.contact.email)}">${esc(S.content.contact.email)}</a>` : ''}</div></div>`;
}
/* Desktop header: long menu labels used to squeeze the logo to nothing and push the menu button off the edge.
   Links that don't fit are hidden here (they stay in the menu overlay, whose button then shows). */
function fitNav() {
  const pill = $('.hdr .pill'), nav = pill && $('nav.inline', pill); if (!nav) return;
  const links = $$('a', nav), mt = $('.menu-t', pill); if (!mt.dataset.more) mt.dataset.more = mt.classList.contains('more') ? '1' : '0';
  links.forEach(a => a.hidden = false); mt.classList.toggle('more', mt.dataset.more === '1'); if (getComputedStyle(nav).display === 'none') return;
  const over = () => pill.scrollWidth > pill.clientWidth + 1; if (!over()) return;
  mt.classList.add('more'); for (let i = links.length - 1; i >= 0 && over(); i--) links[i].hidden = true;
}
window.addEventListener('resize', () => { clearTimeout(fitNav.t); fitNav.t = setTimeout(fitNav, 100); });
function footer() {
  const F = S.content.footer, C = S.content; const items = C.order.filter(k => C[k]?.on && C[k]?.nav);
  return `<footer class="ft"><div class="wrap"><div class="ft-top"><img src="${logo()}" alt="Bikini Pickleball"><nav>${items.map(k => `<a href="#" data-go="${k}">${esc(C[k].nav)}</a>`).join('')}${C.vote?.nav ? `<a href="#vote">${esc(C.vote.nav)}</a>` : ''}<a href="#shop">Shop</a><a href="#members">Members</a></nav>
  ${C.contact.email ? `<a class="ft-mail" href="mailto:${esc(C.contact.email)}">${esc(C.contact.email)}</a>` : ''}</div>
  <div class="ft-bot"><span>${E(['footer', 'text'], F.text)}</span><span><a href="#privacy">Privacy</a>${(F.links || []).map(l => safeUrl(l.url) ? `<a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.label)}</a>` : '').join('')}</span></div></div></footer>`;
}
/* ---------- visual editor (owner only; the database refuses anyone else's save) ---------- */
function startEditing() { S.saved = clone(S.content); S.savedReg = clone(S.reg.content); S.content = clone(S.content); S.draft = S.content; S.editing = true; S.dirty = false; S.regDirty = false; S.hist = []; render(); }
function stopEditing(discard) { if (discard) { S.content = S.saved; S.reg.content = S.savedReg; } S.editing = false; S.dirty = false; S.regDirty = false; S.draft = clone(S.content); render(); }
async function saveEditing() {
  const b = $('#ed-save'); if (b) { b.disabled = true; b.textContent = 'Saving…'; }
  const { error } = await sb.from('site_content').upsert({ id: 'site', data: S.content });
  let e2 = null; if (!error && S.regDirty) ({ error: e2 } = await sb.from('registration_settings').update({ content: S.reg.content }).eq('id', 1));
  if (error || e2) { toast('Could not save: ' + (error || e2).message, true); if (b) { b.disabled = false; b.textContent = '\ud83d\udcbe Save'; } return false; }
  S.saved = clone(S.content); S.savedReg = clone(S.reg.content); S.dirty = false; S.regDirty = false; toast('\u2705 Saved! Your changes are live.'); render(); return true;
}
const snap = () => JSON.stringify({ c: S.content, r: S.reg.content });
function undoEdit() { const h = S.hist.pop(); if (!h) return toast('Nothing to undo.'); const o = JSON.parse(h); S.content = o.c; S.draft = S.content; S.reg.content = o.r; S.dirty = true; S.regDirty = true; render(); toast('Undone'); }
/* New players and posts start with placeholder words: select them so typing replaces them. */
function selectAll(el) { if (!el) return; el.focus(); const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
function bindEditor() {
  const st = $('#ed-start'); if (st) st.onclick = startEditing;
  if (!ED()) return;
  $$('.ed').forEach(el => {
    el.contentEditable = 'plaintext-only'; if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
    el.addEventListener('focus', () => { el._snap = snap(); });
    el.addEventListener('input', () => { if (el._snap) { S.hist.push(el._snap); el._snap = null; const u = $('#ed-undo'); if (u) u.disabled = false; } const path = JSON.parse(el.dataset.e); const v = el.textContent;
      if (path[0] === '$reg') { S.reg.content[path[1]] = v; S.regDirty = true; } else setP(S.content, path, v);
      $$('.ed').forEach(o => { if (o !== el && o.dataset.e === el.dataset.e) o.textContent = v; });
      if (!S.dirty) { S.dirty = true; const t = $('.edbar .st'); if (t) t.innerHTML = '\u270f\ufe0f Click any words to change them \u00b7 <b>Not saved yet</b>'; } });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && !el.closest('.pre,.lead,.pitch')) { e.preventDefault(); el.blur(); } });
    el.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
  });
  $$('[data-ei]').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
    f.onchange = async () => { const file = f.files[0]; if (!file) return; const url = await uploadPublic(file); if (url) { S.hist.push(snap()); setP(S.content, JSON.parse(b.dataset.ei), url); S.dirty = true; render(); } }; f.click(); });
  $$('[data-edmore]').forEach(b => b.onclick = async e => { e.preventDefault(); e.stopPropagation(); if (S.dirty && !(await saveEditing())) return; S.editing = false; S.draft = clone(S.content); S.adminTab = 'content'; S.adminSec = b.dataset.edmore; go('admin'); });
  const ZB = () => S.content.prize.boxes = S.content.prize.boxes || [];
  $$('[data-zadd]').forEach(b => b.onclick = () => { S.hist.push(snap()); ZB().push({ label: 'New prize', amount: 'SGD 0', note: '' }); changed(); });
  $$('[data-znoimg]').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); S.hist.push(snap()); ZB()[+b.dataset.znoimg].image = ''; changed(); });
  $$('[data-zdel]').forEach(b => b.onclick = e => { e.stopPropagation(); const i = +b.dataset.zdel; if (!window.confirm(`Remove ${ZB()[i].label || 'this box'}?`)) return; S.hist.push(snap()); ZB().splice(i, 1); changed(); });
  const CF = () => S.reg.content.custom = S.reg.content.custom || []; const cfChanged = () => { S.regDirty = true; changed(); };
  $$('[data-cfadd]').forEach(b => b.onclick = e => { e.preventDefault(); cfModal(null); });
  $$('[data-cfed]').forEach(b => b.onclick = e => { e.preventDefault(); cfModal(+b.dataset.cfed); });
  $$('[data-cfdel]').forEach(b => b.onclick = e => { e.preventDefault(); const i = +b.dataset.cfdel; if (!window.confirm(`Remove the question "${CF()[i].label}"?`)) return; S.hist.push(snap()); CF().splice(i, 1); cfChanged(); });
  $$('[data-cfmv]').forEach(b => b.onclick = e => { e.preventDefault(); const i = +b.dataset.i, j = i + +b.dataset.cfmv, l = CF(); if (j < 0 || j >= l.length) return; S.hist.push(snap()); [l[i], l[j]] = [l[j], l[i]]; cfChanged(); });
  $$('[data-igset]').forEach(b => b.onclick = e => { e.preventDefault(); igModal(); });
  const PL = () => S.content.players.items = S.content.players.items || [];
  const changed = () => { S.dirty = true; render(); };
  const pick = (accept, cb) => { const f = document.createElement('input'); f.type = 'file'; f.accept = accept; f.onchange = async () => { const file = f.files[0]; if (!file) return; const url = await uploadPublic(file); if (url) cb(url); }; f.click(); };
  $$('[data-padd]').forEach(b => b.onclick = () => { S.hist.push(snap()); PL().push({ name: 'New player', tagline: 'Tap to edit', photo: '', video: '' }); changed(); setTimeout(() => { const c = $$('.player.edit').pop(); if (c) { c.scrollIntoView({ block: 'center' }); const n = c.querySelector('.cap .ed'); if (n) selectAll(n); } }, 100); });
  $$('[data-pdel]').forEach(b => b.onclick = () => { const i = +b.dataset.pdel; if (!window.confirm(`Delete ${PL()[i].name || 'this player'}?`)) return; S.hist.push(snap()); PL().splice(i, 1); changed(); });
  $$('[data-pmv]').forEach(b => b.onclick = () => { const i = +b.dataset.i, j = i + +b.dataset.pmv, a = PL(); if (j < 0 || j >= a.length) return; S.hist.push(snap()); [a[i], a[j]] = [a[j], a[i]]; changed(); });
  $$('[data-pm]').forEach(b => b.onclick = () => { const i = +b.dataset.i, pl = PL()[i];
    if (b.dataset.pm === 'clear') { S.hist.push(snap()); pl.photo = ''; pl.video = ''; return changed(); }
    if (b.dataset.pm === 'photo') return pick('image/*', url => { S.hist.push(snap()); pl.photo = url; changed(); });
    modal(`<h3 class="h" style="font-size:28px;color:var(--p);margin-bottom:6px">Add a video for ${esc(pl.name || 'this player')}</h3><p class="muted" style="margin-top:0">Pick one.</p>
      <div class="vchoice"><button class="btn" id="vc-up">⬆ Upload a video from my device</button><div class="or">or paste a link</div>
      <input id="vc-url" placeholder="YouTube, Instagram, TikTok or Vimeo link" value="${esc(pl.video || '')}"><button class="btn gold" id="vc-ok">Use this link</button></div>`);
    $('#vc-up').onclick = () => pick('video/*', url => { S.hist.push(snap()); pl.video = url; $('#modal').hidden = true; changed(); });
    $('#vc-ok').onclick = () => { const u = $('#vc-url').value.trim(); if (u && !safeUrl(u)) return toast('That doesn’t look like a link. It should start with https://', true); S.hist.push(snap()); pl.video = u; $('#modal').hidden = true; changed(); };
  });
  $$('[data-gotab]').forEach(b => b.onclick = async () => { if (S.dirty && !(await saveEditing())) return; S.editing = false; S.draft = clone(S.content); S.adminTab = b.dataset.gotab; go('admin'); });
  const CL = () => S.content.schedule.items = S.content.schedule.items || [];
  $$('[data-cadd]').forEach(b => b.onclick = () => { S.hist.push(snap()); const v = b.dataset.cadd === 'video'; CL().unshift({ kind: v ? 'video' : 'post', title: v ? 'New video' : 'New post', text: v ? '' : 'Write something here.', image: '', video: '' }); changed();
    setTimeout(() => { const c = $('.citem.edit'); if (c) { c.scrollIntoView({ block: 'center' }); if (v) c.querySelector('[data-cm="video"]').click(); else selectAll(c.querySelector('h3 .ed')); } }, 120); });
  $$('[data-cdel]').forEach(b => b.onclick = () => { const i = +b.dataset.cdel; if (!window.confirm(`Delete “${CL()[i].title || 'this post'}”?`)) return; S.hist.push(snap()); CL().splice(i, 1); changed(); });
  $$('[data-cmv]').forEach(b => b.onclick = () => { const i = +b.dataset.i, j = i + +b.dataset.cmv, a = CL(); if (j < 0 || j >= a.length) return; S.hist.push(snap()); [a[i], a[j]] = [a[j], a[i]]; changed(); });
  $$('[data-cm]').forEach(b => b.onclick = () => { const it = CL()[+b.dataset.i];
    if (b.dataset.cm === 'clear') { S.hist.push(snap()); it.image = ''; return changed(); }
    if (b.dataset.cm === 'image') return pick('image/*', url => { S.hist.push(snap()); it.image = url; changed(); });
    modal(`<h3 class="h" style="font-size:28px;color:var(--p);margin-bottom:6px">Add the video</h3><p class="muted" style="margin-top:0">Pick one.</p>
      <div class="vchoice"><input id="vc-url" placeholder="Paste a YouTube, Instagram, TikTok or Vimeo link" value="${esc(it.video || '')}"><button class="btn gold" id="vc-ok">Use this link</button><div class="or">or</div><button class="btn" id="vc-up">⬆ Upload a video from my device</button></div>`);
    $('#vc-up').onclick = () => pick('video/*', url => { S.hist.push(snap()); it.video = url; $('#modal').hidden = true; changed(); });
    $('#vc-ok').onclick = () => { const u = $('#vc-url').value.trim(); if (u && !safeUrl(u)) return toast('That doesn’t look like a link. It should start with https://', true); S.hist.push(snap()); it.video = u; $('#modal').hidden = true; changed(); };
  });
  $('#ed-save').onclick = saveEditing; $('#ed-undo').onclick = undoEdit;
  if ($('#ed-x')) $('#ed-x').onclick = () => { $('.ed-help').remove(); localStorage.setItem('bp_edhelp', '1'); };
  $('#ed-cancel').onclick = () => { if (!S.dirty || window.confirm('Throw away the changes you haven\u2019t saved?')) stopEditing(true); };
  $('#ed-done').onclick = async () => { if (S.dirty) { if (!window.confirm('Save your changes before leaving edit mode?')) return; if (!(await saveEditing())) return; } stopEditing(false); };
}
document.addEventListener('click', e => { if (S.editing && e.target.closest && e.target.closest('.ed')) { e.preventDefault(); e.stopPropagation(); } }, true);
window.addEventListener('beforeunload', e => { if (S.editing && S.dirty) { e.preventDefault(); e.returnValue = ''; } });

function adminBar() {
  if (!isAdmin()) return '';
  if (S.editing) return `${localStorage.getItem('bp_edhelp') ? '' : `<div class="ed-help"><b>How to edit</b><ol><li>Click any words with a dotted line and type.</li><li>Press <b>\ud83d\udcf7 Change photo</b> to swap a picture.</li><li>Press the big <b>Save</b> button. That\u2019s it, it\u2019s live.</li></ol><button class="btn sm" id="ed-x">Got it</button></div>`}<div class="abar edbar"><span class="st">\u270f\ufe0f Click any words to change them${S.dirty ? ' \u00b7 <b>Not saved yet</b>' : ''}</span><button id="ed-undo" ${S.hist?.length ? '' : 'disabled'}>\u21a9 Undo</button><button id="ed-save" class="on big">\ud83d\udcbe Save</button><button id="ed-cancel">\u2716 Cancel</button><button id="ed-done">\u2714 Finish</button></div>`; const open = regOpen(); const r = route();
  const onLanding = r === 'landing' || (r === 'home' && showLanding()); const onMain = r === 'home' && !showLanding();
  return `<div class="abar"><span class="st">${open ? '🟢 Registration on: landing page is live' : '🔴 Registration off: home page is live'}</span>
  <button data-view="landing" class="${onLanding ? 'on' : ''}">Landing page</button><button data-view="main" class="${onMain ? 'on' : ''}">Main site</button>
  ${r === 'home' || r === 'landing' ? '<button id="ed-start" class="gold">\u270f\ufe0f Edit this page</button>' : ''}<button onclick="location.hash='members'" class="${r === 'members' ? 'on' : ''}">Members</button><button onclick="location.hash='admin'" class="${r === 'admin' ? 'on' : ''}">Admin</button><button data-signout>Sign out</button></div>`;
}
function notConfigured() {
  return `<div class="land"><div class="top"><img src="/assets/logo.png" alt="Bikini Pickleball"></div><div class="wrap center"><h1 style="font-size:48px">Almost there</h1>
  <p class="pitch">The site isn't connected to its database yet. Add the Supabase URL and anon key to <b>config.js</b>.</p><a class="btn light" href="#check">Run the self-test</a></div></div>`;
}

/* ---------- landing ---------- */
const CF_TYPES = [['text', 'Short answer'], ['textarea', 'Long answer'], ['email', 'Email'], ['tel', 'Phone number'], ['number', 'Number'], ['date', 'Date'], ['select', 'Pick one from a list'], ['checkbox', 'Tick box (yes or no)']];
function customFields(c) {
  const list = c.custom || []; const ed = ED();
  const one = (q, i) => { const id = `x-${i}`, req = q.required ? 'required' : '', star = q.required ? ' *' : '';
    let inp;
    if (q.type === 'checkbox') inp = `<label class="chk" style="margin:0"><input type="checkbox" name="x_${i}" ${req}> ${esc(q.label)}${star}</label>`;
    else if (q.type === 'select') inp = `<label for="${id}">${esc(q.label)}${star}</label><select id="${id}" name="x_${i}" ${req}><option value="">Choose…</option>${(q.options || []).map(o => `<option>${esc(o)}</option>`).join('')}</select>`;
    else if (q.type === 'textarea') inp = `<label for="${id}">${esc(q.label)}${star}</label><textarea id="${id}" name="x_${i}" rows="3" maxlength="1000" ${req}></textarea>`;
    else inp = `<label for="${id}">${esc(q.label)}${star}</label><input id="${id}" name="x_${i}" type="${esc(q.type || 'text')}" maxlength="1000" ${req}>`;
    const tools = ed ? `<span class="cf-tools"><button type="button" data-cfmv="-1" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move up">↑</button><button type="button" data-cfmv="1" data-i="${i}" ${i < list.length - 1 ? '' : 'disabled'} aria-label="Move down">↓</button><button type="button" data-cfed="${i}">✏️ Change</button><button type="button" class="del" data-cfdel="${i}" aria-label="Remove">✕</button></span>` : '';
    return `<div class="fld ${ed ? 'cf-edit' : ''}">${tools}${inp}</div>`; };
  return list.map(one).join('') + (ed ? `<button type="button" class="btn gold cf-add" data-cfadd>＋ Add a question to this form</button>` : '');
}
function cfModal(i, list = S.reg.content.custom = S.reg.content.custom || [], onDone) {
  const q = i == null ? { label: '', type: 'text', required: false, options: [] } : list[i];
  modal(`<h3 class="h" style="font-size:28px;color:var(--p);margin-bottom:12px">${i == null ? 'Add a question' : 'Change this question'}</h3>
  <div class="fld"><label>What should the question say?</label><input id="cf-l" maxlength="120" value="${esc(q.label)}" placeholder="e.g. What's your shirt size?"></div>
  <div class="fld"><label>What kind of answer?</label><select id="cf-t">${CF_TYPES.map(([v, l]) => `<option value="${v}" ${v === q.type ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
  <div class="fld" id="cf-ow" ${q.type === 'select' ? '' : 'hidden'}><label>The choices (one per line)</label><textarea id="cf-o" rows="4">${esc((q.options || []).join('\n'))}</textarea></div>
  <label class="chk"><input type="checkbox" id="cf-r" ${q.required ? 'checked' : ''}> People must answer this</label>
  <div style="display:flex;gap:10px;margin-top:14px"><button type="button" class="btn gold" id="cf-ok">${i == null ? '＋ Add it' : '✔ Done'}</button><button type="button" class="btn ghost" data-close>Cancel</button></div>`);
  $('#cf-t').onchange = () => { $('#cf-ow').hidden = $('#cf-t').value !== 'select'; };
  $('#cf-ok').onclick = () => { const label = $('#cf-l').value.trim(); if (!label) return toast('Please type the question first.', true);
    const type = $('#cf-t').value, options = $('#cf-o').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 40);
    if (type === 'select' && !options.length) return toast('Please add at least one choice.', true);
    if (list.some((o, n) => n !== i && o.label.toLowerCase() === label.toLowerCase())) return toast('You already have a question with that wording.', true);
    if (i == null && list.length >= 25) return toast('That is the most questions a form can have.', true);
    const nq = { label, type, required: $('#cf-r').checked, options: type === 'select' ? options : [] };
    if (onDone) { if (i == null) list.push(nq); else list[i] = nq; closeModal(); return onDone(); }
    S.hist.push(snap()); if (i == null) list.push(nq); else list[i] = nq; S.regDirty = true; S.dirty = true; closeModal(); render(); toast(i == null ? 'Question added. Press Save to make it live.' : 'Updated. Press Save to make it live.'); };
}
function landingPage() {
  const L = S.content.landing, R = S.reg, c = R.content, f = c.fields;
  const fld = (k, type, extra = '') => f[k]?.on === false ? '' : `<div class="fld"><label for="f-${k}">${esc(f[k]?.label || k)}${f[k]?.required ? ' *' : ''}</label><input id="f-${k}" name="${k}" type="${type}" ${f[k]?.required ? 'required' : ''} ${extra}></div>`;
  const open = regOpen() || isAdmin(); // the owner can always preview and edit the form, even while registration is off
  return `<div class="land">${!regOpen() && isAdmin() ? '<div class="msg info" style="margin:0;border-radius:0;text-align:center">Preview only: registration is off, so visitors land on the home page.</div>' : ''}<div class="top"><img src="${logo()}" alt="Bikini Pickleball"></div>
  <div class="body"><div class="reveal"><span class="eyebrow">${E(['landing', 'eyebrow'], L.eyebrow)}</span><h1>${E(['$reg', 'headline'], c.headline)}</h1><p class="pitch">${E(['$reg', 'pitch'], c.pitch)}</p>
   ${c.note || ED() ? `<p style="opacity:.8;font-size:14px;margin-top:20px">${E(['$reg', 'note'], c.note)}</p>` : ''}
   ${L.members_cta ? `<div style="margin-top:26px;padding-top:20px;border-top:1px solid rgba(255,255,255,.15)"><p style="opacity:.85;font-size:15px;margin:0 0 12px">${E(['landing', 'members_cta_text'], L.members_cta_text)}</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn gold" href="#join">${E(['landing', 'members_cta'], L.members_cta)}</a><a class="btn ghost" href="#account">Sign in</a></div></div>` : ''}</div>
  <div class="form reveal" id="form-box">${open ? `<h3>${E(['landing', 'form_title'], L.form_title)}</h3><form id="reg-form" novalidate>
   ${fld('name', 'text', 'autocomplete="name" maxlength="120"')}${fld('email', 'email', 'autocomplete="email" maxlength="254"')}
   <div class="row2">${fld('mobile', 'tel', 'autocomplete="tel" maxlength="40"')}${fld('dob', 'date', `max="${sgDateStr(new Date().toISOString())}"`)}</div>
   <div class="row2">${fld('nationality', 'text', 'maxlength="80"')}${fld('residence', 'text', 'maxlength="80"')}</div>
   <div class="row2">${fld('instagram', 'text', 'placeholder="@yourhandle" maxlength="120" autocapitalize="none" autocorrect="off"')}${fld('tiktok', 'text', 'placeholder="@yourhandle" maxlength="120" autocapitalize="none" autocorrect="off"')}</div>${oneHandle(f) ? '<p class="hint" style="margin:-6px 0 14px">Add at least one: Instagram or TikTok.</p>' : ''}
   ${customFields(c)}
   <label class="chk"><input type="checkbox" name="age" required> I confirm I am ${esc(R.min_age)} or older.</label>
   <label class="chk"><input type="checkbox" name="consent" required> ${esc(c.consent)}</label>
   <div id="reg-msg"></div><button class="btn" style="width:100%;margin-top:6px" type="submit">${esc(c.button)}</button></form>`
   : `<div class="done"><div class="big">🏓</div><h3>Registrations are closed</h3></div>`}</div></div>
  <div class="links"><a href="#shop">Shop</a>${S.content.vote?.nav ? `<a href="#vote">${esc(S.content.vote.nav)}</a>` : ''}<a href="#members">${E(['landing', 'members_link'], L.members_link)}</a></div></div>`;
}
// With both handle boxes shown and neither marked required, people must fill in at least one of them (and the form says so).
// If the admin hides one, the other simply follows its own Required tick.
function oneHandle(f) { return f.instagram?.on !== false && f.tiktok?.on !== false && !f.instagram?.required && !f.tiktok?.required; }
function bindLanding() {
  // Keep the questions as they were drawn: the background refresh can swap S.reg while someone is typing.
  const form = $('#reg-form'); const f = S.reg.content.fields, custom = S.reg.content.custom || [];
  form.onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(form)); const msg = $('#reg-msg'); const err = t => msg.innerHTML = `<div class="msg err">${esc(t)}</div>`;
    for (const k of Object.keys(f)) if (f[k].on !== false && f[k].required && !String(d[k] || '').trim()) return err(`Please fill in ${f[k].label}.`);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email || '')) return err('Please enter a valid email.');
    if (!d.dob) return err('Please enter your date of birth.');
    // People often paste their profile link instead of the handle: keep just the handle.
    const handle = (v, host) => { v = String(v || '').trim(); const m = v.match(host); return (m ? m[1] : v).replace(/^@/, '').replace(/[/?#].*$/, '').trim(); };
    const ig = handle(d.instagram, /instagram\.com\/([^/?#\s]+)/i), tt = handle(d.tiktok, /tiktok\.com\/@?([^/?#\s]+)/i);
    if (oneHandle(f) && !ig && !tt) return err('Please add your Instagram or TikTok handle.');
    if ((ig && !/^[A-Za-z0-9._]{1,30}$/.test(ig)) || (tt && !/^[A-Za-z0-9._]{1,30}$/.test(tt))) return err('Handles can only use letters, numbers, dots and underscores.');
    const [by, bm, bd] = d.dob.split('-').map(Number), now = new Date(); let age = now.getFullYear() - by; if (now.getMonth() + 1 < bm || (now.getMonth() + 1 === bm && now.getDate() < bd)) age--;
    if (age < S.reg.min_age) return err(`Sorry, you must be ${S.reg.min_age} or older to take part.`);
    if (!d.age) return err('Please confirm your age.'); if (!d.consent) return err('Please tick the consent box.');
    const extra = {}; for (const [i, q] of custom.entries()) { const v = q.type === 'checkbox' ? (d['x_' + i] ? 'Yes' : 'No') : String(d['x_' + i] || '').trim();
      if (q.required && (q.type === 'checkbox' ? v !== 'Yes' : !v)) return err(q.type === 'checkbox' ? `Please tick: ${q.label}` : `Please answer: ${q.label}`);
      if (q.type === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return err(`Please check: ${q.label}`); extra[q.label.slice(0, 120)] = v.slice(0, 1000); }
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending…';
    const { data, error } = await sb.rpc('submit_interest', { p_name: d.name || '', p_email: (d.email || '').toLowerCase().trim(), p_mobile: d.mobile || null, p_dob: d.dob,
      p_nationality: d.nationality || null, p_residence: d.residence || null, p_instagram: ig || null, p_tiktok: tt || null, p_consent: true, p_extra: extra });
    btn.disabled = false; btn.textContent = S.reg.content.button;
    if (error) { const m = error.message || ''; const map = { under_age: `Sorry, you must be ${S.reg.min_age} or older.`, registrations_closed: 'Registrations have closed.', invalid_email: 'Please check your email.', invalid_instagram: 'Please check your Instagram handle.', invalid_tiktok: 'Please check your TikTok handle.', invalid_extra: 'One of your answers is too long.', invalid_name: 'Please check your name.', invalid_dob: 'Please enter your date of birth.', consent_required: 'Please tick the consent box.' };
      return err(Object.entries(map).find(([k]) => m.includes(k))?.[1] || 'Something went wrong. Please try again.'); }
    const L = S.content.landing;
    $('#form-box').innerHTML = `<div class="done"><div class="big">${data === 'duplicate' ? '👋' : '🎉'}</div><h3>${data === 'duplicate' ? 'Already registered' : 'You’re in!'}</h3><p>${esc(data === 'duplicate' ? L.duplicate : L.success)}</p></div>`;
  };
}

/* ---------- main site ---------- */
function mainSite() {
  const C = S.content; const R = { hero, format, prize, players, schedule, watch, gallery, sponsors, faq, members_teaser, contact };
  return header() + C.order.filter(k => C[k]?.on && R[k]).map(k => R[k](C[k], k)).join('') + footer();
}
const ED = () => !!S.editing && isAdmin();
function E(path, v) { return ED() ? `<span class="ed" data-e="${esc(JSON.stringify(path))}" title="Click to edit">${esc(v ?? '')}</span>` : esc(v ?? ''); }
function EI(path, label) { return ED() ? `<button type="button" class="ed-img" data-ei="${esc(JSON.stringify(path))}">📷 ${esc(label || 'Change photo')}</button>` : ''; }
function EM(k) { return ED() ? `<button type="button" class="ed-more" data-edmore="${esc(k)}">⚙ More options for ${esc(SEC_NAMES[k] || k)}</button>` : ''; }
const sec = (k, cls, inner) => `<section class="s ${cls}" id="s-${k}">${EM(k)}<div class="wrap reveal">${inner}</div></section>`;
const head = (x, light, k) => `<div class="sh">${x.eyebrow || ED() ? `<span class="eyebrow">${E([k, 'eyebrow'], x.eyebrow)}</span>` : ''}<h2 class="big ${light ? 'light' : ''}">${E([k, 'title'], x.title)}</h2></div>`;
function hero(x) {
  // A photo the owner chose wins over the YouTube thumbnail (uploading one used to change nothing while a video link was set).
  const pic = x.image ? safeUrl(x.image) : '';
  const media = x.video && /\.(mp4|webm)(\?|$)/i.test(x.video) ? `<video src="${esc(safeUrl(x.video))}" ${pic ? `poster="${esc(pic)}"` : ''} autoplay muted loop playsinline></video>`
    : !pic && ytId(x.video) ? `<img src="https://i.ytimg.com/vi/${ytId(x.video)}/maxresdefault.jpg" alt="">` : '';
  const img = !media && pic ? `<img src="${esc(pic)}" alt="">` : '';
  const tick = x.ticker_on === false ? [] : (x.ticker || []).filter(t => t.text); const spd = { Slow: 50, Normal: 30, Fast: 16 }[x.ticker_speed] || 30; const tk = (x.ticker || []).map((t, i) => t.text && x.ticker_on !== false ? `<span>${E(['hero', 'ticker', i, 'text'], t.text)}</span><i>●</i>` : '').join('');
  return `<section class="hero" id="s-hero"><div class="wrap">${EM('hero')}<div class="hero-head reveal">${x.eyebrow || ED() ? `<span class="eyebrow">${E(['hero', 'eyebrow'], x.eyebrow)}</span>` : ''}<h1>${E(['hero', 'title'], x.title)}</h1></div>
  <div class="hero-card reveal ${media || img ? '' : 'plain'}">${media || img || `<div class="hero-art"><svg class="court" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true"><rect x="60" y="40" width="880" height="420" rx="4"/><line x1="500" y1="40" x2="500" y2="460"/><line x1="360" y1="40" x2="360" y2="460"/><line x1="640" y1="40" x2="640" y2="460"/><line x1="60" y1="250" x2="360" y2="250"/><line x1="640" y1="250" x2="940" y2="250"/></svg></div>`}${EI(['hero', 'image'], x.image ? 'Change photo' : 'Add a photo')}<div class="hero-ov">
   <p>${E(['hero', 'subtitle'], x.subtitle)}</p><div class="ctas">${x.button ? `<a class="btn gold" href="#" ${x.video ? 'data-herovid' : `data-go="${esc(x.button_link)}"`}>${x.video ? '▶ ' : ''}${E(['hero', 'button'], x.button)}</a>` : ''}${x.button2 ? `<a class="btn glass" href="#" data-go="${esc(x.button2_link)}">${E(['hero', 'button2'], x.button2)}</a>` : ''}</div></div></div></div>
  ${tick.length ? `<div class="ticker" aria-hidden="true"><div class="tk-in" style="animation-duration:${spd}s">${tk}${tk}${tk}${tk}</div></div>` : ''}</section>`;
}
function about(x, k) {
  return sec(k, 'about', `<div class="grid2"><div>${head(x, false, k)}${(x.badges || []).length ? `<div class="badges">${x.badges.map((b, i) => `<div class="badge"><span>${E([k, 'badges', i, 'icon'], b.icon)}</span>${E([k, 'badges', i, 'text'], b.text)}</div>`).join('')}</div>` : ''}<p class="lead pre">${E([k, 'body'], x.body)}</p></div>
  <div class="blob">${EI([k, 'image'], x.image ? 'Change photo' : 'Add a photo')}${x.image ? `<img src="${esc(safeUrl(x.image))}" alt="">` : `<div class="about-art"><svg class="court" viewBox="0 0 500 1000" preserveAspectRatio="none" aria-hidden="true"><rect x="40" y="60" width="420" height="880" rx="4"/><line x1="40" y1="500" x2="460" y2="500"/><line x1="40" y1="360" x2="460" y2="360"/><line x1="40" y1="640" x2="460" y2="640"/><line x1="250" y1="60" x2="250" y2="360"/><line x1="250" y1="640" x2="250" y2="940"/></svg><img src="/assets/logo.png" alt=""></div>`}</div></div>`);
}
function format(x, k) { return sec(k, 'alt', `${head(x, false, k)}<div class="cards">${(x.items || []).map((i, n) => `<div class="card"><div class="ic">${E([k, 'items', n, 'icon'], i.icon)}</div><h3>${E([k, 'items', n, 'title'], i.title)}</h3><p class="pre">${E([k, 'items', n, 'text'], i.text)}</p></div>`).join('')}</div>`); }
function prize(x, k) {
  const bx = x.boxes || [];
  return sec(k, 'dark prize', `${head(x, true, k)}${x.text || ED() ? `<p class="lead" style="margin:14px auto 0">${E([k, 'text'], x.text)}</p>` : ''}
  <div class="pz-row" style="--n:${Math.max(1, bx.length + (ED() && bx.length < 8 ? 1 : 0))}">${bx.map((b, i) => `<div class="pz-box ${i === 0 ? 'first' : ''} ${b.image ? 'has-img' : ''}">${b.image ? `<img class="pz-bg" src="${esc(safeUrl(b.image))}" alt="" loading="lazy">` : ''}${ED() ? `<button type="button" class="pz-del" data-zdel="${i}" aria-label="Remove this box">✕</button>${EI([k, 'boxes', i, 'image'], b.image ? 'Change photo' : 'Add a photo')}${b.image ? `<button type="button" class="pz-noimg" data-znoimg="${i}">Remove photo</button>` : ''}` : ''}<span class="pz-name">${E([k, 'boxes', i, 'label'], b.label)}</span><b>${E([k, 'boxes', i, 'amount'], b.amount)}</b>${b.note || ED() ? `<small>${E([k, 'boxes', i, 'note'], b.note)}</small>` : ''}</div>`).join('')}${ED() && bx.length < 8 ? `<button type="button" class="pz-box pz-add" data-zadd>＋<br>Add a box</button>` : ''}</div>`);
}
function playerMedia(p) {
  if (p.photo) return `<img src="${esc(safeUrl(p.photo))}" alt="${esc(p.name)}" loading="lazy">`;
  const y = ytId(p.video); if (y) return `<img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt="${esc(p.name)}" loading="lazy">`;
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(p.video || '')) return `<video src="${esc(safeUrl(p.video))}#t=0.5" muted playsinline preload="metadata"></video>`;
  return `<div class="ph">${esc((p.name || 'BP').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'BP')}</div>`;
}
function players(x, k) {
  const it = x.items || []; const ed = ED();
  const card = (p, i) => ed
    ? `<div class="player edit">${playerMedia(p)}${p.video ? '<span class="pv">▶</span>' : ''}<div class="cap"><b>${E([k, 'items', i, 'name'], p.name)}</b><span>${E([k, 'items', i, 'tagline'], p.tagline)}</span></div>
       <div class="ptools"><button type="button" data-pm="photo" data-i="${i}">📷 Photo</button><button type="button" data-pm="video" data-i="${i}">🎬 Video</button>${p.photo || p.video ? `<button type="button" data-pm="clear" data-i="${i}">✖ Remove media</button>` : ''}
       <span class="prow"><button type="button" data-pmv="-1" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move left">←</button><button type="button" data-pmv="1" data-i="${i}" ${i < it.length - 1 ? '' : 'disabled'} aria-label="Move right">→</button><button type="button" class="del" data-pdel="${i}">🗑 Delete</button></span></div></div>`
    : `<button class="player" data-player="${i}">${playerMedia(p)}${p.video ? '<span class="pv">▶</span>' : ''}<div class="cap"><b>${esc(p.name)}</b><span>${esc(p.tagline || '')}</span></div></button>`;
  const add = ed ? `<button type="button" class="player add" data-padd>＋<span>Add a player</span></button>` : '';
  return sec(k, '', `${head(x, false, k)}${x.intro || ed ? `<p class="lead pre" style="margin-top:14px">${E([k, 'intro'], x.intro)}</p>` : ''}${it.length || ed ? `<div class="players">${it.map(card).join('')}${add}</div>` : `<div class="empty">${E([k, 'empty'], x.empty)}</div>`}`);
}
function cImg(c) { if (c.image) return safeUrl(c.image); const y = ytId(c.video); return y ? `https://i.ytimg.com/vi/${y}/hqdefault.jpg` : ''; }
function schedule(x, k) {
  const it = x.items || []; const ed = ED();
  const card = (c, i) => { const vid = c.kind === 'video'; const im = cImg(c);
    const media = im ? `<img src="${esc(im)}" alt="" loading="lazy">` : vid && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(c.video || '') ? `<video src="${esc(safeUrl(c.video))}#t=0.5" muted playsinline preload="metadata"></video>` : `<div class="c-ph">${vid ? '▶' : '✦'}</div>`;
    const tag = ed ? 'div' : 'button';
    return `<${tag} class="citem ${vid ? 'vid-p' : 'txt-p'} ${ed ? 'edit' : ''}" ${ed ? '' : `data-citem="${i}"`}><div class="c-media">${media}${vid ? '<span class="c-play">▶</span>' : ''}<span class="c-kind">${vid ? 'Video' : 'Post'}</span></div>
      <div class="c-body"><h3>${E([k, 'items', i, 'title'], c.title)}</h3>${c.text || ed ? `<p class="pre">${E([k, 'items', i, 'text'], c.text)}</p>` : ''}</div>
      ${ed ? `<div class="ptools"><button type="button" data-cm="image" data-i="${i}">🖼 ${vid ? 'Cover image' : 'Photo'}</button>${vid ? `<button type="button" data-cm="video" data-i="${i}">🎬 Video link</button>` : ''}${c.image ? `<button type="button" data-cm="clear" data-i="${i}">✖ Remove image</button>` : ''}
        <span class="prow"><button type="button" data-cmv="-1" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move earlier">←</button><button type="button" data-cmv="1" data-i="${i}" ${i < it.length - 1 ? '' : 'disabled'} aria-label="Move later">→</button><button type="button" class="del" data-cdel="${i}">🗑 Delete</button></span></div>` : ''}</${tag}>`; };
  const adds = ed ? `<div class="c-adds"><button type="button" class="btn gold" data-cadd="video">＋ Add an episode</button><button type="button" class="btn" data-cadd="post">＋ Add a text post</button><button type="button" class="btn ig-btn" data-igset>📸 ${x.ig_feed ? 'Instagram is connected' : 'Connect Instagram'}</button></div>` : '';
  const ig = !ed && x.ig_feed ? (S.igPosts || []).slice(0, Math.max(1, Math.min(+x.ig_count || 6, 24))) : [];
  const igCard = (g, i) => { const th = safeUrl(g.sizes?.medium?.mediaUrl || g.thumbnailUrl || g.mediaUrl || ''); const v = g.mediaType === 'VIDEO';
    return `<button class="citem ig-p ${v ? 'vid-p' : 'txt-p'}" data-igpost="${i}"><div class="c-media">${th ? `<img src="${esc(th)}" alt="${esc(g.altText || '')}" loading="lazy">` : '<div class="c-ph">📸</div>'}${v ? '<span class="c-play">▶</span>' : ''}<span class="c-kind">Instagram</span></div>
      <div class="c-body">${g.prunedCaption || g.caption ? `<p class="pre ig-cap">${esc((g.prunedCaption || g.caption).slice(0, 160))}</p>` : ''}${isNaN(new Date(g.timestamp)) ? '' : `<small class="muted">${esc(new Date(g.timestamp).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' }))}</small>`}</div></button>`; };
  const all = ig.map(igCard).concat(it.map(card));
  return sec(k, 'alt', `${head(x, false, k)}${adds}${all.length ? `<div class="cgrid">${all.join('')}</div>` : `<div class="empty">${E([k, 'empty'], x.empty)}</div>`}`);
}
function watch(x, k) {
  const it = x.items || []; const cats = [...new Set(it.map(v => (v.category || '').trim()).filter(Boolean))];
  if (!it.length) return sec(k, 'dark', `${head(x, true, k)}<div class="empty light">${E([k, 'empty'], x.empty)}</div>`);
  const [f, ...rest] = it;
  const card = (v, i, cls) => `<button class="vid ${cls}" data-vid="${i}" data-c="${esc((v.category || '').trim())}">${thumbOf(v) ? `<img src="${esc(safeUrl(thumbOf(v)))}" alt="" loading="lazy">` : ''}<div class="play">▶</div><div class="t">${v.category ? `<small>${esc(v.category)}</small>` : ''}${esc(v.title)}</div></button>`;
  return sec(k, 'dark', `<div class="row-head">${head(x, true, k)}${x.intro || ED() ? `<p class="lead" style="max-width:520px;opacity:.85">${E([k, 'intro'], x.intro)}</p>` : ''}</div>
  ${cats.length ? `<div class="chips vchips"><button class="chip on" data-cat="">All</button>${cats.map(c => `<button class="chip" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
  <div class="vwrap">${card(f, 0, 'feat')}${rest.length ? `<div class="vids">${rest.map((v, i) => card(v, i + 1, '')).join('')}</div>` : ''}</div>`);
}
function gallery(x, k) { const it = x.items || []; return it.length ? sec(k, 'alt', `${head(x, false, k)}<div class="gal">${it.map((g, i) => `<button data-gal="${i}"><img src="${esc(safeUrl(g.image))}" alt="${esc(g.caption || '')}" loading="lazy"></button>`).join('')}</div>`) : ''; }
function sponsors(x, k) { const it = x.items || []; return it.length ? sec(k, '', `<div class="center">${head(x, false, k)}</div><div class="sponsors">${it.map(s => `<a ${safeUrl(s.url) ? `href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener"` : ''} title="${esc(s.name)}">${s.logo ? `<img src="${esc(safeUrl(s.logo))}" alt="${esc(s.name)}">` : `<b>${esc(s.name)}</b>`}</a>`).join('')}</div>`) : ''; }
function faq(x, k) { return sec(k, 'alt', `${head(x, false, k)}<div class="faq">${(x.items || []).map((q, n) => `<details ${ED() ? 'open' : ''}><summary>${E([k, 'items', n, 'q'], q.q)}</summary><p>${E([k, 'items', n, 'a'], q.a)}</p></details>`).join('')}</div>`); }
function members_teaser(x, k) { return sec(k, 'cta', `<div class="cta-card"><div>${head(x, true, k)}<p class="lead">${E([k, 'text'], x.text)}</p></div><div class="cta-act"><a class="btn gold" href="${S.session ? '#members' : '#join'}">${E([k, 'button'], x.button)}</a>${S.session ? '' : '<a class="btn glass" href="#account">Sign in</a>'}</div></div>`); }
function contact(x, k) {
  const l = []; if (x.email) l.push(`<a class="btn" href="mailto:${esc(x.email)}">✉ ${esc(x.email)}</a>`);
  const soc = (u, n, base, host) => { const url = socialUrl(u, base, host); if (url) l.push(`<a class="btn ghost" style="color:var(--p)" href="${esc(url)}" target="_blank" rel="noopener">${n}</a>`); };
  soc(x.instagram, 'Instagram', 'https://instagram.com/', /^(www\.)?instagram\.com\//i); soc(x.tiktok, 'TikTok', 'https://tiktok.com/@', /^(www\.|vm\.)?tiktok\.com\//i); soc(x.youtube, 'YouTube', 'https://youtube.com/@', /^(www\.|m\.)?(youtube\.com|youtu\.be)\//i);
  return sec(k, '', `${head(x, false, k)}<p class="lead pre" style="margin-top:14px">${E([k, 'text'], x.text)}</p><div class="socials">${l.join('')}</div>`);
}
function bindMainInteractions() {
  const C = S.content;
  $$('[data-cat]').forEach(b => b.onclick = () => { $$('[data-cat]').forEach(x => x.classList.toggle('on', x === b)); $$('.vwrap .vid').forEach(v => v.hidden = !!b.dataset.cat && v.dataset.c !== b.dataset.cat); });
  $$('[data-car]').forEach(b => b.onclick = () => { const c = $('#car'); c.scrollBy({ left: +b.dataset.car * ((c.querySelector('.ev')?.offsetWidth || 380) + 20), behavior: 'smooth' }); });
  $$('[data-herovid]').forEach(b => b.onclick = e => { e.preventDefault(); track('play', 'Banner video'); modal(embedHtml(C.hero.video)); });
  $$('[data-player]').forEach(b => b.onclick = () => { const p = C.players.items[+b.dataset.player]; if (p.video) track('play', 'Player: ' + (p.name || '')); const ig = igHandle(p.instagram);
    modal(`<div class="grid2" style="gap:24px;align-items:start">${p.video ? `<div>${embedHtml(p.video)}</div>` : p.photo ? `<img class="img-r" style="aspect-ratio:3/4" src="${esc(safeUrl(p.photo))}" alt="">` : ''}<div><span class="eyebrow">${esc(p.tagline || '')}</span><h2 style="color:var(--p)">${esc(p.name)}</h2>
    ${p.country ? `<p class="muted">${esc(p.country)}</p>` : ''}<p class="pre">${esc(p.bio || '')}</p>${ig ? `<a class="btn" href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener">@${esc(ig)} on Instagram</a>` : ''}</div></div>`); });
  $$('[data-vid]').forEach(b => b.onclick = () => { const v = C.watch.items[+b.dataset.vid]; track('play', 'Episode: ' + (v.title || 'untitled')); modal(`<h3 class="h" style="font-size:26px;color:var(--p);margin-bottom:12px">${esc(v.title)}</h3>${embedHtml(v.url)}${v.description ? `<p class="pre">${esc(v.description)}</p>` : ''}`); });
  if (C.schedule.ig_feed && !S.igLoading && !S.igPosts && !ED() && route() === 'home' && !showLanding()) loadIg(C.schedule.ig_feed);
  $$('[data-igpost]').forEach(b => b.onclick = () => { const g = (S.igPosts || [])[+b.dataset.igpost]; if (!g) return; const v = g.mediaType === 'VIDEO'; if (v) track('play', 'Instagram: ' + (g.prunedCaption || g.caption || 'video').slice(0, 60));
    const big = safeUrl(g.sizes?.large?.mediaUrl || g.mediaUrl || g.thumbnailUrl || '');
    modal(`${v && g.mediaUrl ? `<video src="${esc(safeUrl(g.mediaUrl))}" ${g.thumbnailUrl ? `poster="${esc(safeUrl(g.thumbnailUrl))}"` : ''} controls autoplay playsinline style="width:100%;max-height:70vh;border-radius:14px;background:#000"></video>` : big ? `<img src="${esc(big)}" alt="${esc(g.altText || '')}" style="width:100%;max-height:70vh;object-fit:contain;border-radius:14px">` : ''}
      ${g.caption ? `<p class="pre" style="margin:14px 0">${esc(g.caption)}</p>` : ''}<a class="btn" href="${esc(safeUrl(g.permalink))}" target="_blank" rel="noopener">View on Instagram</a>`); });
  $$('[data-citem]').forEach(b => b.onclick = () => { const c = C.schedule.items[+b.dataset.citem]; const im = cImg(c); if (c.kind === 'video') track('play', 'Content: ' + (c.title || 'untitled'));
    modal(`${c.kind === 'video' && c.video ? embedHtml(c.video) : im ? `<img src="${esc(im)}" style="border-radius:14px;width:100%;max-height:60vh;object-fit:cover" alt="">` : ''}<h3 class="h" style="font-size:30px;color:var(--p);margin:18px 0 8px">${esc(c.title)}</h3>${c.text ? `<p class="pre" style="font-size:16px;line-height:1.7">${esc(c.text)}</p>` : ''}`); });
  $$('[data-gal]').forEach(b => b.onclick = () => { const g = C.gallery.items[+b.dataset.gal]; modal(`<img src="${esc(safeUrl(g.image))}" style="border-radius:12px;margin:0 auto" alt="">${g.caption ? `<p class="center">${esc(g.caption)}</p>` : ''}`); });
}

/* ---------- auth ---------- */
const G_ICON = '<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
function authPage(title, intro) {
  const A = S.content.account;
  return `<div class="page"><div class="wrap"><div class="auth"><h2>${esc(title || A.title)}</h2><p class="muted">${esc(intro || A.intro)}</p>${authForm()}</div></div></div>`;
}
function authForm(join) {
  return `<button class="gbtn" id="g-btn">${G_ICON} ${join ? 'Continue' : 'Sign in'} with Google</button><div class="or">or with your email</div>
  <div class="tabs"><button class="${join ? '' : 'on'}" data-mode="in">Sign in</button><button class="${join ? 'on' : ''}" data-mode="up">Create account</button></div>
  <form id="auth-form" novalidate><div id="step-email"><div class="fld" id="name-f" hidden><label>Your name</label><input name="name" autocomplete="name" maxlength="80"></div>
  <div class="fld"><label>Email</label><input name="email" type="email" required autocomplete="email" inputmode="email"></div>
  <p class="muted" style="font-size:13px;margin:-4px 0 12px">No password needed. We’ll email you a sign-in code.</p></div>
  <div id="step-code" hidden><p style="margin:0 0 12px">We sent a code to <b id="code-to"></b>. Type it below. (Check spam too.)</p>
  <div class="fld"><label>Code from the email</label><input name="code" class="otp-in" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="10" placeholder="123456"></div></div>
  <div id="auth-msg"></div><button class="btn" style="width:100%" type="submit" id="auth-sub">Email me a code</button></form>
  <p class="center" id="code-links" style="font-size:14px;margin-top:14px" hidden><button class="linkb" id="resend">Send a new code</button> · <button class="linkb" id="change-email">Use a different email</button></p>`;
}
function bindAuth() {
  let mode = $('[data-mode=up].on') ? 'up' : 'in', step = 'email', email = '', wait = 0, timer = null;
  const form = $('#auth-form'); const msg = (t, k = 'err') => $('#auth-msg').innerHTML = t ? `<div class="msg ${k}">${esc(t)}</div>` : '';
  const back = ['home', 'join'].includes(route()) ? 'members' : route();
  const sub = $('#auth-sub');
  $('#g-btn').onclick = async () => { localStorage.setItem('bp_after', back === 'account' ? '' : back);
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/' } });
    if (error) msg(/provider is not enabled/i.test(error.message) ? 'Google sign-in isn’t switched on yet. Use email for now.' : error.message); };
  const show = () => {
    $('#step-email').hidden = step !== 'email'; $('#step-code').hidden = step !== 'code'; $('#code-links').hidden = step !== 'code';
    form.previousElementSibling.hidden = step !== 'email';
    const gb = $('#g-btn'); if (gb) { gb.hidden = step !== 'email'; if (gb.nextElementSibling) gb.nextElementSibling.hidden = step !== 'email'; }
    $('#name-f').hidden = mode !== 'up';
    sub.textContent = step === 'code' ? 'Sign me in' : 'Email me a code';
  };
  const tick = () => { const r = $('#resend'); if (!r) return clearInterval(timer); if (wait > 0) { r.disabled = true; r.textContent = `Send a new code (${wait}s)`; wait--; } else { r.disabled = false; r.textContent = 'Send a new code'; clearInterval(timer); } };
  const startWait = () => { wait = 60; clearInterval(timer); tick(); timer = setInterval(tick, 1000); };
  const friendly = m => /rate limit|security purposes|only request this after/i.test(m) ? 'Please wait a minute before asking for another code.'
    : /signups not allowed|user not found/i.test(m) ? 'There’s no account with this email yet. Tap “Create account” above to make one.'
    : /invalid email|unable to validate email/i.test(m) ? 'That email address doesn’t look right.'
    : /sending|smtp|mail/i.test(m) || /fetch|network/i.test(m) ? 'We couldn’t send the email just now. Please try again in a minute.' : m;
  const sendCode = async () => {
    const opts = { shouldCreateUser: mode === 'up', emailRedirectTo: location.origin + '/' };
    if (mode === 'up') opts.data = { full_name: form.name.value.trim() };
    const { error } = await sb.auth.signInWithOtp({ email, options: opts });
    if (error) { msg(friendly(error.message)); return false; }
    return true;
  };
  $$('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; $$('[data-mode]').forEach(x => x.classList.toggle('on', x === b)); msg(''); show(); });
  form.onsubmit = async e => {
    e.preventDefault(); sub.disabled = true;
    try {
      if (step === 'email') {
        email = form.email.value.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return msg('Please type your email address.');
        if (mode === 'up' && !form.name.value.trim()) return msg('Please type your name.');
        localStorage.setItem('bp_after', back === 'account' ? '' : back);
        if (!(await sendCode())) return;
        step = 'code'; $('#code-to').textContent = email; msg(''); show(); startWait(); form.code.value = ''; form.code.focus();
      } else {
        const token = form.code.value.replace(/\D/g, '');
        if (token.length < 6) return msg('Type the code from the email (6 digits or more).');
        const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
        if (error) return msg(/expired|invalid/i.test(error.message) ? 'That code is wrong or has expired. Check the newest email, or send a new code.' : friendly(error.message));
        toast('You’re signed in');
      }
    } finally { sub.disabled = false; }
  };
  form.code.oninput = () => { const v = form.code.value.replace(/\D/g, ''); if (v !== form.code.value) form.code.value = v; };
  $('#resend').onclick = async () => { if (wait > 0) return; $('#resend').disabled = true; if (await sendCode()) { msg('A new code is on its way.', 'ok'); startWait(); } else $('#resend').disabled = false; };
  $('#change-email').onclick = () => { step = 'email'; clearInterval(timer); msg(''); show(); form.email.focus(); };
  show();
}
function resetPage() { return `<div class="page"><div class="wrap"><div class="auth"><h2>No passwords any more</h2><p>We now sign you in with a code sent to your email.</p><a class="btn" style="width:100%" href="#account">Sign in with a code</a></div></div></div>`; }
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
  return `<div class="page"><div class="wrap">${memberTabs('members')}<div class="lock"><span class="eyebrow">Members only</span><h2 style="color:var(--p)">${esc(M.title)}</h2></div><div class="posts" id="posts"><p class="center muted">Loading…</p></div></div></div>${footer()}`;
}
function memberTabs(on) {
  const L = S.lounge || LOUNGE;
  return `<nav class="mtabs" aria-label="Members area">${[['members', '📰 Feed'], ['vote', '🗳️ ' + (S.content.vote?.title || 'Fan Vote')], ['lounge', '🌶️ ' + (L.title || 'After Dark')], ['shop', '🛍️ Shop']].map(([k, l]) => `<a href="#${k}" class="${on === k ? 'on' : ''}">${esc(l)}</a>`).join('')}</nav>`;
}
function votePage() {
  const V = S.content.vote;
  return `<div class="page"><div class="wrap">${S.session && isMember() ? memberTabs('vote') : ''}<div class="lock"><span class="eyebrow">${esc(V.eyebrow)}</span><h2 class="big">${esc(V.title)}</h2><p class="lead" style="margin:12px auto 0">${esc(V.intro)}</p>
   ${S.session && isMember() ? '' : `<div class="note-cta"><span>${esc(S.session ? S.content.members.pending : V.signin)}</span>${S.session ? '' : '<a class="btn gold sm" href="#join">Join free</a><a class="btn sm ghost" style="color:var(--p)" href="#account">Sign in</a>'}</div>`}</div>
   <div class="polls" id="polls"><p class="center muted">Loading…</p></div></div></div>${footer()}`;
}
const LOUNGE = { title: 'After Dark', eyebrow: 'Members only · 21+', intro: 'The cheeky side of the club. Vote on the looks, spin for a dare, and keep it between us.',
  warning: 'Heads up: this page is a little cheeky. It’s for members aged 21 and over.', wheel_title: 'Spin the dare', wheel_button: 'Spin',
  dares: ['Post your best courtside pose', 'Wear your boldest swimwear to the next game', 'Blow a kiss to the camera on your next point', 'Tell us your celebrity crush', 'Rate your own serve out of 10, honestly', 'Send a cheeky selfie to the group chat', 'Do a victory dance after your next rally', 'Pick a player you’d want as your doubles partner tonight'],
  polls_title: 'Hot or not', polls_empty: 'New cheeky polls drop soon.', gallery_title: 'Exclusive drops', gallery: [] };
function loungePage() {
  if (!S.session || !isMember()) return membersPage(false);
  if (!localStorage.getItem('bp_21')) { const L = S.lounge || LOUNGE; return `<div class="page"><div class="wrap">${memberTabs('lounge')}<div class="lock gate"><div class="ic">🌶️</div><h2 style="color:var(--p)">${esc(L.title)}</h2><p class="lead" style="margin:12px auto 24px">${esc(L.warning)}</p><button class="btn gold" id="ok21">I’m 21+, let me in</button> <a class="btn ghost" style="color:var(--p)" href="#members">Back to the feed</a></div></div></div>`; }
  return `<div class="page dark-page"><div class="wrap">${memberTabs('lounge')}<div id="lounge"><p class="center muted">Loading…</p></div></div></div>${footer()}`;
}
/* shop: everyone can browse; members buy, and guests can buy items marked for guests */
const SHOP = { title: 'The Shop', intro: 'Official Bikini Pickleball drops. Some pieces are members only.', empty: 'The first drop is coming soon.', products: [] };
function shopPage() { return `<div class="page"><div class="wrap">${S.session && isMember() ? memberTabs('shop') : ''}<div id="shop"><p class="center muted">Loading…</p></div></div></div>${cartFab()}${footer()}`; }
const cartGet = () => { try { return JSON.parse(localStorage.getItem('bp_cart') || '[]'); } catch (e) { return []; } };
const cartSet = c => { localStorage.setItem('bp_cart', JSON.stringify(c.slice(0, 30))); const f = $('#cart-fab'); if (f) { const n = c.reduce((a, b) => a + b.qty, 0); f.hidden = !n; f.querySelector('b').textContent = n; } };
function cartFab() { const n = cartGet().reduce((a, b) => a + b.qty, 0); return `<button type="button" class="cart-fab" id="cart-fab" ${n ? '' : 'hidden'}>🛒 Cart <b>${n}</b></button>`; }
const priceNum = p => { const n = parseFloat(String(p || '').replace(/[^0-9.]/g, '')); return isNaN(n) ? 0 : n; };
const priceCur = p => (String(p || '').replace(/[0-9.,\s]/g, '').trim() || 'SGD');
async function loadShop() {
  const { data } = await sb.from('site_content').select('data').eq('id', 'shop').maybeSingle();
  S.shop = { ...SHOP, ...(data?.data || {}) }; S.shEdit = false; drawShop();
  const f = $('#cart-fab'); if (f) f.onclick = cartModal;
}
function canBuy(p) { return !!p.guest || (S.session && isMember()); }
async function drawShop() {
  const box = $('#shop'); if (!box) return; const P = S.shop; const ed = S.shEdit && isAdmin(); const items = ed ? S.shDraft : (P.products || []);
  const src = x => x && /^https?:/.test(x) ? safeUrl(x) : '';
  const ce = (i, f, v, ph) => ed ? `<span class="sh-ed" contenteditable="true" data-shf="${f}" data-i="${i}" data-ph="${esc(ph)}">${esc(v || '')}</span>` : esc(v || '');
  const action = (p, i) => p.sold_out ? '<button class="btn sm" disabled>Sold out</button>'
    : canBuy(p) ? `${(p.options || '').trim() ? `<select class="sh-opt" data-opt="${i}">${p.options.split(',').map(o => o.trim()).filter(Boolean).map(o => `<option>${esc(o)}</option>`).join('')}</select>` : ''}<button type="button" class="btn gold sm" data-shadd="${i}">＋ Add to cart</button>`
    : `<a class="btn sm" href="#join">🔒 Members only · Join to buy</a>`;
  const card = (p, i) => `<article class="sh-item ${p.sold_out ? 'sold' : ''}">
    <div class="sh-m">${src(p.image) ? `<img src="${esc(src(p.image))}" alt="" loading="lazy">` : '<div class="sh-ph">🛍️</div>'}${p.sold_out ? '<span class="sh-badge">Sold out</span>' : !p.guest ? '<span class="sh-badge mo">Members only</span>' : ''}
     ${ed ? `<div class="lg-tools"><button type="button" data-shmv="-1" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move earlier">←</button><button type="button" data-shmv="1" data-i="${i}" ${i < items.length - 1 ? '' : 'disabled'} aria-label="Move later">→</button><button type="button" data-shimg="${i}">📷 Photo</button><button type="button" data-shset="${i}">⚙ Options</button><button type="button" class="del" data-shdel="${i}" aria-label="Delete">✕</button></div>` : ''}</div>
    <div class="sh-b"><h3>${ce(i, 'name', p.name, 'Product name')}</h3><b class="sh-price">${ce(i, 'price', p.price, 'Price, e.g. SGD 45')}</b>
     ${p.desc || ed ? `<p class="sh-desc">${ce(i, 'desc', p.desc, 'A short description')}</p>` : ''}
     ${ed ? `<label class="sh-tog"><input type="checkbox" data-shguest="${i}" ${p.guest ? 'checked' : ''}> Anyone can buy (no account needed)</label><small class="muted">${p.options ? 'Options: ' + esc(p.options) : 'No size options'}${p.sold_out ? ' · Sold out' : ''}</small>` : `<div class="sh-act">${action(p, i)}</div>`}</div></article>`;
  const bar = isAdmin() ? (ed ? `<div class="lg-bar"><span>✏️ Editing the shop. Click any words to change them.</span><button type="button" class="btn gold sm" id="sh-add">＋ Add a product</button><button type="button" class="btn sm" id="sh-save">💾 Save</button><button type="button" class="btn ghost sm" id="sh-cancel">Cancel</button></div>`
    : `<div class="lg-bar"><button type="button" class="btn gold sm" id="sh-edit">✏️ Edit the shop</button></div>`) : '';
  box.innerHTML = `${bar}<div class="lock" style="padding-top:10px"><h2 class="big" style="color:var(--p)">${ed ? `<span class="sh-ed" contenteditable="true" data-shtop="title">${esc(P.title)}</span>` : esc(P.title)}</h2><p class="lead" style="margin:10px auto 0">${ed ? `<span class="sh-ed" contenteditable="true" data-shtop="intro">${esc(P.intro)}</span>` : esc(P.intro)}</p>
   ${!ed && !(S.session && isMember()) && items.some(p => !p.guest) ? `<p class="sh-note">🔒 Members-only pieces need a free Members’ Club account. <a href="#join">Join</a> or <a href="#account">sign in</a>.</p>` : ''}</div>
   ${items.length ? `<div class="sh-grid">${items.map(card).join('')}</div>` : `<div class="empty">${ed ? 'No products yet. Press ＋ Add a product.' : esc(P.empty)}</div>`}
   <section id="sh-mine"></section>`;
  if (!ed) drawMyOrders();
  const eb = $('#sh-edit'); if (eb) eb.onclick = () => { S.shDraft = clone(P.products || []); S.shTop = { title: P.title, intro: P.intro }; S.shEdit = true; drawShop(); };
  $$('[data-shadd]', box).forEach(b => b.onclick = () => { const i = +b.dataset.shadd, p = items[i]; const opt = $(`[data-opt="${i}"]`, box)?.value || '';
    const c = cartGet(); const ex = c.find(x => x.id === p.id && x.option === opt); if (ex) ex.qty = Math.min(20, ex.qty + 1); else c.push({ id: p.id, option: opt, qty: 1 }); cartSet(c);
    b.textContent = '✓ Added'; setTimeout(() => { b.textContent = '＋ Add to cart'; }, 1200); toast(`Added ${p.name}${opt ? ' (' + opt + ')' : ''} to your cart`); });
  if (!ed) return;
  const D = S.shDraft; const keep = () => { $$('[data-shf]', box).forEach(c => { D[+c.dataset.i][c.dataset.shf] = c.textContent.trim().slice(0, c.dataset.shf === 'desc' ? 600 : 120); }); $$('[data-shtop]', box).forEach(c => { S.shTop[c.dataset.shtop] = c.textContent.trim().slice(0, 300); }); $$('[data-shguest]', box).forEach(c => { D[+c.dataset.shguest].guest = c.checked; }); };
  $$('.sh-ed', box).forEach(c => { c.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); }); c.addEventListener('keydown', e => { if (e.key === 'Enter' && c.dataset.shf !== 'desc') { e.preventDefault(); c.blur(); } }); });
  $('#sh-add').onclick = () => { keep(); D.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: 'New product', price: 'SGD 0', desc: '', options: '', image: '', sold_out: false, guest: false }); drawShop(); };
  $$('[data-shmv]', box).forEach(b => b.onclick = () => { keep(); const i = +b.dataset.i, j = i + +b.dataset.shmv; [D[i], D[j]] = [D[j], D[i]]; drawShop(); });
  $$('[data-shdel]', box).forEach(b => b.onclick = () => { keep(); if (!window.confirm(`Remove ${D[+b.dataset.shdel].name || 'this product'}?`)) return; D.splice(+b.dataset.shdel, 1); drawShop(); });
  $$('[data-shimg]', box).forEach(b => b.onclick = () => { keep(); const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = async () => { const file = f.files[0]; if (!file) return; const url = await uploadPublic(file); if (url) { D[+b.dataset.shimg].image = url; drawShop(); } }; f.click(); });
  $$('[data-shset]', box).forEach(b => b.onclick = () => { keep(); const p = D[+b.dataset.shset];
    modal(`<h3 class="h" style="font-size:26px;color:var(--p);margin-bottom:12px">${esc(p.name)}</h3>
     <div class="fld"><label>Sizes or colours (separate with commas, leave empty if none)</label><input id="sh-o" value="${esc(p.options || '')}" placeholder="S, M, L"></div>
     <label class="chk"><input type="checkbox" id="sh-g" ${p.guest ? 'checked' : ''}> Anyone can buy this, no account needed</label>
     <label class="chk"><input type="checkbox" id="sh-s" ${p.sold_out ? 'checked' : ''}> Sold out</label>
     <div style="display:flex;gap:10px;margin-top:12px"><button type="button" class="btn gold" id="sh-ok">✔ Done</button><button type="button" class="btn ghost" data-close>Cancel</button></div>`);
    $('#sh-ok').onclick = () => { p.options = $('#sh-o').value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 20).join(', '); p.guest = $('#sh-g').checked; p.sold_out = $('#sh-s').checked; closeModal(); drawShop(); }; });
  $('#sh-cancel').onclick = () => { S.shEdit = false; drawShop(); };
  $('#sh-save').onclick = async () => { keep(); const d = { ...(S.shop || {}), title: S.shTop.title || SHOP.title, intro: S.shTop.intro, products: D };
    const { error } = await sb.from('site_content').upsert({ id: 'shop', data: d }); if (error) return toast('Could not save: ' + error.message, true);
    S.shop = { ...SHOP, ...d }; S.shEdit = false; toast('✅ Saved! The shop is updated.'); drawShop(); };
}
function cartModal() {
  const P = (S.shop && S.shop.products) || []; let c = cartGet().filter(x => P.some(p => p.id === x.id && !p.sold_out)); cartSet(c);
  const line = (x, i) => { const p = P.find(p => p.id === x.id); return `<div class="ct-row"><div><b>${esc(p.name)}</b>${x.option ? ` <span class="muted">(${esc(x.option)})</span>` : ''}<div class="muted">${esc(p.price || '')}${canBuy(p) ? '' : ' · <span style="color:#b3261e">Members only</span>'}</div></div>
    <div class="ct-q"><button type="button" data-cq="-1" data-i="${i}" aria-label="One less">−</button><span>${x.qty}</span><button type="button" data-cq="1" data-i="${i}" aria-label="One more">+</button><button type="button" class="ct-x" data-cx="${i}" aria-label="Remove">✕</button></div></div>`; };
  const total = c.reduce((a, x) => { const p = P.find(p => p.id === x.id); return a + priceNum(p.price) * x.qty; }, 0); const cur = c.length ? priceCur(P.find(p => p.id === c[0].id).price) : 'SGD';
  const blocked = c.some(x => !canBuy(P.find(p => p.id === x.id))); const guest = !S.session;
  modal(`<h3 class="h" style="font-size:28px;color:var(--p);margin-bottom:10px">🛒 Your cart</h3>
   ${c.length ? `${c.map(line).join('')}<div class="ct-tot"><span>Total</span><b>${esc(cur)} ${total.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</b></div>
   ${blocked ? `<div class="msg err">${S.session ? 'Some items are for members only, and your membership is still waiting for approval. Remove them to check out the rest.' : 'Some items are for members only. <a href="#join" data-close>Join</a> or <a href="#account" data-close>sign in</a> to buy them, or remove them to check out as a guest.'}</div>` : `
   ${guest ? `<div class="fld"><label>Your name</label><input id="ck-n" maxlength="120" autocomplete="name"></div><div class="fld"><label>Your email (so we can reach you)</label><input id="ck-e" type="email" maxlength="254" autocomplete="email"></div>` : ''}
   <div class="fld"><label>Anything we should know? (optional)</label><textarea id="ck-note" rows="2" maxlength="500"></textarea></div>
   <button type="button" class="btn gold" id="ck-go" style="width:100%">Place order</button><p class="muted" style="font-size:12px;margin-top:8px">Nothing is charged now. We’ll email you how to pay and when it ships.</p>`}`
   : '<p class="muted">Your cart is empty.</p>'}`);
  $$('[data-cq]').forEach(b => b.onclick = () => { const i = +b.dataset.i; c[i].qty = Math.max(1, Math.min(20, c[i].qty + +b.dataset.cq)); cartSet(c); cartModal(); });
  $$('[data-cx]').forEach(b => b.onclick = () => { c.splice(+b.dataset.cx, 1); cartSet(c); cartModal(); });
  const go = $('#ck-go'); if (go) go.onclick = async () => { const em = $('#ck-e')?.value.trim(); if (guest && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em || '')) return toast('Please add your email so we can reach you.', true);
    go.disabled = true; go.textContent = 'Placing order…';
    const { data, error } = await sb.rpc('place_order', { p_items: c.map(x => ({ id: x.id, option: x.option, qty: x.qty })), p_name: $('#ck-n')?.value.trim() || null, p_email: em || null, p_note: $('#ck-note').value.trim() || null });
    if (error) { go.disabled = false; go.textContent = 'Place order'; const m = error.message || ''; const map = { members_only: 'Some items are for members only.', sold_out: 'Something in your cart just sold out.', unknown_product: 'Something in your cart is no longer available.', invalid_email: 'Please check your email.', too_many_orders: 'Too many orders in a short time. Please try again later.' };
      return toast(Object.entries(map).find(([k]) => m.includes(k))?.[1] || 'Could not place the order. Please try again.', true); }
    track('play', 'Shop order (' + c.length + ' items)'); cartSet([]); modal(`<div class="done" style="text-align:center"><div class="big">🎉</div><h3>Order placed!</h3><p>Your order number is <b>#${esc(data)}</b>. We’ll email you how to pay and when it ships.</p><button type="button" class="btn gold" data-close>Keep shopping</button></div>`); drawMyOrders(); };
}
async function drawMyOrders() {
  const box = $('#sh-mine'); if (!box || !S.session) return;
  const { data } = await sb.from('shop_orders').select('*').eq('user_id', S.session.user.id).order('created_at', { ascending: false }).limit(20);
  if (!data || !data.length) { box.innerHTML = ''; return; }
  const st = { new: 'Received', awaiting_payment: 'Waiting for payment', paid: 'Paid', sent: 'On its way', cancelled: 'Cancelled' };
  const desc = o => (o.items && o.items.length ? o.items : [{ name: o.product_name, option: o.option, qty: o.qty }]).map(i => `${esc(i.name)}${i.option ? ` (${esc(i.option)})` : ''} × ${i.qty}`).join('<br>');
  box.innerHTML = `<h3 class="sub-h" style="color:var(--p)">My orders</h3><div class="tscroll"><table class="t"><tr><th>#</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th></tr>${data.map(o => `<tr><td>${o.id}</td><td>${desc(o)}</td><td>${esc(o.total || o.price || '')}</td><td>${esc(st[o.status] || o.status)}</td><td>${esc(fmtDate(o.created_at))}</td></tr>`).join('')}</table></div>`;
}
async function tabOrders(m) {
  m.innerHTML = '<h2>🛍️ Shop orders</h2><p class="muted">Loading…</p>';
  const { data, error } = await sb.from('shop_orders').select('*').order('created_at', { ascending: false }).limit(500);
  if (error) { m.innerHTML = `<h2>🛍️ Shop orders</h2><div class="msg err">The shop isn’t switched on yet (${esc(error.message)}).</div>`; return; }
  const st = [['new', 'New'], ['awaiting_payment', 'Waiting for payment'], ['paid', 'Paid'], ['sent', 'Sent'], ['cancelled', 'Cancelled']];
  const desc = o => (o.items && o.items.length ? o.items : [{ name: o.product_name, option: o.option, qty: o.qty }]).map(i => `${esc(i.name)}${i.option ? ` (${esc(i.option)})` : ''} × ${i.qty}`).join('<br>');
  m.innerHTML = `<h2>🛍️ Shop orders</h2><p class="muted">Orders from the shop, from members and guests. Email the buyer how to pay, then update the status. Members see the status under “My orders”. To add or change products, open the Shop page and press “✏️ Edit the shop”. <a href="#shop">Open the shop</a></p>
   <p><button class="btn sm ghost" style="color:var(--p)" id="ocsv">Download CSV</button> <span class="muted">${data.length} order${data.length === 1 ? '' : 's'}</span></p>
   ${data.length ? `<div class="tscroll"><table class="t"><tr><th>#</th><th>Date</th><th>Buyer</th><th>Items</th><th>Total</th><th>Note</th><th>Status</th><th></th></tr>${data.map(o => `<tr><td>${o.id}</td><td>${esc(fmtDate(o.created_at))}</td><td>${o.name ? esc(o.name) + '<br>' : ''}<a href="mailto:${esc(o.email || '')}">${esc(o.email || '')}</a><br><span class="pill ${o.is_guest ? 'user' : 'subscriber'}">${o.is_guest ? 'Guest' : 'Member'}</span></td><td>${desc(o)}</td><td>${esc(o.total || o.price || '')}</td><td>${esc(o.note || '')}</td>
    <td><select data-ost="${o.id}">${st.map(([v, l]) => `<option value="${v}" ${v === o.status ? 'selected' : ''}>${l}</option>`).join('')}</select></td><td><button class="ibtn del" data-odel="${o.id}">Delete</button></td></tr>`).join('')}</table></div>` : '<p class="muted">No orders yet.</p>'}`;
  $$('[data-ost]', m).forEach(x => x.onchange = async () => { const { error } = await sb.from('shop_orders').update({ status: x.value }).eq('id', x.dataset.ost); if (!error) data.find(o => o.id == x.dataset.ost).status = x.value; toast(error ? error.message : 'Status updated', !!error); });
  $$('[data-odel]', m).forEach(b => b.onclick = async () => { if (!window.confirm('Delete this order permanently?')) return; const { error } = await sb.from('shop_orders').delete().eq('id', b.dataset.odel); if (error) return toast(error.message, true); toast('Deleted'); tabOrders(m); });
  $('#ocsv').onclick = () => { const cols = ['id', 'created_at', 'name', 'email', 'is_guest', 'items', 'total', 'note', 'status'];
    const q = v => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
    // Older single-item orders have no items list or total: use their product name and price, as the table does.
    const fmt = (r, c) => c === 'items' ? (r.items && r.items.length ? r.items : [{ name: r.product_name, option: r.option, qty: r.qty }]).map(i => `${i.name}${i.option ? ' (' + i.option + ')' : ''} x${i.qty}`).join('; ') : c === 'total' ? r.total || r.price : r[c];
    const csv = [cols.join(','), ...data.map(r => cols.map(c => q(fmt(r, c))).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); a.download = `bp-orders-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); };
}
async function loadLounge() {
  const box = $('#lounge'); const { data } = await sb.from('members_content').select('data').eq('id', 'lounge').maybeSingle();
  const L = S.lounge = { ...LOUNGE, ...(data?.data || {}) }; const dares = (L.dares || []).filter(Boolean);
  const n = Math.max(dares.length, 1), seg = 360 / n, cols = ['#5c011d', '#e8b04a', '#8a0b33', '#f6d27a'];
  const grad = dares.map((_, i) => `${n % 2 && i === n - 1 ? cols[2] : cols[i % 2]} ${i * seg}deg ${(i + 1) * seg}deg`).join(',');
  box.innerHTML = `<div class="lock"><span class="eyebrow">${esc(L.eyebrow)}</span><h2 class="big light">${esc(L.title)}</h2><p class="lead" style="margin:12px auto 0">${esc(L.intro)}</p></div>
   <section class="lg-sec"><div id="lgal"></div></section>
   ${dares.length ? `<section class="wheel-box"><h3>${esc(L.wheel_title)}</h3><div class="wheel-wrap"><div class="wheel-ptr"></div><div class="wheel" id="wheel" style="background:conic-gradient(${grad})">${dares.map((_, i) => `<span style="transform:rotate(${i * seg + seg / 2}deg)"><b>${i + 1}</b></span>`).join('')}</div></div>
   <button class="btn gold" id="spin">${esc(L.wheel_button)}</button><div class="dare" id="dare" hidden></div></section>` : ''}
   <section><h3 class="sub-h">${esc(L.polls_title)}</h3><div class="polls" id="spicy"><p class="center muted">Loading…</p></div></section>`;
  let rot = 0, busy = false; const sp = $('#spin');
  if (sp) sp.onclick = () => { if (busy) return; busy = true; const i = Math.floor(Math.random() * n); rot += 360 * 5 + (360 - (i * seg + seg / 2)) - (rot % 360);
    $('#wheel').style.transform = `rotate(${rot}deg)`; $('#dare').hidden = true;
    setTimeout(() => { const d = $('#dare'); d.innerHTML = `<small>Dare #${i + 1}</small>${esc(dares[i])}`; d.hidden = false; busy = false; }, 4100); };
  loadPolls('spicy', $('#spicy')); S.lgEdit = false; drawGallery();
}
async function drawGallery() {
  const box = $('#lgal'); if (!box) return; const L = S.lounge || LOUNGE; const ed = S.lgEdit && isAdmin();
  const items = ed ? S.lgDraft : (L.gallery || []);
  const paths = [...new Set(items.flatMap(i => [i.path, i.cover]).filter(x => x && !/^https?:/.test(x)))]; const urls = S.lgUrls = S.lgUrls || {};
  const need = paths.filter(x => !urls[x]); if (need.length) { const { data } = await sb.storage.from('members-media').createSignedUrls(need, 3600); (data || []).forEach(x => { if (x.signedUrl) urls[x.path] = x.signedUrl; }); }
  const src = x => !x ? '' : /^https?:/.test(x) ? safeUrl(x) : urls[x] || '';
  const card = (it, i) => { let media;
    if (it.kind === 'photo') media = `<img src="${esc(src(it.path))}" alt="" loading="lazy">`;
    else if (it.path) media = `<video src="${esc(src(it.path))}" ${it.cover ? `poster="${esc(src(it.cover))}"` : ''} controls playsinline preload="metadata" controlslist="nodownload"></video>`;
    else { const th = src(it.cover) || (ytId(it.url) ? `https://i.ytimg.com/vi/${ytId(it.url)}/hqdefault.jpg` : ''); media = `${th ? `<img src="${esc(th)}" alt="" loading="lazy">` : '<div class="lg-ph">🎬</div>'}<span class="c-play">▶</span>`; }
    const tools = ed ? `<div class="lg-tools"><button type="button" data-lgmv="-1" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move earlier">←</button><button type="button" data-lgmv="1" data-i="${i}" ${i < items.length - 1 ? '' : 'disabled'} aria-label="Move later">→</button>${it.kind === 'video' ? `<button type="button" data-lgcov="${i}">🖼 Cover</button>` : ''}<button type="button" class="del" data-lgdel="${i}" aria-label="Delete">✕</button></div>` : '';
    const cap = ed ? `<p class="lg-cap ed-cap" contenteditable="true" data-lgcap="${i}" data-ph="Click to write a caption">${esc(it.caption || '')}</p>` : it.caption ? `<p class="lg-cap">${esc(it.caption)}</p>` : '';
    return `<figure class="lg-item ${it.kind}" ${!ed && (it.kind === 'photo' || !it.path) ? `data-lgopen="${i}"` : ''}>${tools}<div class="lg-m">${media}</div>${cap}</figure>`; };
  const bar = isAdmin() ? (ed ? `<div class="lg-bar"><span>✏️ Editing the gallery. Captions: just click and type.</span><button type="button" class="btn gold sm" data-lgadd="photo">＋ Add photos</button><button type="button" class="btn gold sm" data-lgadd="video">＋ Add a video</button><button type="button" class="btn sm" id="lg-save">💾 Save</button><button type="button" class="btn ghost sm" id="lg-cancel">Cancel</button></div>`
    : `<div class="lg-bar"><button type="button" class="btn gold sm" id="lg-edit">✏️ Edit photos & videos</button></div>`) : '';
  box.innerHTML = `${bar}${items.length || ed ? `<h3 class="sub-h">${esc(L.gallery_title || 'Exclusive drops')}</h3>` : ''}${items.length ? `<div class="lg-grid">${items.map(card).join('')}</div>` : ed ? '<div class="empty light">Nothing here yet. Use the gold buttons above to add photos or a video.</div>' : ''}`;
  $$('[data-lgopen]', box).forEach(f => f.onclick = () => { const it = items[+f.dataset.lgopen]; if (it.kind === 'video') track('play', 'After Dark: ' + (it.caption || 'video').slice(0, 60)); modal(it.kind === 'photo' ? `<img src="${esc(src(it.path))}" alt="" style="width:100%;border-radius:14px">${it.caption ? `<p style="margin-top:10px">${esc(it.caption)}</p>` : ''}` : `${embedHtml(it.url)}${it.caption ? `<p style="margin-top:10px">${esc(it.caption)}</p>` : ''}`); });
  const eb = $('#lg-edit'); if (eb) eb.onclick = () => { S.lgDraft = clone(L.gallery || []); S.lgEdit = true; drawGallery(); };
  if (!ed) return;
  const D = S.lgDraft; const keepCaps = () => $$('[data-lgcap]', box).forEach(c => { D[+c.dataset.lgcap].caption = c.textContent.trim().slice(0, 500); });
  const pickFiles = (accept, multi, cb) => { const f = document.createElement('input'); f.type = 'file'; f.accept = accept; f.multiple = multi; f.onchange = () => cb([...f.files]); f.click(); };
  $$('[data-lgcap]', box).forEach(c => { c.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); }); });
  $$('[data-lgadd]', box).forEach(b => b.onclick = () => { keepCaps();
    if (b.dataset.lgadd === 'photo') return pickFiles('image/*', true, async files => { for (const file of files.slice(0, 20)) { const path = await uploadPublic(file, 'members-media'); if (path) D.push({ kind: 'photo', path, caption: '' }); } drawGallery(); });
    modal(`<h3 class="h" style="font-size:28px;color:var(--p);margin-bottom:12px">Add a video</h3><p class="muted">Upload a video file (up to 50 MB), or paste a link from YouTube, Vimeo, Instagram or TikTok.</p>
      <button type="button" class="btn gold" id="lgv-up" style="width:100%;margin:10px 0">📁 Upload a video file</button>
      <div class="fld"><label>…or paste a link</label><input id="lgv-url" placeholder="https://"></div><button type="button" class="btn" id="lgv-ok">Add the link</button> <button type="button" class="btn ghost" data-close>Cancel</button>
      <p class="muted" style="font-size:12px;margin-top:10px">Uploaded files stay private to members. Links play from the other site, so anyone with the link could see them there.</p>`);
    $('#lgv-up').onclick = () => pickFiles('video/*', false, async ([file]) => { if (!file) return; const path = await uploadPublic(file, 'members-media'); if (path) { D.push({ kind: 'video', path, caption: '' }); closeModal(); drawGallery(); } });
    $('#lgv-ok').onclick = () => { const u = safeUrl($('#lgv-url').value.trim()); if (!u || !/^https:/.test(u)) return toast('Please paste a full https:// link.', true); D.push({ kind: 'video', url: u, caption: '' }); closeModal(); drawGallery(); }; });
  $$('[data-lgcov]', box).forEach(b => b.onclick = () => { keepCaps(); pickFiles('image/*', false, async ([file]) => { if (!file) return; const path = await uploadPublic(file, 'members-media'); if (path) { D[+b.dataset.lgcov].cover = path; drawGallery(); } }); });
  $$('[data-lgmv]', box).forEach(b => b.onclick = () => { keepCaps(); const i = +b.dataset.i, j = i + +b.dataset.lgmv; [D[i], D[j]] = [D[j], D[i]]; drawGallery(); });
  $$('[data-lgdel]', box).forEach(b => b.onclick = () => { keepCaps(); if (!window.confirm('Remove this from the page?')) return; D.splice(+b.dataset.lgdel, 1); drawGallery(); });
  $('#lg-cancel').onclick = () => { S.lgEdit = false; drawGallery(); };
  $('#lg-save').onclick = async () => { keepCaps(); const { data: cur } = await sb.from('members_content').select('data').eq('id', 'lounge').maybeSingle();
    const old = (cur?.data?.gallery || []).flatMap(i => [i.path, i.cover]).filter(x => x && !/^https?:/.test(x));
    const d = { ...(cur?.data || {}), gallery: D }; const { error } = await sb.from('members_content').upsert({ id: 'lounge', data: d });
    if (error) return toast('Could not save: ' + error.message, true);
    const keep = new Set(D.flatMap(i => [i.path, i.cover])); const gone = old.filter(x => !keep.has(x)); if (gone.length) await sb.storage.from('members-media').remove(gone);
    S.lounge = { ...LOUNGE, ...d }; S.lgEdit = false; toast('✅ Saved! Members can see it now.'); drawGallery(); };
}
async function loadPolls(kind, box) {
  if (!box) return; const { data, error } = await sb.from('polls').select('*').eq('kind', kind).order('sort').order('created_at', { ascending: false });
  if (error) { box.innerHTML = `<div class="msg err">${esc(error.message)}</div>`; return; }
  const empty = kind === 'vote' ? S.content.vote.empty : (S.lounge || LOUNGE).polls_empty;
  if (!data.length) { box.innerHTML = `<div class="empty ${kind === 'spicy' ? 'light' : ''}">${esc(empty)}</div>`; return; }
  const mine = {}; if (S.session) { const { data: v } = await sb.from('poll_votes').select('poll_id,choice').eq('user_id', S.session.user.id); (v || []).forEach(x => mine[x.poll_id] = x.choice); }
  const res = {}; await Promise.all(data.filter(p => mine[p.id] !== undefined || isAdmin()).map(async p => { const { data: r } = await sb.rpc('poll_results', { p_poll: p.id }); if (r && r.length) { res[p.id] = {}; r.forEach(x => res[p.id][x.choice] = Number(x.votes)); } }));
  const priv = [...new Set(data.flatMap(p => (p.options || []).map(o => o.image)).filter(x => x && !/^https?:/.test(x)))]; const urls = {};
  if (priv.length) { const { data: su } = await sb.storage.from('members-media').createSignedUrls(priv, 3600); (su || []).forEach(x => urls[x.path] = x.signedUrl); }
  const img = x => !x ? '' : /^https?:/.test(x) ? safeUrl(x) : urls[x] || '';
  box.innerHTML = data.map(p => { const voted = mine[p.id]; const r = res[p.id]; const tot = r ? Object.values(r).reduce((a, b) => a + b, 0) : 0; const opts = p.options || []; const pics = opts.some(o => o.image);
    return `<article class="poll ${kind}"><div class="poll-h"><h3>${esc(p.question)}</h3><span class="pill ${p.is_open ? 'subscriber' : 'user'}">${p.is_open ? 'Open' : 'Closed'}</span></div>${p.details ? `<p class="pre muted">${esc(p.details)}</p>` : ''}
    <div class="opts ${pics ? 'pics' : ''}">${opts.map((o, i) => { const pc = r && tot ? Math.round(100 * (r[i] || 0) / tot) : null;
      return `<button class="opt ${voted === i ? 'mine' : ''}" data-poll="${p.id}" data-ch="${i}" ${voted !== undefined || !p.is_open ? 'disabled' : ''}>${img(o.image) ? `<img src="${esc(img(o.image))}" alt="" loading="lazy">` : ''}<span class="ol"><span>${esc(o.label)}${voted === i ? ' ✓' : ''}</span>${pc !== null ? `<b>${pc}%</b>` : ''}</span>${pc !== null ? `<i style="width:${pc}%"></i>` : ''}</button>`; }).join('')}</div>
    <div class="poll-f">${voted !== undefined ? (r ? `You voted · ${tot} vote${tot === 1 ? '' : 's'} so far` : 'Thanks, your vote is in. Results are hidden for this one.') : p.is_open ? (S.session && isMember() ? 'Tap your pick. One vote each, and it’s final.' : 'Members only. Sign in to vote.') : 'Voting has closed.'}</div></article>`; }).join('');
  $$('[data-poll]', box).forEach(b => b.onclick = async () => {
    if (!S.session) { toast('Join or sign in to vote.'); return go('join'); }
    if (!isMember()) return toast('Your membership is waiting for approval.', true);
    $$('[data-poll="' + b.dataset.poll + '"]', box).forEach(x => x.disabled = true);
    const { error } = await sb.rpc('cast_vote', { p_poll: +b.dataset.poll, p_choice: +b.dataset.ch });
    if (error) toast(error.message, true); else toast('Vote counted 🎉'); loadPolls(kind, box);
  });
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
  LNK = (key, label) => ({ key, type: 'text', label, hint: 'A section name (players, prize, schedule, watch, faq, contact), members, or a full https:// link' }),
  LIST = (key, label, fields, title) => ({ key, type: 'list', label, fields, title });
const SHOW = TOG('on', 'Show this section'), NAV = T('nav', 'Menu label', 'Leave empty to hide it from the top menu'), EB = T('eyebrow', 'Small heading'), TI = T('title', 'Title');
const SCHEMA = {
  theme: { label: 'Brand & colours', fields: [COL('primary', 'Main colour (burgundy)'), COL('cream', 'Background colour (ivory)'), COL('accent', 'Accent colour (gold)'), IMG('logo', 'Logo (light version, for dark backgrounds)')] },
  seo: { label: 'Search & sharing', fields: [T('title', 'Browser tab title'), TA('description', 'Search description')] },
  announcement: { label: 'Announcement bar', fields: [TOG('on', 'Show the announcement bar'), T('text', 'Message'), T('link_label', 'Link text'), LNK('link', 'Link goes to')] },
  layout: { label: 'Section order', special: 'layout' },
  hero: { label: 'Top banner', fields: [SHOW, EB, TA('title', 'Big title'), TA('subtitle', 'Subtitle'), IMG('image', 'Big photo'), T('video', 'Video link (optional; YouTube, Vimeo or .mp4, plays from button 1)'), T('button', 'Button 1 text'), LNK('button_link', 'Button 1 goes to'), T('button2', 'Button 2 text'), LNK('button2_link', 'Button 2 goes to'), TOG('ticker_on', 'Show the moving ticker tape'), { key: 'ticker_speed', type: 'select', label: 'Ticker speed', options: ['Slow', 'Normal', 'Fast'] }, LIST('ticker', 'Ticker tape words', [T('text', 'Word or phrase')], 'text')] },
  format: { label: 'Format', fields: [SHOW, NAV, EB, TI, LIST('items', 'Cards', [T('icon', 'Emoji'), T('title', 'Title'), TA('text', 'Text')], 'title')] },
  prize: { label: 'Prize pool', intro: 'The prize boxes shown on the site. Edit them here and press Save, or press “Edit this page” on the main site and click the boxes.', fields: [SHOW, NAV, EB, TI, TA('text', 'Text'), LIST('boxes', 'Prize boxes (shown in one row)', [T('label', 'Name, e.g. 1st place'), T('amount', 'Prize, e.g. SGD 5,000'), T('note', 'Small note (optional)'), IMG('image', 'Background photo (optional)')], 'label')] },
  players: { label: 'Players', fields: [SHOW, NAV, EB, TI, TA('intro', 'Intro'), T('empty', 'Text when no players yet'),
    LIST('items', 'Players', [T('name', 'Name'), T('tagline', 'Tagline'), IMG('photo', 'Photo'), { key: 'video', type: 'video', label: 'Video (upload, or paste a YouTube, Instagram, TikTok or Vimeo link)' }, T('country', 'Country'), T('instagram', 'Instagram handle'), TA('bio', 'Bio')], 'name')] },
  schedule: { label: 'Content (episodes and posts)', fields: [SHOW, NAV, EB, TI, T('empty', 'Text when empty'), T('ig_feed', 'Instagram auto-feed link (from behold.so)'), T('ig_count', 'How many Instagram posts to show'), LIST('items', 'Posts', [{ key: 'kind', type: 'select', label: 'Type', options: ['video', 'post'] }, T('title', 'Title'), TA('text', 'Text'), IMG('image', 'Cover image or photo'), { key: 'video', type: 'video', label: 'Video link (for video posts)' }], 'title')] },
  watch: { label: 'Episodes', fields: [SHOW, NAV, EB, TI, TA('intro', 'Intro'), T('empty', 'Text when empty'), LIST('items', 'Episodes (the first one is shown big)', [T('title', 'Title'), T('category', 'Category (e.g. Matches, Behind the scenes)'), T('url', 'YouTube, Vimeo or .mp4 link'), IMG('thumbnail', 'Thumbnail (optional, YouTube is automatic)'), TA('description', 'Description')], 'title')] },
  gallery: { label: 'Gallery', fields: [SHOW, NAV, EB, TI, LIST('items', 'Photos', [IMG('image', 'Photo'), T('caption', 'Caption')], 'caption')] },
  sponsors: { label: 'Partners', fields: [SHOW, NAV, EB, TI, LIST('items', 'Partners', [T('name', 'Name'), IMG('logo', 'Logo'), T('url', 'Website')], 'name')] },
  faq: { label: 'FAQ', fields: [SHOW, NAV, EB, TI, LIST('items', 'Questions', [T('q', 'Question'), TA('a', 'Answer')], 'q')] },
  members_teaser: { label: 'Members promo', fields: [SHOW, NAV, EB, TI, TA('text', 'Text'), T('button', 'Button text')] },
  contact: { label: 'Contact', fields: [SHOW, NAV, EB, TI, TA('text', 'Text'), T('email', 'Public email'), T('instagram', 'Instagram handle or link'), T('tiktok', 'TikTok handle or link'), T('youtube', 'YouTube handle or link')] },
  footer: { label: 'Footer', fields: [T('text', 'Footer text'), LIST('links', 'Footer links', [T('label', 'Text'), T('url', 'Link')], 'label')] },
  members: { label: 'Members page text', fields: [TI, TA('intro', 'Text for signed-out visitors'), TA('pending', 'Text while waiting for approval'), T('empty', 'Text when there are no posts')] },
  nav_join: { label: 'Join button (top menu)', fields: [T('label', 'Button text')] },
  privacy: { label: 'Privacy policy page', fields: [TI, TA('body', 'Policy text')] },
  vote: { label: 'Fan Vote page text', note: 'The polls themselves are in the "Fan vote & polls" tab.', fields: [NAV, EB, TI, TA('intro', 'Intro'), TA('signin', 'Text for visitors who are not members'), T('empty', 'Text when no polls are running')] },
  account: { label: 'Sign-in page text', fields: [TI, TA('intro', 'Intro')] },
  landing: { label: 'Landing page extras', fields: [EB, T('form_title', 'Form title'), TA('success', 'Message after signing up'), TA('duplicate', 'Message if already registered'), T('members_cta', 'Members button text (leave empty to hide)'), T('members_cta_text', 'Text above the members button'), T('members_link', 'Members link text')], note: 'Headline, pitch and form wording are under Registration.' }
};
const SEC_NAMES = { hero: 'Top banner', format: 'Format', prize: 'Prize pool', players: 'Players', schedule: 'Content', watch: 'Episodes', gallery: 'Gallery', sponsors: 'Partners', faq: 'FAQ', members_teaser: 'Members promo', contact: 'Contact' };
const TABS = [['stats', '📊 Analytics'], ['content', 'Website content'], ['registration', 'Registration'], ['signups', 'Sign-ups'], ['members', 'Members'], ['posts', 'Members content'], ['polls', 'Fan vote & polls'], ['lounge', 'After Dark page'], ['orders', '🛍️ Shop orders'], ['prize', 'Prize pool'], ['activity', 'Activity log']];

function adminPage() {
  if (!S.draft) S.draft = clone(S.content);
  return `<div class="adm"><aside><div class="grp">Admin</div>${TABS.map(([k, l]) => `<button data-tab="${k}" class="${S.adminTab === k ? 'on' : ''}">${l}</button>`).join('')}
   <div class="grp">Help</div><button onclick="location.hash='check'">Self-test</button></aside><main id="adm-main"></main></div>`;
}
function bindAdmin() { $$('[data-tab]').forEach(b => b.onclick = () => { if (S.dirty && !window.confirm('You have unsaved changes. Leave without saving?')) return; S.dirty = false; S.draft = clone(S.content); S.adminTab = b.dataset.tab; render(); }); renderTab();
  // On phones the tabs are one sideways-scrolling row: keep the open tab in view.
  const on = $('.adm aside .on'), as = on && on.parentElement; if (as && as.scrollWidth > as.clientWidth) as.scrollLeft = on.offsetLeft - (as.clientWidth - on.offsetWidth) / 2; }
function renderTab() { const m = $('#adm-main'); ({ stats: tabStats, content: tabContent, registration: tabReg, signups: tabSignups, members: tabMembers, posts: tabPosts, polls: tabPolls, lounge: tabLounge, orders: tabOrders, prize: tabPrize, activity: tabActivity })[S.adminTab](m); }

/* Instagram auto-feed (Behold JSON feed: Behold keeps the Instagram connection and token) */
async function loadIg(url) {
  if (!/^https:\/\/feeds\.behold\.so\/[A-Za-z0-9_-]+\/?$/.test(url)) return; S.igLoading = true;
  try { const c = JSON.parse(sessionStorage.getItem('bp_ig') || 'null'); if (c && c.url === url && Date.now() - c.t < 10 * 60 * 1000) { S.igPosts = c.posts; S.igLoading = false; setTimeout(refreshIg, 0); return; } } catch (e) {}
  try { const r = await fetch(url); const j = await r.json(); S.igPosts = (Array.isArray(j) ? j : j.posts || []).filter(g => g && g.permalink);
    sessionStorage.setItem('bp_ig', JSON.stringify({ url, t: Date.now(), posts: S.igPosts })); } catch (e) { S.igPosts = []; }
  S.igLoading = false; refreshIg();
}
/* Swap in only the Content section once the feed arrives, so the rest of the page doesn't flash or lose what someone typed. */
function refreshIg() {
  const el = $('#s-schedule'); if (!el || route() !== 'home' || showLanding() || ED()) return;
  const tmp = document.createElement('div'); tmp.innerHTML = schedule(S.content.schedule, 'schedule'); const n = tmp.firstElementChild; if (!n) return;
  $$('.reveal', n).forEach(x => x.classList.add('in')); el.replaceWith(n); if (S.secObs) S.secObs.observe(n); bindMainInteractions();
}
function igModal() {
  const x = S.content.schedule;
  modal(`<h3 class="h" style="font-size:28px;color:var(--p);margin-bottom:6px">📸 Connect Instagram</h3>
   <p class="muted" style="margin-bottom:12px">New Instagram posts then appear in Content by themselves. You only do this once.</p>
   <ol class="ig-steps"><li>Go to <a href="https://behold.so" target="_blank" rel="noopener"><b>behold.so</b></a> and sign up (free).</li>
   <li>Press <b>Connect Instagram</b> and log in to your Instagram.</li>
   <li>Press <b>Add feed</b>, then choose <b>JSON</b>.</li>
   <li>Copy the feed link (it starts with <b>https://feeds.behold.so/</b>) and paste it here.</li></ol>
   <div class="fld"><label>Feed link</label><input id="ig-url" value="${esc(x.ig_feed || '')}" placeholder="https://feeds.behold.so/..."></div>
   <div class="fld"><label>How many Instagram posts to show</label><select id="ig-n">${[3, 6, 9, 12].map(n => `<option ${n === (+x.ig_count || 6) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn gold" id="ig-ok">✔ Done</button>${x.ig_feed ? '<button type="button" class="btn ghost" id="ig-off">Disconnect</button>' : ''}<button type="button" class="btn ghost" data-close>Cancel</button></div>
   <p class="muted" style="font-size:12px;margin-top:12px">Behold’s free plan shows your latest 6 posts and checks for new ones once a day. Their $10 a month plan checks every hour and shows more.</p>`);
  const setIt = (u, n) => { S.hist.push(snap()); x.ig_feed = u; x.ig_count = n; S.igPosts = null; sessionStorage.removeItem('bp_ig'); S.dirty = true; closeModal(); render(); };
  $('#ig-ok').onclick = () => { const u = $('#ig-url').value.trim(); if (u && !/^https:\/\/feeds\.behold\.so\/[A-Za-z0-9_-]+\/?$/.test(u)) return toast('That link doesn’t look right. It should start with https://feeds.behold.so/', true);
    setIt(u, +$('#ig-n').value); toast(u ? 'Connected! Press Save to make it live.' : 'Saved.'); };
  const off = $('#ig-off'); if (off) off.onclick = () => { setIt('', 6); toast('Disconnected. Press Save to make it live.'); };
}

/* analytics */
const PAGE_NAMES = { shop: 'Shop', home: 'Home page', landing: 'Registration page', members: 'Members area', join: 'Join page', account: 'Sign in page', vote: 'Fan vote', lounge: 'After Dark', privacy: 'Privacy page', reset: 'Password reset', check: 'Self-test' };
async function tabStats(m) {
  const days = S.statDays || 30;
  m.innerHTML = `<h2>📊 Analytics</h2><p class="muted">How many people visit and what they do. Private: no cookies, and your own visits aren’t counted.</p>
   <div class="st-range">${[[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days']].map(([d, l]) => `<button type="button" data-days="${d}" class="${d === days ? 'on' : ''}">${l}</button>`).join('')}</div><div id="st-body"><p class="muted">Loading…</p></div>`;
  $$('[data-days]', m).forEach(b => b.onclick = () => { S.statDays = +b.dataset.days; tabStats(m); });
  const { data: a, error } = await sb.rpc('analytics_summary', { p_days: days }); const box = $('#st-body');
  if (error) { box.innerHTML = `<div class="msg err">Analytics isn’t switched on yet (${esc(error.message)}).</div>`; return; }
  const n = x => Number(x || 0).toLocaleString('en-US');
  const chg = (now, before) => { if (!before) return now ? '<span class="st-up">New</span>' : ''; const p = Math.round(100 * (now - before) / before); return `<span class="${p >= 0 ? 'st-up' : 'st-down'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p)}% vs the ${days} days before</span>`; };
  const tile = (ic, label, v, extra = '') => `<div class="st-tile"><span class="st-ic">${ic}</span><b>${n(v)}</b><span class="st-l">${label}</span>${extra}</div>`;
  const daily = a.daily || []; const max = Math.max(1, ...daily.map(d => d.visitors));
  const fmtD = d => new Date(d + 'T00:00:00').toLocaleDateString('en-SG', { day: 'numeric', month: 'short' });
  const step = Math.ceil(daily.length / 8);
  const chart = `<div class="st-card st-wide"><h3>People visiting each day</h3><div class="st-chart" role="img" aria-label="Visitors per day">${daily.map((d, i) => `<div class="st-col" tabindex="0"><i style="height:${Math.max(d.visitors ? 3 : 0, Math.round(100 * d.visitors / max))}%"></i><span class="st-tip"><b>${fmtD(d.day)}</b>${n(d.visitors)} visitor${d.visitors === 1 ? '' : 's'} · ${n(d.views)} page view${d.views === 1 ? '' : 's'}</span>${i % step === 0 ? `<em>${fmtD(d.day)}</em>` : ''}</div>`).join('')}</div>
    <details class="st-table"><summary>Show as a table</summary><table class="t"><tr><th>Day</th><th>Visitors</th><th>Page views</th></tr>${daily.slice().reverse().map(d => `<tr><td>${fmtD(d.day)}</td><td>${n(d.visitors)}</td><td>${n(d.views)}</td></tr>`).join('')}</table></details></div>`;
  const list = (title, rows, name = x => x, empty = 'Nothing yet.') => { const mx = Math.max(1, ...rows.map(r => r.n)); return `<div class="st-card"><h3>${title}</h3>${rows.length ? `<ul class="st-list">${rows.map(r => `<li><span class="st-k">${esc(name(r.k))}</span><span class="st-n">${n(r.n)}</span><i style="width:${Math.round(100 * r.n / mx)}%"></i></li>`).join('')}</ul>` : `<p class="muted">${empty}</p>`}</div>`; };
  const devTot = (a.devices || []).reduce((s, d) => s + d.n, 0) || 1;
  const dev = `<div class="st-card"><h3>What people use</h3>${(a.devices || []).length ? `<div class="st-dev">${(a.devices || []).map(d => `<div><span>${{ phone: '📱', tablet: '📲', desktop: '💻' }[d.k] || '💻'}</span><b>${Math.round(100 * d.n / devTot)}%</b><small>${esc(d.k[0].toUpperCase() + d.k.slice(1))}</small></div>`).join('')}</div>` : '<p class="muted">Nothing yet.</p>'}</div>`;
  box.innerHTML = `<div class="st-tiles">${tile('👀', 'Visitors', a.visitors, chg(a.visitors, a.prev_visitors))}${tile('📄', 'Page views', a.views, chg(a.views, a.prev_views))}${tile('▶️', 'Video plays', a.plays)}${tile('📝', 'Registrations', a.signups)}${tile('🙋', 'New accounts', a.new_accounts)}${tile('🗳️', 'Votes cast', a.votes)}${tile('⭐', 'Members in total', a.members)}</div>
   ${chart}<div class="st-grid">${list('Most visited pages', a.pages || [], k => PAGE_NAMES[k] || k)}${list('Sections people scrolled to', a.sections || [], k => k, 'Counts people who scrolled to each part of the home page.')}
   ${list('Where visitors came from', a.refs || [])}${dev}${list('Most played videos', a.played || [], k => k, 'No videos played yet.')}</div>
   <p class="muted" style="font-size:12px">Visitors are counted once per browser. Numbers start from when analytics was switched on.</p>`;
}

/* content editor */
function getP(o, path) { return path.reduce((a, k) => a?.[k], o); }
function setP(o, path, v) { const last = path[path.length - 1]; const p = getP(o, path.slice(0, -1)); p[last] = v; }
function fieldHtml(f, path, val) {
  const id = 'f' + path.join('_'); const dp = esc(JSON.stringify(path)); const hint = f.hint ? `<div class="hint">${esc(f.hint)}</div>` : '';
  if (f.type === 'video') return `<div class="fld"><label>${esc(f.label)}</label><div class="imgf"><input type="text" data-p="${dp}" value="${esc(val)}" placeholder="Paste a video link or upload"><label class="btn sm" style="cursor:pointer">Upload<input type="file" accept="video/*" hidden data-up="${dp}"></label></div></div>`;
  if (f.type === 'select') return `<div class="fld"><label for="${id}">${esc(f.label)}</label><select id="${id}" data-p="${dp}">${f.options.map(o => `<option ${o === (val || f.options[1]) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${hint}</div>`;
  if (f.type === 'toggle') return `<label class="tog"><input type="checkbox" data-p="${dp}" ${val ? 'checked' : ''}> ${esc(f.label)}</label>`;
  if (f.type === 'textarea') return `<div class="fld"><label for="${id}">${esc(f.label)}</label><textarea id="${id}" rows="3" data-p="${dp}">${esc(val)}</textarea>${hint}</div>`;
  if (f.type === 'color') return `<div class="fld"><label>${esc(f.label)}</label><div class="imgf"><input type="color" data-p="${dp}" value="${esc(val)}" style="width:60px;height:40px;padding:2px"><input type="text" data-p="${dp}" value="${esc(val)}"></div></div>`;
  if (f.type === 'image') return `<div class="fld"><label>${esc(f.label)}</label><div class="imgf">${val ? `<img src="${esc(safeUrl(val) || 'data:,')}" alt="">` : ''}<input type="text" data-p="${dp}" value="${esc(val)}" placeholder="Paste an image link or upload"><label class="btn sm" style="cursor:pointer">Upload<input type="file" accept="image/*" hidden data-up="${dp}"></label>${val ? `<button class="ibtn del" data-clear="${dp}">Remove</button>` : ''}</div></div>`;
  if (f.type === 'list') {
    const arr = val || [];
    return `<div class="fld"><label>${esc(f.label)} (${arr.length})</label>${arr.map((it, i) => `<div class="item"><div class="ih"><b>${esc(it[f.title] || `Item ${i + 1}`)}</b>
     <button class="ibtn" data-mv="${dp}" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑</button><button class="ibtn" data-mv="${dp}" data-i="${i}" data-d="1" ${i < arr.length - 1 ? '' : 'disabled'}>↓</button><button class="ibtn del" data-rm="${dp}" data-i="${i}">Delete</button></div>
     ${f.fields.map(sf => fieldHtml(sf, [...path, i, sf.key], it[sf.key] ?? '')).join('')}</div>`).join('')}<button class="btn sm" data-add="${dp}">+ Add</button></div>`;
  }
  return `<div class="fld"><label for="${id}">${esc(f.label)}</label><input id="${id}" type="text" data-p="${dp}" value="${esc(val)}">${hint}</div>`;
}
function tabContent(m, only) {
  const keys = Object.keys(SCHEMA); const k = only || S.adminSec; const sc = SCHEMA[k];
  let body;
  if (sc.special === 'layout') body = `<p class="muted">Drag order with the arrows. Untick to hide a section.</p>${S.draft.order.map((s, i) => `<div class="sec-row"><input type="checkbox" data-p="${esc(JSON.stringify([s, 'on']))}" ${S.draft[s]?.on ? 'checked' : ''}><span>${esc(SEC_NAMES[s] || s)}</span>
    <button class="ibtn" data-ord="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑</button><button class="ibtn" data-ord="${i}" data-d="1" ${i < S.draft.order.length - 1 ? '' : 'disabled'}>↓</button></div>`).join('')}`;
  else body = (sc.note ? `<div class="msg info">${esc(sc.note)}</div>` : '') + sc.fields.map(f => fieldHtml(f, [k, f.key], S.draft[k]?.[f.key] ?? '')).join('');
  m.innerHTML = `${only ? `<h2>${esc(sc.label)}</h2><p class="muted">${esc(sc.intro || '')}</p>` : '<h2>Website content</h2><p class="muted">Pick a part of the site, edit it, then press Save. Changes go live straight away.</p>'}
  <div class="sbar">${only ? '' : `<select id="sec-pick" style="padding:9px;border-radius:10px;border:1.5px solid #d9c9c2;font-weight:600">${keys.map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${esc(SCHEMA[x].label)}</option>`).join('')}</select>`}
   <button class="btn sm" id="c-save">Save changes</button><button class="btn sm ghost" style="color:var(--p)" id="c-view">View site</button>${S.dirty ? '<span class="dirty">● Unsaved changes</span>' : ''}</div>
  <div class="panel"><h3>${esc(sc.label)}</h3>${body}</div>
  <div class="panel"><h3>Danger zone</h3><button class="btn sm danger" id="c-reset">Reset this part to the original text</button></div>`;
  const dirty = () => { if (!S.dirty) { S.dirty = true; const sb2 = $('.sbar'); if (sb2 && !$('.dirty', sb2)) sb2.insertAdjacentHTML('beforeend', '<span class="dirty">● Unsaved changes</span>'); } };
  if (!only) $('#sec-pick').onchange = e => { S.adminSec = e.target.value; tabContent(m, only); };
  $$('[data-p]', m).forEach(el => { const ev = el.type === 'checkbox' || el.type === 'color' ? 'change' : 'input';
    el.addEventListener(ev, () => { const p = JSON.parse(el.dataset.p); setP(S.draft, p, el.type === 'checkbox' ? el.checked : el.value); dirty();
      if (el.type === 'color') { const t = el.parentNode.querySelector('input[type=text]'); if (t) t.value = el.value; }
      else if (el.parentNode.querySelector('input[type=color]') && /^#[0-9a-f]{6}$/i.test(el.value.trim())) el.parentNode.querySelector('input[type=color]').value = el.value.trim(); }); });
  $$('[data-add]', m).forEach(b => b.onclick = () => { const p = JSON.parse(b.dataset.add); const arr = getP(S.draft, p) || []; arr.push({}); setP(S.draft, p, arr); S.dirty = true; tabContent(m, only); });
  $$('[data-rm]', m).forEach(b => b.onclick = () => { if (!window.confirm('Delete this item?')) return; const p = JSON.parse(b.dataset.rm); getP(S.draft, p).splice(+b.dataset.i, 1); S.dirty = true; tabContent(m, only); });
  $$('[data-mv]', m).forEach(b => b.onclick = () => { const a = getP(S.draft, JSON.parse(b.dataset.mv)); const i = +b.dataset.i, j = i + +b.dataset.d; [a[i], a[j]] = [a[j], a[i]]; S.dirty = true; tabContent(m, only); });
  $$('[data-ord]', m).forEach(b => b.onclick = () => { const a = S.draft.order; const i = +b.dataset.ord, j = i + +b.dataset.d; [a[i], a[j]] = [a[j], a[i]]; S.dirty = true; tabContent(m, only); });
  $$('[data-clear]', m).forEach(b => b.onclick = () => { setP(S.draft, JSON.parse(b.dataset.clear), ''); S.dirty = true; tabContent(m, only); });
  $$('[data-up]', m).forEach(inp => inp.onchange = async () => { const file = inp.files[0]; if (!file) return; const url = await uploadPublic(file); if (url) { setP(S.draft, JSON.parse(inp.dataset.up), url); S.dirty = true; tabContent(m, only); } });
  $('#c-save').onclick = saveContent; $('#c-view').onclick = () => window.open('/', '_blank');
  $('#c-reset').onclick = () => { if (k === 'layout') { S.draft.order = clone(DEFAULTS.order); } else if (!window.confirm(`Reset "${sc.label}" to the original text? You still need to press Save.`)) return; else S.draft[k] = clone(DEFAULTS[k]); S.dirty = true; tabContent(m, only); };
}
async function uploadPublic(file, bucket = 'site-media') {
  const isVid = /^video\//.test(file.type); const max = isVid ? 50 : 8;
  if (file.size > max * 1024 * 1024) { toast(isVid ? 'That video is over 50 MB. Upload it to YouTube or Instagram and paste the link instead.' : 'Image is over 8 MB. Please use a smaller one.', true); return null; }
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
  const R = clone(S.reg); const c = R.content; c.custom = c.custom || [];
  const fieldsKeys = Object.keys(c.fields); const TYPE = Object.fromEntries(CF_TYPES);
  const onTxt = on => on ? 'On: the registration page is the landing page' : 'Off: visitors land on the home page';
  const nowTxt = on => on ? 'Right now the public lands on the registration page.' : 'Right now the public lands on the home page.';
  m.innerHTML = `<h2>Registration</h2><p class="muted">Switch registration on and the registration page becomes the page everyone lands on. Switch it off and visitors land on the home page. Nothing changes by date or time: it stays the way you set it.</p>
  <div class="panel"><h3>Registration page</h3><label class="tog"><input type="checkbox" id="r-open" ${R.is_open ? 'checked' : ''}> <span id="r-open-l">${onTxt(R.is_open)}</span></label>
   <div class="msg ${regOpen() ? 'ok' : 'info'}" id="r-now">${nowTxt(regOpen())}</div><p class="hint">This switch saves as soon as you flip it.</p></div>
  <div class="panel"><h3>Registration page wording</h3>${[['headline', 'Headline', 1], ['pitch', 'Pitch', 1], ['note', 'Small note', 1], ['consent', 'Consent tick-box text', 1], ['button', 'Button text']].map(([k, l, ta]) => `<div class="fld"><label>${l}</label>${ta ? `<textarea rows="2" data-rc="${k}">${esc(c[k])}</textarea>` : `<input data-rc="${k}" value="${esc(c[k])}">`}</div>`).join('')}
   <div class="fld"><label>Minimum age</label><input type="number" id="r-age" min="18" max="99" value="${R.min_age}" style="width:100px"></div></div>
  <div class="panel"><h3>Standard form fields</h3><div class="tscroll"><table class="t"><tr><th>Field</th><th>Label shown</th><th>Show</th><th>Required</th></tr>${fieldsKeys.map(k => { const lock = ['name', 'email', 'dob'].includes(k);
   return `<tr><td>${k}</td><td><input data-fl="${k}" value="${esc(c.fields[k].label)}" style="width:100%;padding:6px;border:1px solid #ddd;border-radius:6px"></td><td><input type="checkbox" data-fo="${k}" ${c.fields[k].on !== false ? 'checked' : ''} ${lock ? 'disabled' : ''}></td><td><input type="checkbox" data-fr="${k}" ${c.fields[k].required ? 'checked' : ''} ${lock ? 'disabled' : ''}></td></tr>`; }).join('')}</table></div>
   <p class="hint">Name, email and date of birth are always required (the age check needs them).</p></div>
  <div class="panel"><h3>Your own questions</h3><p class="muted" style="margin-top:0">Add any extra question to the form. Answers show up under Sign-ups and in the CSV download.</p><div id="r-cf"></div>
   <button type="button" class="btn gold sm" id="r-cfadd">＋ Add a question</button></div>
  <div class="sbar" style="position:static;border:0"><button class="btn" id="r-save">Save registration settings</button><button class="btn ghost" style="color:var(--p)" data-view="landing">Preview registration page</button></div>`;
  let cfTouched = false; const drawCF = () => { const L = c.custom; if (cfTouched) unsaved(); cfTouched = true;
    $('#r-cf').innerHTML = L.length ? `<div class="tscroll"><table class="t"><tr><th>Question</th><th>Answer type</th><th>Required</th><th></th></tr>${L.map((q, i) => `<tr><td><b>${esc(q.label)}</b>${q.type === 'select' ? `<div class="muted" style="font-size:12px">${esc((q.options || []).join(', '))}</div>` : ''}</td><td>${esc(TYPE[q.type] || q.type)}</td><td>${q.required ? 'Yes' : 'No'}</td>
     <td style="white-space:nowrap"><button class="ibtn" data-rmv="-1" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Move up">↑</button><button class="ibtn" data-rmv="1" data-i="${i}" ${i < L.length - 1 ? '' : 'disabled'} aria-label="Move down">↓</button><button class="ibtn" data-red="${i}">Edit</button><button class="ibtn del" data-rdel="${i}">Remove</button></td></tr>`).join('')}</table></div>`
     : '<p class="muted">No extra questions yet.</p>';
    $$('[data-red]', m).forEach(b => b.onclick = () => cfModal(+b.dataset.red, L, drawCF));
    $$('[data-rdel]', m).forEach(b => b.onclick = () => { const i = +b.dataset.rdel; if (!window.confirm(`Remove the question "${L[i].label}"?`)) return; L.splice(i, 1); drawCF(); });
    $$('[data-rmv]', m).forEach(b => b.onclick = () => { const i = +b.dataset.i, j = i + +b.dataset.rmv; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; drawCF(); });
  };
  // Nothing on this tab saves until "Save registration settings" (except the switch), so warn before leaving with changes.
  const unsaved = () => { S.dirty = true; if (!$('#r-dirty')) $('#r-save').insertAdjacentHTML('afterend', '<span class="dirty" id="r-dirty">● Unsaved changes</span>'); };
  drawCF();
  $$('[data-rc],[data-fl],[data-fo],[data-fr],#r-age', m).forEach(el => el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', unsaved));
  $('#r-cfadd').onclick = () => { if (c.custom.length >= 25) return toast('That is the most questions a form can have.', true); cfModal(null, c.custom, drawCF); };
  $$('[data-view]', m).forEach(b => b.onclick = () => { S.view = 'landing'; localStorage.setItem('bp_view', 'landing'); go(regOpen() ? 'home' : 'landing'); });
  $('#r-open').onchange = async e => { const on = e.target.checked; e.target.disabled = true;
    const { error } = await sb.from('registration_settings').update({ is_open: on, closes_at: REG_FOREVER }).eq('id', 1);
    e.target.disabled = false; if (error) { e.target.checked = !on; return toast('Could not save: ' + error.message, true); }
    S.reg.is_open = on; S.reg.closes_at = REG_FOREVER; R.is_open = on; const ab = $('.abar .st'); if (ab) ab.textContent = on ? '🟢 Registration on: landing page is live' : '🔴 Registration off: home page is live';
    $('#r-open-l').textContent = onTxt(on); const n = $('#r-now'); n.className = 'msg ' + (on ? 'ok' : 'info'); n.textContent = nowTxt(on);
    toast(on ? 'Registration is on. The registration page is now the landing page.' : 'Registration is off. Visitors now land on the home page.'); };
  $('#r-save').onclick = async () => {
    const nc = clone(c); $$('[data-rc]').forEach(el => nc[el.dataset.rc] = el.value);
    fieldsKeys.forEach(k => { nc.fields[k].label = $(`[data-fl=${k}]`).value; if (!['name', 'email', 'dob'].includes(k)) { nc.fields[k].on = $(`[data-fo=${k}]`).checked; nc.fields[k].required = $(`[data-fr=${k}]`).checked; } });
    const age = Math.max(18, Math.min(99, parseInt($('#r-age').value, 10) || 21));
    const { error } = await sb.from('registration_settings').update({ is_open: $('#r-open').checked, closes_at: REG_FOREVER, min_age: age, content: nc }).eq('id', 1);
    if (error) return toast('Could not save: ' + error.message, true);
    S.dirty = false; await loadPublic(); toast('Saved. ' + (regOpen() ? 'The registration page is the landing page.' : 'Visitors land on the home page.')); render();
  };
}

/* sign-ups */
async function tabSignups(m) {
  m.innerHTML = `<h2>Sign-ups</h2><p class="muted">Everyone who registered on the landing page. Only you can see this.</p><div class="sbar"><input id="q" placeholder="Search name, email, handle…" style="padding:9px 12px;border-radius:10px;border:1.5px solid #d9c9c2;min-width:240px">
  <select id="qs" style="padding:9px;border-radius:10px;border:1.5px solid #d9c9c2"><option value="">All statuses</option><option>new</option><option>contacted</option><option>shortlisted</option><option>rejected</option></select><button class="btn sm" id="csv">Download CSV</button><span id="cnt" class="muted"></span></div><div class="panel tscroll" id="list">Loading…</div>`;
  const { data, error } = await sb.from('interest').select('*').order('created_at', { ascending: false });
  if (error) { $('#list').innerHTML = `<div class="msg err">${esc(error.message)}</div>`; return; }
  const age = d => { const [y, mo, da] = String(d || '').split('-').map(Number), n = new Date(); if (!y) return ''; let a = n.getFullYear() - y; if (n.getMonth() + 1 < mo || (n.getMonth() + 1 === mo && n.getDate() < da)) a--; return a; };
  const draw = () => { const q = $('#q').value.toLowerCase(), st = $('#qs').value;
    const rows = data.filter(r => (!st || r.status === st) && (!q || [r.full_name, r.email, r.instagram, r.tiktok, r.residence, r.nationality, ...Object.values(r.extra || {})].join(' ').toLowerCase().includes(q)));
    $('#cnt').textContent = `${rows.length} of ${data.length}`;
    $('#list').innerHTML = rows.length ? `<table class="t"><tr><th>Name</th><th>Contact</th><th>Age / From</th><th>Socials</th><th>Answers</th><th>Status & notes</th><th></th></tr>${rows.map(r => `<tr>
     <td><b>${esc(r.full_name)}</b><div class="muted">${esc(fmtDate(r.created_at))}</div></td><td><a href="mailto:${esc(r.email)}">${esc(r.email)}</a><div>${esc(r.mobile || '')}</div></td>
     <td>${age(r.date_of_birth)}<div class="muted">${esc([r.nationality, r.residence].filter(Boolean).join(' / '))}</div></td>
     <td>${r.instagram ? `<a href="https://instagram.com/${esc(r.instagram)}" target="_blank" rel="noopener">IG @${esc(r.instagram)}</a><br>` : ''}${r.tiktok ? `<a href="https://tiktok.com/@${esc(r.tiktok)}" target="_blank" rel="noopener">TT @${esc(r.tiktok)}</a>` : ''}</td>
     <td class="ans">${Object.entries(r.extra || {}).filter(([, v]) => v !== '').map(([k, v]) => `<div><span class="muted">${esc(k)}:</span> ${esc(v)}</div>`).join('') || '<span class="muted">—</span>'}</td>
     <td><select data-st="${r.id}">${['new', 'contacted', 'shortlisted', 'rejected'].map(s => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}</select><textarea data-nt="${r.id}" rows="1" placeholder="Notes" style="width:100%;margin-top:4px;font-size:12px">${esc(r.notes || '')}</textarea></td>
     <td><button class="ibtn del" data-del="${r.id}">Delete</button></td></tr>`).join('')}</table>` : '<p class="muted">No sign-ups yet.</p>';
    $$('[data-st]').forEach(s => s.onchange = async () => { const { error } = await sb.from('interest').update({ status: s.value }).eq('id', s.dataset.st); if (!error) data.find(r => r.id == s.dataset.st).status = s.value; toast(error ? error.message : 'Status updated', !!error); });
    $$('[data-nt]').forEach(t => t.onchange = async () => { const { error } = await sb.from('interest').update({ notes: t.value }).eq('id', t.dataset.nt); if (!error) data.find(r => r.id == t.dataset.nt).notes = t.value; toast(error ? error.message : 'Note saved', !!error); });
    $$('[data-del]').forEach(b => b.onclick = async () => { if (!window.confirm('Delete this sign-up permanently?')) return; const { error } = await sb.from('interest').delete().eq('id', b.dataset.del);
      if (error) return toast(error.message, true); data.splice(data.findIndex(r => r.id == b.dataset.del), 1); draw(); toast('Deleted'); });
  };
  $('#q').oninput = draw; $('#qs').onchange = draw; draw();
  $('#csv').onclick = () => { const cols = ['created_at', 'full_name', 'email', 'mobile', 'date_of_birth', 'nationality', 'residence', 'instagram', 'tiktok', 'status', 'notes'];
    const xk = [...new Set([...(S.reg.content.custom || []).map(c => c.label), ...data.flatMap(r => Object.keys(r.extra || {}))])];
    const q = v => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
    const csv = [[...cols, ...xk].map(q).join(','), ...data.map(r => [...cols.map(c => q(r[c])), ...xk.map(k => q((r.extra || {})[k]))].join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); a.download = `bp-signups-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); };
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
    const nm = data.filter(p => p.role === 'subscriber').length; $('#mc').textContent = `${nm} member${nm === 1 ? '' : 's'} · ${data.filter(p => p.role === 'user').length} waiting`;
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

/* polls */
async function tabPolls(m) {
  m.innerHTML = `<h2>Fan vote & polls</h2><p class="muted"><b>Fan Vote</b> polls show on the public Vote page. <b>After Dark</b> polls only show to members on the cheeky page. Each member gets one vote per poll.</p><div id="qe"></div><div class="sbar"><button class="btn sm" id="nq">+ New poll</button></div><div id="ql">Loading…</div>`;
  const { data, error } = await sb.from('polls').select('*').order('kind').order('sort').order('created_at', { ascending: false });
  if (error) { $('#ql').innerHTML = `<div class="msg err">${esc(error.message)}</div>`; return; }
  const res = {}; await Promise.all(data.map(async p => { const { data: r } = await sb.rpc('poll_results', { p_poll: p.id }); res[p.id] = {}; (r || []).forEach(x => res[p.id][x.choice] = Number(x.votes)); }));
  const editor = p => {
    p = clone(p || { kind: 'vote', question: '', details: '', options: [{ label: '', image: '' }, { label: '', image: '' }], is_open: true, show_results: true, sort: 0 });
    const draw = () => { $('#qe').innerHTML = `<div class="panel"><h3>${p.id ? 'Edit poll' : 'New poll'}</h3>
     <div class="row2"><div class="fld"><label>Where it shows</label><select id="qk"><option value="vote" ${p.kind === 'vote' ? 'selected' : ''}>Fan Vote page (public)</option><option value="spicy" ${p.kind === 'spicy' ? 'selected' : ''}>After Dark (members only)</option></select><div class="hint">Pick this before adding photos. After Dark photos are stored privately.</div></div><div class="fld"><label>Order (lower shows first)</label><input id="qs" type="number" value="${+p.sort || 0}"></div></div>
     <div class="fld"><label>Question</label><input id="qq" value="${esc(p.question)}" placeholder="e.g. Who’s your Fan Favourite?"></div><div class="fld"><label>Extra text (optional)</label><textarea id="qd" rows="2">${esc(p.details)}</textarea></div>
     <div class="fld"><label>Choices (${p.options.length})</label>${p.options.map((o, i) => `<div class="item"><div class="imgf"><span class="qimg" data-qi="${i}"></span><input data-ql="${i}" value="${esc(o.label)}" placeholder="Choice ${i + 1}"><label class="btn sm" style="cursor:pointer">Photo<input type="file" accept="image/*" hidden data-qf="${i}"></label>${o.image ? `<button class="ibtn" data-qc="${i}">No photo</button>` : ''}<button class="ibtn del" data-qr="${i}" ${p.options.length > 2 ? '' : 'disabled'}>Delete</button></div></div>`).join('')}<button class="btn sm" id="qa">+ Add choice</button></div>
     <label class="tog"><input type="checkbox" id="qo" ${p.is_open ? 'checked' : ''}> Open for voting</label><label class="tog"><input type="checkbox" id="qr" ${p.show_results ? 'checked' : ''}> Show results to members after they vote</label>
     <button class="btn sm" id="qsave">Save poll</button> <button class="btn sm ghost" style="color:var(--p)" id="qcancel">Cancel</button></div>`;
      const keep = () => { p.kind = $('#qk').value; p.sort = +$('#qs').value || 0; p.question = $('#qq').value; p.details = $('#qd').value; p.is_open = $('#qo').checked; p.show_results = $('#qr').checked; $$('[data-ql]').forEach(x => p.options[+x.dataset.ql].label = x.value); };
      p.options.forEach(async (o, i) => { if (!o.image) return; let u = o.image; if (!/^https?:/.test(u)) { const { data: s } = await sb.storage.from('members-media').createSignedUrl(u, 600); u = s?.signedUrl || ''; } const el = $(`[data-qi="${i}"]`); if (el && u) el.innerHTML = `<img src="${esc(u)}" alt="">`; });
      $('#qa').onclick = () => { keep(); p.options.push({ label: '', image: '' }); draw(); };
      $$('[data-qr]').forEach(b => b.onclick = () => { keep(); p.options.splice(+b.dataset.qr, 1); draw(); });
      $$('[data-qc]').forEach(b => b.onclick = () => { keep(); p.options[+b.dataset.qc].image = ''; draw(); });
      $$('[data-qf]').forEach(f => f.onchange = async e => { keep(); const file = e.target.files[0]; if (!file) return; const u = await uploadPublic(file, p.kind === 'spicy' ? 'members-media' : 'site-media'); if (u) { p.options[+f.dataset.qf].image = u; draw(); } });
      $('#qcancel').onclick = () => $('#qe').innerHTML = '';
      $('#qsave').onclick = async () => { keep(); const options = p.options.map(o => ({ label: o.label.trim(), image: o.image || '' })).filter(o => o.label || o.image);
        if (!p.question.trim()) return toast('Add a question first.', true); if (options.length < 2) return toast('Add at least two choices.', true);
        if (p.id && res[p.id] && Object.keys(res[p.id]).length && options.length < (data.find(x => x.id === p.id).options || []).length && !window.confirm('This poll already has votes. Removing choices can mix up the results. Save anyway?')) return;
        const row = { kind: p.kind, question: p.question.trim(), details: p.details, options, is_open: p.is_open, show_results: p.show_results, sort: p.sort };
        const { error } = p.id ? await sb.from('polls').update(row).eq('id', p.id) : await sb.from('polls').insert(row);
        if (error) return toast(error.message, true); toast('Poll saved'); tabPolls(m); };
      $('#qe').scrollIntoView({ behavior: 'smooth' });
    };
    draw();
  };
  $('#nq').onclick = () => editor();
  $('#ql').innerHTML = data.length ? data.map(p => { const r = res[p.id] || {}; const tot = Object.values(r).reduce((a, b) => a + b, 0);
    return `<div class="panel"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>${esc(p.question)}</b> <span class="pill ${p.kind === 'spicy' ? 'admin' : 'subscriber'}">${p.kind === 'spicy' ? 'After Dark' : 'Fan Vote'}</span> <span class="pill user">${p.is_open ? 'Open' : 'Closed'}</span><div class="muted" style="font-size:13px">${tot} vote${tot === 1 ? '' : 's'}</div></div>
     <button class="ibtn" data-qt="${p.id}">${p.is_open ? 'Close voting' : 'Reopen'}</button><button class="ibtn" data-qe="${p.id}">Edit</button><button class="ibtn" data-qz="${p.id}">Reset votes</button><button class="ibtn del" data-qd="${p.id}">Delete</button></div>
     <div class="res">${(p.options || []).map((o, i) => { const pc = tot ? Math.round(100 * (r[i] || 0) / tot) : 0; return `<div class="rrow"><span>${esc(o.label || 'Choice ' + (i + 1))}</span><div class="rb"><i style="width:${pc}%"></i></div><b>${r[i] || 0}</b></div>`; }).join('')}</div></div>`; }).join('') : '<div class="empty">No polls yet. Press "New poll" to add one, for example "Who’s your Fan Favourite?" with each player as a choice.</div>';
  $$('[data-qe]').forEach(b => b.onclick = () => editor(data.find(p => p.id == b.dataset.qe)));
  $$('[data-qt]').forEach(b => b.onclick = async () => { const p = data.find(x => x.id == b.dataset.qt); const { error } = await sb.from('polls').update({ is_open: !p.is_open }).eq('id', p.id); if (error) return toast(error.message, true); tabPolls(m); });
  $$('[data-qz]').forEach(b => b.onclick = async () => { if (!window.confirm('Clear every vote on this poll? Members will be able to vote again.')) return; const { error } = await sb.from('poll_votes').delete().eq('poll_id', b.dataset.qz); if (error) return toast(error.message, true); toast('Votes cleared'); tabPolls(m); });
  $$('[data-qd]').forEach(b => b.onclick = async () => { if (!window.confirm('Delete this poll and its votes?')) return; const { error } = await sb.from('polls').delete().eq('id', b.dataset.qd); if (error) return toast(error.message, true); toast('Deleted'); tabPolls(m); });
}
async function tabLounge(m) {
  m.innerHTML = '<h2>After Dark page</h2><p class="muted">Loading…</p>';
  const { data, error } = await sb.from('members_content').select('data').eq('id', 'lounge').maybeSingle();
  if (error) { m.innerHTML += `<div class="msg err">${esc(error.message)}</div>`; return; }
  const L = { ...LOUNGE, ...(data?.data || {}) }; const F = [['title', 'Page name (also the members menu label)'], ['eyebrow', 'Small heading'], ['intro', 'Intro', 1], ['warning', '21+ warning shown before entering', 1], ['wheel_title', 'Dare wheel title'], ['wheel_button', 'Spin button text'], ['polls_title', 'Polls heading'], ['polls_empty', 'Text when there are no polls'], ['gallery_title', 'Photos & videos heading']];
  m.innerHTML = `<h2>After Dark page</h2><p class="muted">The cheeky, members-only page. Only approved members can see it, after confirming they’re 21+. Add its polls in the “Fan vote & polls” tab and pick “After Dark”. To add photos and videos, open the page and press “✏️ Edit photos & videos”.</p><div class="panel">
   ${F.map(([k, l, ta]) => `<div class="fld"><label>${esc(l)}</label>${ta ? `<textarea rows="2" data-lk="${k}">${esc(L[k])}</textarea>` : `<input data-lk="${k}" value="${esc(L[k])}">`}</div>`).join('')}
   <div class="fld"><label>Dares on the wheel (one per line, 2 to 16 work best)</label><textarea rows="9" id="ldares">${esc((L.dares || []).join('\n'))}</textarea></div>
   <button class="btn sm" id="lsave">Save changes</button> <a class="btn sm ghost" style="color:var(--p)" href="#lounge">View page</a></div>`;
  $('#lsave').onclick = async () => { const d = {}; $$('[data-lk]').forEach(x => d[x.dataset.lk] = x.value); d.dares = $('#ldares').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 24);
    const { data: cur } = await sb.from('members_content').select('data').eq('id', 'lounge').maybeSingle(); d.gallery = cur?.data?.gallery || [];
    const { error } = await sb.from('members_content').upsert({ id: 'lounge', data: d }); if (error) return toast('Could not save: ' + error.message, true); S.lounge = { ...LOUNGE, ...d }; toast('Saved'); };
}

/* prize pool: the boxes on the site live in the page content (the old totals table is no longer shown anywhere) */
function tabPrize(m) { tabContent(m, 'prize'); }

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
  const f = await sb.from('polls').select('id').limit(1); add(!f.error, 'Voting tables (0004) installed', f.error?.message);
  const g = await anon.from('members_content').select('id').limit(1); add(!!g.error || (g.data || []).length === 0, 'Public cannot read After Dark content', 'Re-run 0004_polls_and_lounge.sql.');
  const h = await anon.rpc('cast_vote', { p_poll: 1, p_choice: 0 }); add(!!h.error, 'Public cannot vote without an account', 'Re-run 0004_polls_and_lounge.sql.');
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
