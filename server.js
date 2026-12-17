// Smiths Falls Bears player portal.
// Private portal: each player sees ONLY their own clips, enforced server-side.
// Coaches see every player and can add clips, notes and coach videos.
// Clips are unlisted YouTube videos, or MP4 files in clips/ at the repo root
// served by the portal itself. The portal stores links and file names only;
// video files live in clips/, never under public/, so they are never served
// without login.
//
// Run:  npm install && node seed.js && npm start
// Env:  PORT (default 3000), SESSION_SECRET (set a long random value in production),
//       DB_PATH (default ./data/bears-portal.db)
//       Email (optional, see email.js): SMTP_HOST, SMTP_PORT, SMTP_SECURE,
//       SMTP_USER, SMTP_PASS, SMTP_FROM, PORTAL_URL.
//       Without SMTP set, change notifications are recorded in the activity
//       log only and no email is sent.
//       Direct video upload (optional): GITHUB_TOKEN — a GitHub token with
//       contents:write on this repo, stored once as a Render env var. The
//       portal server uses it to push an uploaded MP4 into clips/ via the
//       GitHub Contents API. Coaches never see it or type it. Without it,
//       the upload box is refused with a plain message and YouTube links
//       still work. RENDER_DEPLOY_HOOK — a Render deploy-hook URL; after a
//       successful push the portal fires it so the new file is served after
//       the deploy finishes (about 1-2 minutes). Without it, no deploy is
//       triggered and the clip waits for the next deploy.

const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { openDb } = require('./db');
const { notifyChange } = require('./email');

const app = express();
let db; // opened by main() before the server starts listening
const PORT = process.env.PORT || 3000;

// Render (and Cloudflare) terminate TLS at the proxy, so the app itself sees
// plain HTTP. Without this, req.secure is false and the Secure session cookie
// (COOKIE_SECURE=true on Render) is never set, so login silently fails.
app.set('trust proxy', 1);

app.use(express.urlencoded({ extended: false }));
// Team logo and other static assets (Bears logo lives in public/).
app.use('/public', express.static(path.join(__dirname, 'public')));
// ---- PWA: installable app shell. Only static icons/manifest/offline page are
// cached by the service worker; private pages, plans and videos never are.
app.get('/manifest.webmanifest', (req, res) => {
  res.type('application/manifest+json').json({
    name: 'Smiths Falls Bears Player Portal', short_name: 'Bears Portal',
    description: 'Private Smiths Falls Bears player development portal',
    start_url: '/', scope: '/', display: 'standalone', orientation: 'portrait',
    background_color: '#111111', theme_color: '#111111',
    icons: [
      { src: '/public/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/public/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/public/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  });
});
app.get('/offline', (req, res) => {
  res.type('html').send('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Offline | Bears Portal</title><style>body{background:#111;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:48px 20px}img{width:140px}h1{color:#ffd400}</style></head><body><img src="/public/icon-192.png" alt="Bears logo"><h1>You are offline</h1><p>Reconnect to the internet, then reopen the Bears Portal. Your clips and plan need a connection.</p></body></html>');
});
app.get('/sw.js', (req, res) => {
  res.type('application/javascript').set('Service-Worker-Allowed', '/').send(`
const CACHE = 'bears-portal-shell-v1';
const SHELL = ['/offline', '/manifest.webmanifest', '/public/icon-192.png', '/public/icon-512.png', '/public/icon-maskable-512.png', '/public/apple-touch-icon.png', '/public/bears-logo.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Static shell assets only: cache-first. Everything else (pages, plans,
  // clip videos, API) goes to the network and is never stored on the device.
  if (SHELL.includes(url.pathname)) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
    return;
  }
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.match('/offline')));
  }
});
`);
});

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    // In production behind HTTPS, set secure: true (see DEPLOY.md).
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  },
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Extract an 11-char YouTube video id from a URL. Accepts watch, youtu.be,
// embed and Shorts links. Returns null when the URL is not a valid YouTube link.
function parseYouTubeId(input) {
  if (!input) return null;
  const url = String(input).trim();
  const patterns = [
    /(?:youtube\.com\/watch\?[^#]*v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/v\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m) return m[1];
  }
  // Bare 11-char id pasted on its own.
  if (/^[A-Za-z0-9_-]{11}$/.test(url)) return url;
  return null;
}

// A coach video is either a YouTube link (embedded) or a Loom link (embedded
// via Loom's embed URL) or any other link (shown as a plain link).
function parseCoachVideo(input) {
  if (!input) return { url: null, youtubeId: null, loomEmbed: null };
  const url = String(input).trim();
  const yt = parseYouTubeId(url);
  if (yt) return { url, youtubeId: yt, loomEmbed: null };
  const loom = url.match(/loom\.com\/(?:share|embed)\/([A-Za-z0-9_-]+)/);
  if (loom) return { url, youtubeId: null, loomEmbed: `https://www.loom.com/embed/${loom[1]}` };
  if (/^https?:\/\//.test(url)) return { url, youtubeId: null, loomEmbed: null };
  return { url: null, youtubeId: null, loomEmbed: null };
}

async function getUserById(id) {
  return db.prepare('SELECT id, username, display_name, role, number, position FROM users WHERE id = ?').get(id);
}
async function getUserByUsername(username) {
  return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
}
async function listPlayers() {
  return db.prepare("SELECT id, username, display_name, role, number, position FROM users WHERE role = 'player' ORDER BY (number IS NULL), CAST(number AS INTEGER), display_name").all();
}
async function getClipsForPlayer(playerId) {
  return db.prepare('SELECT * FROM clips WHERE player_id = ? ORDER BY created_at DESC, id DESC').all(playerId);
}

// ---------------------------------------------------------------------------
// Auth middleware. Privacy is enforced here, server-side, on every route.
// ---------------------------------------------------------------------------

async function requireLogin(req, res, next) {
  if (!req.session.userId) return res.redirect('/login');
  const user = await getUserById(req.session.userId);
  if (!user) { req.session.destroy(() => {}); return res.redirect('/login'); }
  req.user = user;
  next();
}

function requireCoach(req, res, next) {
  if (req.user.role !== 'coach') return res.status(403).send(page('Not allowed', `<p>Coaches only.</p><p><a href="/">Back to your page</a></p>`, req.user));
  next();
}

// Development plans are edited by coaches only (Dec 9, 2026). Players can
// view their own plan but cannot edit it; the edit routes use requireCoach.

// Activity log + notifications. Every plan, clip, note and coach-video
// change is recorded in activity_log (the reliable record) and emailed to
// the coaches and the affected player (best effort, never blocking a save).
async function logActivity(actor, player, action, detail) {
  try {
    await db.prepare('INSERT INTO activity_log (actor_id, actor_name, player_id, player_name, action, detail) VALUES (?, ?, ?, ?, ?, ?)')
      .run(actor ? actor.id : null, actor ? actor.display_name : 'System', player.id, player.display_name, action, detail || '');
  } catch (e) {
    console.log('Activity log failed:', e.message);
  }
}

// Record one or more changes: log each one, then send ONE email naming the
// first change and listing the rest. The email send is fire-and-forget; it
// never blocks the request and never fails it.
async function recordChanges(actor, player, changes) {
  if (!changes || !changes.length) return;
  for (const c of changes) await logActivity(actor, player, c.action, c.detail);
  const detail = changes.map((c) => c.detail || c.action).filter(Boolean).join('; ');
  try {
    const p = notifyChange(db, {
      playerId: player.id,
      playerName: player.display_name,
      actorName: actor.display_name,
      action: changes[0].action,
      detail,
    });
    if (p && p.catch) p.catch((e) => console.log('Email notify failed:', e.message));
  } catch (e) {
    console.log('Email notify failed:', e.message);
  }
}

// CSRF: one token per session, checked on every POST.
function csrfToken(req) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(16).toString('hex');
  return req.session.csrf;
}
function checkCsrf(req, res, next) {
  if (req.body._csrf !== req.session.csrf) return res.status(403).send('Bad request (bad form token). Please go back and try again.');
  next();
}

// ---------------------------------------------------------------------------
// HTML. Server-rendered, mobile-first, team colours: yellow, black, white.
// ---------------------------------------------------------------------------

const CSS = `
  :root{--yellow:#ffd400;--yellow2:#fff36b;--gold:#b8860b;--ink:#070708;--panel:#14161c;--panel2:#222632;--line:#343a48;--text:#f7f7f2;--muted:#aeb4c2}
  *{box-sizing:border-box}
  html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
  html{background:#030405}
  body{margin:0;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--text);overflow-wrap:break-word;min-height:100vh;background:#030405 url("/public/arena-premium.webp?v=balanced2") center 42%/cover no-repeat fixed}
  /* Full-page backdrop: dark arena, golden lights, ice filling the entire screen on every page */
  body::before{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.22),rgba(0,0,0,.02) 34%,rgba(0,0,0,.04) 68%,rgba(0,0,0,.30)),radial-gradient(ellipse at 50% 42%,transparent 0 46%,rgba(0,0,0,.26) 92%)}
  body>header,body>main,body>footer{position:relative;z-index:1}
  header{background:linear-gradient(180deg,rgba(20,22,28,.55),rgba(0,0,0,.62))!important;backdrop-filter:blur(12px) saturate(140%);-webkit-backdrop-filter:blur(12px) saturate(140%)}
  .card,.filters,.login-card{background:linear-gradient(155deg,rgba(255,255,255,.10),transparent 34%),linear-gradient(180deg,rgba(28,32,42,.78),rgba(10,12,17,.84))!important;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
  .player-list a{background:linear-gradient(120deg,rgba(255,212,0,.14),transparent 42%),linear-gradient(180deg,rgba(38,43,56,.80),rgba(12,14,19,.86))!important;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
  main>p,footer,.hero{color:#fff;text-shadow:0 2px 0 #000,0 4px 16px rgba(0,0,0,.95)}
  img,video,iframe{max-width:100%}
  header{position:sticky;top:0;z-index:40;color:#fff;padding:12px 16px;background:linear-gradient(180deg,rgba(42,45,56,.96),rgba(8,8,10,.94) 58%,rgba(0,0,0,.97));backdrop-filter:blur(16px) saturate(150%);-webkit-backdrop-filter:blur(16px) saturate(150%);border-bottom:3px solid var(--yellow);box-shadow:0 18px 42px rgba(0,0,0,.72),inset 0 1px 0 rgba(255,255,255,.18),inset 0 -8px 18px rgba(0,0,0,.55)}
  header .inner{max-width:1060px;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px;perspective:900px}
  header h1{font-size:19px;margin:0;letter-spacing:1.2px;font-weight:950;text-transform:uppercase;display:flex;align-items:center;gap:13px;min-width:0;text-shadow:0 2px 0 #000,0 8px 22px rgba(0,0,0,.8)}
  header h1 .logo{height:50px;width:auto;flex:none;background:linear-gradient(145deg,#fff,#dfe3ea);border-radius:14px;padding:3px;transform:rotateX(8deg) rotateY(-10deg);transform-style:preserve-3d;box-shadow:8px 10px 22px rgba(0,0,0,.72),-2px -2px 0 rgba(255,255,255,.75) inset,3px 4px 0 rgba(255,212,0,.9);transition:transform .35s cubic-bezier(.2,.9,.25,1.4)}
  header h1:hover .logo{transform:rotateX(0) rotateY(8deg) translateY(-3px) scale(1.05)}
  header h1 .sub{display:block;font-size:10px;letter-spacing:3px;color:var(--yellow);font-weight:900;margin-top:2px;text-shadow:0 0 14px rgba(255,212,0,.65)}
  header a{color:#fff;text-decoration:none;font-size:14px;font-weight:800}
  header nav{display:flex;flex-wrap:wrap;align-items:center;gap:7px}
  header nav .who{color:var(--yellow);font-size:13px;font-weight:900;letter-spacing:.4px;margin-right:6px;text-shadow:0 0 12px rgba(255,212,0,.45)}
  header nav a{display:inline-flex;align-items:center;min-height:42px;padding:8px 14px;border:1px solid rgba(255,255,255,.18);border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 48%,rgba(0,0,0,.28));box-shadow:0 5px 0 rgba(0,0,0,.72),0 10px 20px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .16s,box-shadow .16s,border-color .16s,color .16s}
  header nav a:hover{border-color:var(--yellow);color:var(--yellow);transform:translateY(-3px);box-shadow:0 8px 0 rgba(0,0,0,.72),0 16px 28px rgba(0,0,0,.55),0 0 18px rgba(255,212,0,.18),inset 0 1px 0 rgba(255,255,255,.4)}
  header nav a:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.8),0 5px 12px rgba(0,0,0,.5),inset 0 2px 8px rgba(0,0,0,.45)}
  main{max-width:1060px;margin:0 auto;padding:30px 18px 10px;perspective:1200px}
  h2{font-size:clamp(29px,5vw,44px);line-height:1.04;margin:8px 0 16px;font-weight:950;letter-spacing:.3px;text-transform:uppercase;text-shadow:0 2px 0 #000,0 10px 28px rgba(0,0,0,.75)}
  h2:after{content:"";display:block;width:78px;height:6px;background:linear-gradient(90deg,var(--yellow2),var(--yellow),#9a7400);border-radius:99px;margin-top:13px;box-shadow:0 4px 0 rgba(0,0,0,.65),0 8px 18px rgba(255,212,0,.35),inset 0 1px 0 rgba(255,255,255,.8)}
  h3{font-size:18px;margin:22px 0 10px;font-weight:900;letter-spacing:.2px;text-shadow:0 3px 12px rgba(0,0,0,.7)}
  h4{font-size:15px;margin:18px 0 6px;color:var(--yellow);letter-spacing:.3px}
  .card{position:relative;background:linear-gradient(155deg,rgba(255,255,255,.10),transparent 34%),linear-gradient(180deg,var(--panel2),var(--panel) 58%,#0d0f14);border:1px solid rgba(255,255,255,.13);border-radius:22px;padding:21px;margin:0 0 19px;box-shadow:0 26px 55px rgba(0,0,0,.62),0 7px 0 rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -14px 28px rgba(0,0,0,.34);transform-style:preserve-3d;transition:transform .28s cubic-bezier(.2,.8,.25,1),box-shadow .28s}
  .card:hover{transform:translateY(-4px) rotateX(1.2deg);box-shadow:0 36px 70px rgba(0,0,0,.72),0 10px 0 rgba(0,0,0,.5),0 0 0 1px rgba(255,212,0,.12),inset 0 1px 0 rgba(255,255,255,.28),inset 0 -14px 28px rgba(0,0,0,.34)}
  .video{position:relative;width:100%;padding-top:56.25%;border-radius:18px;overflow:hidden;background:#000;border:1px solid rgba(255,255,255,.2);box-shadow:0 28px 60px rgba(0,0,0,.78),0 7px 0 rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,255,255,.08),0 0 34px rgba(255,212,0,.10)}
  .video iframe,.video video{position:absolute;top:0;left:0;width:100%;height:100%;border:0}
  .badge{display:inline-block;font-size:11px;font-weight:950;letter-spacing:1px;padding:6px 12px;border-radius:999px;margin-right:6px;text-transform:uppercase;box-shadow:0 4px 0 rgba(0,0,0,.62),0 9px 18px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.75)}
  .badge.good{background:linear-gradient(180deg,var(--yellow2),var(--yellow) 55%,#d9ae00);color:#111}
  .badge.work{background:linear-gradient(180deg,#fff,#cfd5df);color:#111}
  .badge.example{background:linear-gradient(180deg,#4a5162,#252a35);color:#fff}
  .meta{color:var(--muted);font-size:13px;margin:8px 0;line-height:1.5}
  .note{white-space:pre-wrap;margin:8px 0;line-height:1.6;color:#eceee9}
  .btn{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:48px;color:#111;border:1px solid rgba(255,255,255,.55);border-radius:999px;padding:11px 21px;font-size:15px;cursor:pointer;text-decoration:none;font-weight:950;letter-spacing:.3px;text-align:center;background:linear-gradient(180deg,#fffbd1 0%,var(--yellow2) 18%,var(--yellow) 52%,#e0b400 82%,#a97e00 100%);box-shadow:0 7px 0 #7a5c00,0 16px 30px rgba(0,0,0,.58),0 0 24px rgba(255,212,0,.20),inset 0 2px 0 rgba(255,255,255,.9),inset 0 -7px 13px rgba(122,92,0,.38);text-shadow:0 1px 0 rgba(255,255,255,.55);transition:transform .14s,box-shadow .14s,filter .14s;transform-style:preserve-3d}
  .btn:hover{transform:translateY(-4px) scale(1.015);filter:brightness(1.06);box-shadow:0 11px 0 #7a5c00,0 24px 40px rgba(0,0,0,.65),0 0 36px rgba(255,212,0,.34),inset 0 2px 0 rgba(255,255,255,.95),inset 0 -7px 13px rgba(122,92,0,.35)}
  .btn:active{transform:translateY(5px);box-shadow:0 1px 0 #7a5c00,0 7px 16px rgba(0,0,0,.6),inset 0 4px 12px rgba(122,92,0,.5)}
  .btn.secondary{color:#fff;border-color:rgba(255,255,255,.22);background:linear-gradient(180deg,#454c5e,#20242f 55%,#11141b);text-shadow:0 2px 3px #000;box-shadow:0 7px 0 #050607,0 16px 30px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.32),inset 0 -8px 14px rgba(0,0,0,.5)}
  .btn.secondary:hover{border-color:var(--yellow);color:var(--yellow);box-shadow:0 11px 0 #050607,0 24px 40px rgba(0,0,0,.68),0 0 26px rgba(255,212,0,.18),inset 0 2px 0 rgba(255,255,255,.36)}
  .btn.secondary:active{box-shadow:0 1px 0 #050607,0 7px 16px rgba(0,0,0,.6),inset 0 4px 12px rgba(0,0,0,.65)}
  .btn.danger{background:linear-gradient(180deg,#333,#050505);color:#fff;border-color:#666d7c;box-shadow:0 7px 0 #000,0 16px 30px rgba(0,0,0,.65),inset 0 2px 0 rgba(255,255,255,.3)}
  .btn.small{min-height:42px;padding:8px 16px;font-size:14px}
  label{display:block;font-weight:900;font-size:13px;letter-spacing:.6px;text-transform:uppercase;color:#e2e5ec;margin:16px 0 6px;text-shadow:0 2px 8px #000}
  input[type=text],input[type=password],input[type=date],input[type=file],select,textarea{width:100%;min-height:52px;padding:12px 14px;font-size:16px;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:15px;background:linear-gradient(180deg,#07080b,#151922);outline:none;box-shadow:inset 0 5px 14px rgba(0,0,0,.82),inset 0 -1px 0 rgba(255,255,255,.13),0 1px 0 rgba(255,255,255,.06);transition:border-color .18s,box-shadow .18s,transform .18s}
  input:focus,select:focus,textarea:focus{border-color:var(--yellow);transform:translateY(-1px);box-shadow:inset 0 5px 14px rgba(0,0,0,.82),0 0 0 3px rgba(255,212,0,.22),0 12px 26px rgba(0,0,0,.5),0 0 24px rgba(255,212,0,.16)}
  textarea{min-height:100px}
  .row{display:flex;gap:11px;flex-wrap:wrap;align-items:center}
  .player-list{display:grid;grid-template-columns:1fr 1fr;gap:14px;perspective:1100px}
  .player-row{display:flex;gap:9px;align-items:stretch;margin:0;transform-style:preserve-3d}
  .player-row>a:first-child{flex:1;margin:0}
  .player-list a{position:relative;display:flex;align-items:center;color:#fff;text-decoration:none;font-weight:900;min-height:66px;padding:16px;border-radius:18px;border:1px solid rgba(255,255,255,.14);border-left:6px solid var(--yellow);background:linear-gradient(120deg,rgba(255,212,0,.13),transparent 42%),linear-gradient(180deg,#2a2f3c,#151922 58%,#0c0e13);box-shadow:0 16px 34px rgba(0,0,0,.58),0 6px 0 rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.24),inset 0 -12px 22px rgba(0,0,0,.36);transition:transform .22s cubic-bezier(.2,.85,.25,1.25),box-shadow .22s,border-color .22s}
  .player-list a:hover{transform:translateY(-6px) rotateX(4deg) rotateY(-2deg) scale(1.012);border-color:rgba(255,212,0,.8);box-shadow:0 28px 52px rgba(0,0,0,.72),0 11px 0 rgba(0,0,0,.55),0 0 30px rgba(255,212,0,.16),inset 0 1px 0 rgba(255,255,255,.32)}
  .player-list a:active{transform:translateY(3px);box-shadow:0 7px 18px rgba(0,0,0,.62),0 1px 0 rgba(0,0,0,.7),inset 0 4px 14px rgba(0,0,0,.5)}
  .player-list a span{color:var(--muted);font-weight:650}
  .player-row .planlink{display:flex;align-items:center;justify-content:center;min-height:48px;color:#ffd400;border:2px solid #ffd400;border-radius:18px;padding:12px 17px;text-decoration:none;font-weight:950;font-size:15px;letter-spacing:.02em;text-shadow:0 2px 8px rgba(0,0,0,.9),0 0 14px rgba(255,212,0,.55);white-space:nowrap;background:linear-gradient(180deg,rgba(45,45,45,.96),rgba(8,8,8,.98) 58%,#000);box-shadow:0 7px 0 #7a5c00,0 17px 32px rgba(0,0,0,.68),0 0 22px rgba(255,212,0,.28),inset 0 2px 0 rgba(255,255,255,.22);transition:transform .15s,box-shadow .15s,filter .15s}
  .player-row .planlink:hover{transform:translateY(-4px);filter:brightness(1.07);box-shadow:0 11px 0 #7a5c00,0 25px 42px rgba(0,0,0,.66),0 0 30px rgba(255,212,0,.3),inset 0 2px 0 rgba(255,255,255,.95)}
  .player-row .planlink:active{transform:translateY(5px);box-shadow:0 1px 0 #7a5c00,0 8px 17px rgba(0,0,0,.6),inset 0 4px 12px rgba(122,92,0,.5)}
  .error{background:linear-gradient(180deg,#3a3100,#211b00);color:#ffe14d;border:1px solid var(--yellow);border-radius:15px;padding:13px 15px;margin:0 0 14px;font-weight:900;box-shadow:0 14px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.2)}
  .ok{background:linear-gradient(180deg,var(--yellow2),var(--yellow));color:#111;border:0;border-radius:15px;padding:13px 15px;margin:0 0 14px;font-weight:950;box-shadow:0 6px 0 #7a5c00,0 16px 32px rgba(0,0,0,.55)}
  .copybtn{cursor:pointer}
  .filters{background:linear-gradient(155deg,rgba(255,255,255,.09),transparent 36%),linear-gradient(180deg,var(--panel2),var(--panel));border:1px solid rgba(255,255,255,.13);border-radius:20px;padding:17px;margin:0 0 19px;box-shadow:0 22px 48px rgba(0,0,0,.58),0 6px 0 rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.2)}
  .filters .row{gap:10px}.filters select{width:auto;flex:1;min-width:140px}
  .chips{display:inline-block;color:#111;background:linear-gradient(180deg,var(--yellow2),var(--yellow) 58%,#c99a00);font-size:13px;font-weight:950;letter-spacing:.4px;padding:8px 14px;border-radius:999px;margin:0 0 16px;box-shadow:0 5px 0 #7a5c00,0 13px 26px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.85)}
  .pager{display:flex;justify-content:space-between;align-items:center;margin:8px 0 18px}
  main a{color:var(--yellow)}
  main a.btn,main .player-list a{text-decoration:none}
  footer{text-align:center;color:#858c9b;font-size:12px;letter-spacing:1px;text-transform:uppercase;padding:28px 18px 42px;text-shadow:0 2px 8px #000}
  .stattable{width:100%;border-collapse:separate;border-spacing:0;margin:10px 0 6px;overflow:hidden;border-radius:16px;border:1px solid rgba(255,255,255,.14);box-shadow:0 20px 44px rgba(0,0,0,.58),inset 0 1px 0 rgba(255,255,255,.18)}
  .stattable th{background:linear-gradient(180deg,var(--yellow2),var(--yellow) 58%,#c99a00);color:#111;text-align:left;padding:12px 13px;font-size:13px;text-transform:uppercase;letter-spacing:.8px;box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -3px 7px rgba(122,92,0,.35)}
  .stattable td{background:linear-gradient(180deg,#171b24,#0e1118);border-top:1px solid var(--line);padding:11px 13px;font-size:15px}
  .stattable td.num{text-align:right;font-variant-numeric:tabular-nums;font-weight:900}
  ul.tight{margin:8px 0;padding-left:20px}ul.tight li{margin:6px 0;line-height:1.55;color:#eceee9}
  ul.tight li::marker{color:var(--yellow)}
  .hero{text-align:center;padding:30px 10px 10px;perspective:1000px}
  .hero img{width:164px;background:linear-gradient(145deg,#fff,#d8dee9);border-radius:28px;padding:9px;transform:rotateX(10deg) rotateY(-12deg);transform-style:preserve-3d;box-shadow:18px 26px 48px rgba(0,0,0,.78),-3px -3px 0 rgba(255,255,255,.8) inset,6px 7px 0 rgba(255,212,0,.92),0 0 58px rgba(255,212,0,.28);animation:bearfloat 4.5s ease-in-out infinite}
  @keyframes bearfloat{0%,100%{transform:rotateX(10deg) rotateY(-12deg) translateY(0)}50%{transform:rotateX(6deg) rotateY(9deg) translateY(-10px)}}
  .hero h2:after{margin:12px auto 0}
  .hero .motto{position:relative;isolation:isolate;display:block;max-width:680px;margin:24px auto 10px;padding:22px 10px 20px;border-top:2px solid rgba(255,227,107,.95);border-bottom:2px solid rgba(255,227,107,.95);background:radial-gradient(ellipse 78% 135% at 50% 50%,rgba(255,226,110,.48),rgba(255,190,0,.24) 42%,transparent 74%),linear-gradient(90deg,transparent,rgba(0,0,0,.58) 14%,rgba(0,0,0,.58) 86%,transparent);box-shadow:0 0 64px rgba(255,190,0,.52),inset 0 0 42px rgba(255,212,0,.24);font-size:clamp(18px,5.2vw,31px);font-weight:1000;letter-spacing:.13em;line-height:1.32;text-transform:uppercase;transform:perspective(700px) rotateX(7deg)}
  .hero .motto::before{content:"";position:absolute;z-index:-1;left:50%;top:-118px;width:150%;height:190px;transform:translateX(-50%);background:conic-gradient(from 180deg at 50% 0%,transparent 0deg,rgba(255,224,120,.20) 18deg,rgba(255,244,190,.42) 30deg,rgba(255,224,120,.20) 42deg,transparent 60deg);filter:blur(7px);pointer-events:none}
  .hero .motto::after{content:"";position:absolute;z-index:-1;left:8%;right:8%;bottom:-16px;height:28px;border-radius:50%;background:radial-gradient(ellipse,rgba(255,214,64,.55),rgba(255,170,0,.18) 48%,transparent 72%);filter:blur(7px);pointer-events:none}
  .hero .motto span{color:#ffe14d;text-shadow:0 1px 0 #fff7ae,0 2px 0 #e8b400,0 3px 0 #b57f00,0 4px 0 #7a5200,0 5px 0 #4d3200,0 8px 7px rgba(0,0,0,.95),0 0 22px rgba(255,199,0,.85),0 0 44px rgba(255,170,0,.45)}
  .hero p{color:var(--muted);letter-spacing:2.5px;text-transform:uppercase;font-size:12px;font-weight:900;text-shadow:0 0 16px rgba(255,212,0,.25)}
  .login-card{max-width:460px;margin:0 auto 18px}
  .login-card .btn{width:100%;margin-top:10px}
  @media(hover:none){.card:hover,.player-list a:hover{transform:none}}
  @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}html{scroll-behavior:auto}}
  @media(max-width:700px){
    header{padding:10px 14px}header .inner{flex-direction:column;align-items:stretch;gap:6px}
    header h1{font-size:16px}header h1 .logo{height:40px}
    header nav{gap:6px}header nav .who{flex-basis:100%;padding-top:2px}
    header nav a{min-height:40px;padding:8px 12px}
    main{padding:20px 13px 6px}.card{padding:16px;border-radius:19px}
    .player-list{grid-template-columns:1fr}
    .row>.btn,.row>form{flex:1 1 auto}.row>form .btn{width:100%}
    .filters select{flex-basis:100%;min-width:0}
    .stattable th,.stattable td{padding:9px;font-size:13px}
    .pager{gap:10px}.hero img{width:128px}
  }
`;

function page(title, body, user) {
  const nav = user
    ? `<nav><span class="who">${esc(user.display_name)} (${esc(user.role)})</span><a href="/">Home</a>${user.role === 'coach' ? '<a href="/coach/documents">Coach Docs</a>' : ''}<a href="/account/password">Change password</a><a href="/logout">Log out</a></nav>`
    : '';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#111111">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" type="image/png" href="/public/icon-192.png">
<link rel="apple-touch-icon" href="/public/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Bears Portal">
<title>${esc(title)} | Bears Player Portal</title><style>${CSS}</style></head>
<body><header><div class="inner"><h1><img src="/public/bears-logo.png" class="logo" alt="Smiths Falls Bears logo"><span>Smiths Falls Bears<span class="sub">Player Portal</span></span></h1>${nav}</div></header>
<main>${body}</main><footer>Private team portal. Do not share your login.</footer>
<script>
  document.querySelectorAll('.copybtn').forEach(function (b) {
    b.addEventListener('click', function () {
      var link = b.getAttribute('data-link');
      function done() { b.textContent = 'Copied!'; setTimeout(function () { b.textContent = 'Copy link to send to a scout'; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(link).then(done, function () { prompt('Copy this link:', link); }); }
      else { prompt('Copy this link:', link); }
    });
  });
</script>
<div id="installbar" hidden style="position:fixed;left:12px;right:12px;bottom:12px;background:linear-gradient(180deg,#fff36b,#ffd400 55%,#d9ae00);color:#111;border:1px solid rgba(255,255,255,.65);border-radius:22px;padding:18px;box-shadow:0 8px 0 #7a5c00,0 30px 65px rgba(0,0,0,.78),0 0 42px rgba(255,212,0,.28),inset 0 2px 0 rgba(255,255,255,.9);z-index:50">
  <strong>Get the Bears Portal app</strong>
  <p id="installtext" style="margin:6px 0 10px">Install it on your home screen for one-tap access.</p>
  <button id="installbtn" class="btn" type="button">Install app</button>
  <button id="installclose" class="btn" type="button" style="background:#111;color:#fff">Not now</button>
</div>
<script>
  if ('serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js').catch(function(){}); }
  (function () {
    var bar = document.getElementById('installbar');
    var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (standalone || localStorage.getItem('bears-install-dismissed')) return;
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; bar.hidden = false; });
    var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isIOS) {
      document.getElementById('installtext').textContent = 'Tap the Share button, then "Add to Home Screen" for one-tap access.';
      document.getElementById('installbtn').hidden = true;
      bar.hidden = false;
    }
    document.getElementById('installbtn').addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { bar.hidden = true; deferred = null; });
    });
    document.getElementById('installclose').addEventListener('click', function () {
      bar.hidden = true;
      try { localStorage.setItem('bears-install-dismissed', '1'); } catch (e) {}
    });
  })();
</script></body></html>`;
}

function clipCard(clip, user) {
  const isExample = /EXAMPLE/i.test(clip.title) || /EXAMPLE/i.test(clip.note);
  const tag = clip.tag === 'good'
    ? '<span class="badge good">KEEP DOING IT</span>'
    : '<span class="badge work">WORK ON</span>';
  const example = isExample ? '<span class="badge example">EXAMPLE &ndash; DELETE</span>' : '';
  // A clip is either a local MP4 file (played by the browser) or a YouTube
  // video (embedded). The file wins when one is set.
  const isFile = !!(clip.file && String(clip.file).trim());
  const watchUrl = isFile ? null : `https://www.youtube.com/watch?v=${clip.youtube_id}`;
  const playerHtml = isFile
    ? `<div class="video"><video controls playsinline preload="metadata" src="/clips/${clip.id}/video" title="${esc(clip.title)}"></video></div>`
    : `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(clip.youtube_id)}" allowfullscreen title="${esc(clip.title)}"></iframe></div>`;
  let coachVideo = '';
  if (clip.coach_video_url) {
    if (clip.coach_video_youtube_id) {
      coachVideo = `<h3>Coach video</h3><div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(clip.coach_video_youtube_id)}" allowfullscreen title="Coach video"></iframe></div>`;
    } else if (/loom\.com\/embed\//.test(clip.coach_video_url)) {
      coachVideo = `<h3>Coach video</h3><div class="video"><iframe src="${esc(clip.coach_video_url)}" allowfullscreen title="Coach video"></iframe></div>`;
    } else {
      coachVideo = `<p><a href="${esc(clip.coach_video_url)}" target="_blank" rel="noopener">Watch the coach video</a></p>`;
    }
  }
  const coachTools = user.role === 'coach' ? `
    <div class="row" style="margin-top:10px">
      <a class="btn secondary small" href="/coach/clips/${clip.id}/edit">Edit clip</a>
      <form method="post" action="/coach/clips/${clip.id}/delete" onsubmit="return confirm('Delete this clip?');" style="display:inline">
        <input type="hidden" name="_csrf" value="${esc(user.csrf)}">
        <button class="btn danger small" type="submit">Delete clip</button>
      </form>
    </div>` : '';
  return `<div class="card">
    ${playerHtml}
    <h3 style="margin-top:12px">${esc(clip.title)}</h3>
    <div>${tag}${example}</div>
    <p class="meta">${clip.game_date ? 'Game: ' + esc(clip.game_date) + ' &middot; ' : ''}Added ${esc(clip.created_at.slice(0, 10))}</p>
    ${clip.note ? `<p class="note">${esc(clip.note)}</p>` : ''}
    ${coachVideo}
    ${watchUrl ? `<p><button class="btn secondary small copybtn" data-link="${esc(watchUrl)}">Copy link to send to a scout</button></p>` : ''}
    ${coachTools}
  </div>`;
}

// ---------------------------------------------------------------------------
// Development plans. One current plan per player, stored as JSON.
// A player may only see their own plan; a coach may see and edit any plan.
// Plans are edited by coaches only (Dec 9, 2026). The plan page shows who
// last updated it and when.
// ---------------------------------------------------------------------------

async function getPlanForPlayer(playerId) {
  const row = await db.prepare(
    'SELECT dp.plan_json, dp.updated_at, u.display_name AS updated_by_name FROM dev_plans dp LEFT JOIN users u ON u.id = dp.updated_by WHERE dp.player_id = ?'
  ).get(playerId);
  if (!row) return null;
  try {
    return { plan: JSON.parse(row.plan_json), updated_at: row.updated_at, updated_by_name: row.updated_by_name || null };
  } catch (e) { return null; }
}

async function savePlanForPlayer(playerId, plan, updatedById) {
  const json = JSON.stringify(plan);
  const existing = await db.prepare('SELECT id FROM dev_plans WHERE player_id = ?').get(playerId);
  if (existing) {
    await db.prepare("UPDATE dev_plans SET plan_json = ?, updated_at = datetime('now'), updated_by = ? WHERE player_id = ?").run(json, updatedById, playerId);
  } else {
    await db.prepare("INSERT INTO dev_plans (player_id, plan_json, updated_by) VALUES (?, ?, ?)").run(playerId, json, updatedById);
  }
}

// Blank plan skeleton for a player with no plan yet (coach creates it by
// editing). Section labels follow the player's position.
function blankPlan(kind) {
  const skater = kind !== 'goalie';
  return {
    kind: skater ? 'skater' : 'goalie',
    stats: {},
    stats_note: '',
    identity: '',
    identity_bullets: [],
    projected_role: '',
    identity_keys: [{ title: '', bullets: [] }, { title: '', bullets: [] }, { title: '', bullets: [] }, { title: '', bullets: [] }],
    skills: (skater
      ? ['Shooting', 'Skating', 'Puck Skills', 'Compete / Strength', 'Offensive Hockey Sense', 'Defensive Hockey Sense']
      : ['Positioning', 'Movement', 'Rebound Control', 'Puck Handling', 'Reads', 'Compete / Strength']
    ).map((label) => ({ label, text: '' })),
    off_tech: Array.from({ length: 5 }, () => ({ title: '', text: '' })),
    off_drills: [],
    def_tech: Array.from({ length: 5 }, () => ({ title: '', text: '' })),
    def_drills: [],
  };
}

function planSectionHeading(plan, which) {
  if (plan.kind === 'goalie') {
    if (which === 'off') return 'Puck-Handling and Breakout Skills';
    if (which === 'off_drills') return 'Key Puck-Handling Drills';
    if (which === 'def') return 'Defensive Technical / Tactical Skills';
    if (which === 'def_drills') return 'Key Defensive Drills';
  }
  if (which === 'off') return 'Offensive Technical / Tactical Skills';
  if (which === 'off_drills') return 'Key Offensive Drills';
  if (which === 'def') return 'Defensive Technical / Tactical Skills';
  if (which === 'def_drills') return 'Key Defensive Drills';
  return '';
}

function renderPlan(plan, player) {
  const pos = player.position === 'goalie' ? 'G' : (plan.kind === 'goalie' ? 'G' : '');
  const statRows = Object.entries(plan.stats || {}).map(([k, v]) =>
    `<tr><td>${esc(k)}</td><td class="num">${esc(v)}</td></tr>`).join('');
  const stats = statRows ? `<div class="card"><h3>Season Stats</h3>
    <table class="stattable"><tr><th>Stat</th><th style="text-align:right">Regular Season</th></tr>${statRows}</table>
    ${plan.stats_note ? `<p class="meta">${esc(plan.stats_note)}</p>` : ''}</div>` : '';
  const bullets = (items) => (items && items.length)
    ? `<ul class="tight">${items.filter(Boolean).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : '';
  const keys = (plan.identity_keys || []).filter((k) => k.title || (k.bullets && k.bullets.length)).map((k) =>
    `<h4>${esc(k.title)}</h4>${bullets(k.bullets)}`).join('');
  const skills = (plan.skills || []).filter((s) => s.text).map((s) =>
    `<h4>${esc(s.label)}</h4><p class="note">${esc(s.text)}</p>`).join('');
  const tech = (items) => (items || []).filter((t) => t.title || t.text).map((t) =>
    `<h4>${esc(t.title)}</h4><p class="note">${esc(t.text)}</p>`).join('');
  const drills = (items) => bullets(items);
  return `${stats}
  <div class="card"><h3>Player Identity</h3>
    <p class="note">${esc(plan.identity)}</p>${bullets(plan.identity_bullets)}
    <h4>Projected Role</h4><p class="note">${esc(plan.projected_role)}</p></div>
  <div class="card"><h3>Identity Keys</h3>${keys}</div>
  <div class="card"><h3>Individual Skills</h3>${skills}</div>
  <div class="card"><h3>${esc(planSectionHeading(plan, 'off'))}</h3>${tech(plan.off_tech)}
    <h4>${esc(planSectionHeading(plan, 'off_drills'))}</h4>${drills(plan.off_drills)}</div>
  <div class="card"><h3>${esc(planSectionHeading(plan, 'def'))}</h3>${tech(plan.def_tech)}
    <h4>${esc(planSectionHeading(plan, 'def_drills'))}</h4>${drills(plan.def_drills)}</div>`;
}

// One textarea per line for a list, so a coach edits one bullet/drill per line.
function linesArea(name, items) {
  return `<textarea name="${name}">${esc((items || []).join('\n'))}</textarea>`;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

app.get('/', requireLogin, (req, res) => {
  if (req.user.role === 'coach') return res.redirect('/dashboard');
  res.redirect(`/players/${req.user.id}`);
});

app.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/');
  res.send(page('Log in', `<div class="hero"><img src="/public/bears-logo.png" alt="Smiths Falls Bears logo"><h2>Bears Portal</h2><p>Clips &middot; Plans &middot; Development</p><div class="motto"><span>Be Un-Bearable To Play Against</span></div></div>
    ${req.query.err ? '<p class="error">Wrong username or password.</p>' : ''}
    <form method="post" action="/login" class="card login-card">
      <label>Username</label><input type="text" name="username" autocomplete="username" required>
      <label>Password</label><input type="password" name="password" autocomplete="current-password" required>
      <p><button class="btn" type="submit">Log in</button></p>
    </form>
    <p class="meta">Players: use the username and password your coach gave you. Coaches: use your coach login.</p>`));
});

app.post('/login', async (req, res) => {
  const user = await getUserByUsername(String(req.body.username || '').trim().toLowerCase());
  if (!user || !bcrypt.compareSync(String(req.body.password || ''), user.password_hash)) {
    return res.redirect('/login?err=1');
  }
  req.session.regenerate((err) => {
    if (err) return res.redirect('/login?err=1');
    req.session.userId = user.id;
    res.redirect('/');
  });
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

// ---- Change your own password (coaches and players) ----
app.get('/account/password', requireLogin, (req, res) => {
  const err = req.query.err === 'current' ? 'Your current password was not correct.'
    : req.query.err === 'short' ? 'The new password must be at least 8 characters.'
    : req.query.err === 'mismatch' ? 'The new passwords did not match.'
    : '';
  const ok = req.query.ok ? '<p class="ok">Your password was changed.</p>' : '';
  res.send(page('Change password', `<h2>Change your password</h2>
    ${ok}
    ${err ? `<p class="error">${err}</p>` : ''}
    <form method="post" action="/account/password" class="card">
      <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
      <label>Current password</label><input type="password" name="current_password" autocomplete="current-password" required>
      <label>New password (min 8 characters)</label><input type="password" name="new_password" autocomplete="new-password" required minlength="8">
      <label>Confirm new password</label><input type="password" name="confirm_password" autocomplete="new-password" required minlength="8">
      <p><button class="btn" type="submit">Change password</button></p>
    </form>
    <p><a href="/">Back</a></p>`, req.user));
});

app.post('/account/password', requireLogin, checkCsrf, async (req, res) => {
  // getUserById does not select password_hash, so fetch the full row.
  const user = await getUserByUsername(req.user.username);
  const current = String(req.body.current_password || '');
  const next = String(req.body.new_password || '');
  const confirm = String(req.body.confirm_password || '');
  if (!user || !bcrypt.compareSync(current, user.password_hash)) {
    return res.redirect('/account/password?err=current');
  }
  if (next.length < 8) return res.redirect('/account/password?err=short');
  if (next !== confirm) return res.redirect('/account/password?err=mismatch');
  await db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(next, 10), user.id);
  res.redirect('/account/password?ok=1');
});

// ---- Coach dashboard: list of all players ----
app.get('/dashboard', requireLogin, requireCoach, async (req, res) => {
  const players = await listPlayers();
  const activity = await db.prepare('SELECT * FROM activity_log ORDER BY created_at DESC, id DESC LIMIT 20').all();
  const feed = activity.length
    ? `<h3>Recent activity</h3><div class="card">${activity.map((a) =>
        `<p class="meta"><strong>${esc(a.actor_name)}</strong> ${esc(a.action)} &middot; ${esc(a.player_name)}${a.detail ? ' &middot; ' + esc(a.detail) : ''} <span>&middot; ${esc(a.created_at.slice(0, 16))} UTC</span></p>`).join('')}</div>`
    : '<h3>Recent activity</h3><p class="meta">No activity yet. Plan, clip, note and coach-video changes will show up here.</p>';
  const msg = req.query.added ? '<p class="ok">Player added.</p>'
    : req.query.removed ? '<p class="ok">Player removed.</p>'
    : req.query.pw ? '<p class="ok">Password changed.</p>'
    : req.query.email ? '<p class="ok">Player email saved.</p>'
    : req.query.clip ? '<p class="ok">Clip added.</p>'
    : req.query.clipdeleted ? '<p class="ok">Clip deleted.</p>'
    : req.query.clipedited ? '<p class="ok">Clip updated.</p>' : '';
  const rows = (await Promise.all(players.map(async (p) => {
    const clips = (await db.prepare('SELECT COUNT(*) c FROM clips WHERE player_id = ?').get(p.id)).c;
    return `<div class="player-row"><a href="/players/${p.id}">${esc(p.display_name)}${p.number ? ' #' + esc(p.number) : ''} <span>&middot; ${clips} clip${clips === 1 ? '' : 's'}</span></a><a class="planlink" href="/players/${p.id}/plan">Dev Plan</a></div>`;
  }))).join('');
  res.send(page('Coaches', `<h2>Players (${players.length})</h2>${msg}
    <p><a class="btn" href="/coach/documents">Coach Docs</a></p>
    <div class="player-list">${rows}</div>
    ${feed}
    <p><a class="btn" href="/coach/players/new">Add a player</a></p>
    <h3>Manage a player</h3>
    <form method="post" action="/coach/players/email" class="card">
      <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
      <label>Player</label>
      <select name="player_id">${players.map((p) => `<option value="${p.id}">${esc(p.display_name)}</option>`).join('')}</select>
      <label>Player email (for change notifications; leave blank to clear)</label>
      <input type="text" name="email" autocomplete="off" placeholder="player@example.com">
      <p><button class="btn" type="submit">Save email</button></p>
    </form>
    <form method="post" action="/coach/players/password" class="card">
      <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
      <label>Player</label>
      <select name="player_id">${players.map((p) => `<option value="${p.id}">${esc(p.display_name)}</option>`).join('')}</select>
      <label>New password (min 8 characters)</label>
      <input type="text" name="password" required minlength="8" autocomplete="off">
      <p><button class="btn" type="submit">Change password</button></p>
    </form>
    <form method="post" action="/coach/players/delete" class="card" onsubmit="return confirm('Remove this player and ALL their clips? This cannot be undone.');">
      <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
      <label>Remove a player (also deletes their clips)</label>
      <select name="player_id">${players.map((p) => `<option value="${p.id}">${esc(p.display_name)}</option>`).join('')}</select>
      <p><button class="btn danger" type="submit">Remove player</button></p>
    </form>`, { ...req.user, csrf: csrfToken(req) }));
});

// ---- Player page. THE privacy rule: a player may only open their own id. ----
app.get('/players/:id', requireLogin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(404).send(page('Not found', '<p>That player does not exist.</p>', req.user));
  const player = await getUserById(id);
  if (!player || player.role !== 'player') return res.status(404).send(page('Not found', '<p>That player does not exist.</p>', req.user));
  if (req.user.role === 'player' && req.user.id !== id) {
    // Denied, server-side. No redirect to the requester's own page, no data.
    return res.status(403).send(page('Not allowed', '<h2>Not allowed</h2><p>You can only view your own clips. This page belongs to another player.</p><p><a href="/">Back to your page</a></p>', req.user));
  }
// How many clips load at once. With ~100 clips per player, only one page of
// video players is ever on screen, so the page stays fast on a phone.
const PAGE_SIZE = 6;

  const clips = await getClipsForPlayer(id);
  const user = { ...req.user, csrf: csrfToken(req) };
  const goodCount = clips.filter((c) => c.tag === 'good').length;
  const workCount = clips.filter((c) => c.tag === 'work').length;
  // Filters: by tag and by game date. Both come from the query string and are
  // applied server-side, so a filtered page never contains another tag/game.
  const tagFilter = req.query.tag === 'good' || req.query.tag === 'work' ? req.query.tag : 'all';
  const games = [...new Set(clips.map((c) => c.game_date).filter(Boolean))].sort().reverse();
  const gameFilter = req.query.game && games.includes(req.query.game) ? req.query.game : 'all';
  let filtered = clips;
  if (tagFilter !== 'all') filtered = filtered.filter((c) => c.tag === tagFilter);
  if (gameFilter !== 'all') filtered = filtered.filter((c) => c.game_date === gameFilter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageNum = Math.min(totalPages, Math.max(1, parseInt(req.query.page, 10) || 1));
  const pageClips = filtered.slice((pageNum - 1) * PAGE_SIZE, pageNum * PAGE_SIZE);
  const qs = (overrides) => {
    const p = new URLSearchParams({ tag: tagFilter, game: gameFilter, page: String(pageNum), ...overrides });
    return `/players/${id}?${p.toString()}`;
  };
  const filterBar = clips.length ? `
    <form method="get" action="/players/${id}" class="filters"><div class="row">
      <select name="tag">
        <option value="all"${tagFilter === 'all' ? ' selected' : ''}>All clips (${clips.length})</option>
        <option value="good"${tagFilter === 'good' ? ' selected' : ''}>Keep doing it (${goodCount})</option>
        <option value="work"${tagFilter === 'work' ? ' selected' : ''}>Work on (${workCount})</option>
      </select>
      <select name="game">
        <option value="all">All games</option>
        ${games.map((g) => `<option value="${esc(g)}"${gameFilter === g ? ' selected' : ''}>${esc(g)}</option>`).join('')}
      </select>
      <button class="btn small" type="submit">Filter</button>
    </div></form>` : '';
  const pager = filtered.length > PAGE_SIZE ? `
    <div class="pager">
      ${pageNum > 1 ? `<a class="btn secondary small" href="${qs({ page: String(pageNum - 1) })}">&larr; Newer</a>` : '<span></span>'}
      <span class="meta">Page ${pageNum} of ${totalPages}</span>
      ${pageNum < totalPages ? `<a class="btn secondary small" href="${qs({ page: String(pageNum + 1) })}">Older &rarr;</a>` : '<span></span>'}
    </div>` : '';
  const coachBar = req.user.role === 'coach' ? `
    <p><a class="btn" href="/coach/clips/new?player=${player.id}">Add a clip for ${esc(player.display_name)}</a>
    &nbsp;<a class="btn secondary" href="/dashboard">All players</a></p>` : '';
  const msg = req.query.uploaded ? '<p class="ok">Clip uploaded. It will be ready to watch in a couple of minutes while the site updates.</p>'
    : req.query.clip ? '<p class="ok">Clip added.</p>'
    : req.query.clipdeleted ? '<p class="ok">Clip deleted.</p>'
    : req.query.clipedited ? '<p class="ok">Clip updated.</p>' : '';
  const list = pageClips.length
    ? pageClips.map((c) => clipCard(c, user)).join('')
    : '<p class="meta">No clips match this filter yet.</p>';
  res.send(page(player.display_name, `<h2>${esc(player.display_name)}${player.number ? ' #' + esc(player.number) : ''}</h2>
    ${msg}
    <p class="chips">${goodCount} keep doing it &middot; ${workCount} work on &middot; ${clips.length} total</p>
    <p><a class="btn secondary" href="/players/${id}/plan">Development plan</a> &nbsp;<a class="btn secondary" href="/players/${id}/plan.pdf">View plan PDF</a>${req.user.role === 'coach' ? ` &nbsp;<a class="btn secondary" href="/plans/${id}/edit">Edit plan</a>` : ''}</p>
    ${coachBar}${filterBar}${list}${pager}`, user));
});

// ---- Development plan. Same privacy rule as clips: a player sees only
// their own plan; a coach sees any player's plan. ----
app.get('/players/:id/plan', requireLogin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(404).send(page('Not found', '<p>That player does not exist.</p>', req.user));
  const player = await getUserById(id);
  if (!player || player.role !== 'player') return res.status(404).send(page('Not found', '<p>That player does not exist.</p>', req.user));
  if (req.user.role === 'player' && req.user.id !== id) {
    return res.status(403).send(page('Not allowed', '<h2>Not allowed</h2><p>You can only view your own development plan. This plan belongs to another player.</p><p><a href="/">Back to your page</a></p>', req.user));
  }
  const planRow = await getPlanForPlayer(id);
  const plan = planRow && planRow.plan;
  const posLabel = player.position === 'goalie' ? 'Goalie' : (plan && plan.kind === 'goalie' ? 'Goalie' : '');
  const head = `<h2>${esc(player.display_name)}${player.number ? ' #' + esc(player.number) : ''}${posLabel ? ' &middot; ' + posLabel : ''}</h2>
    <p class="meta">Development plan &middot; Smiths Falls Bears</p>`;
  if (!plan) {
    return res.send(page('Development plan', `${head}
      <p class="meta">No development plan has been written for ${esc(player.display_name)} yet.</p>
      ${req.user.role === 'coach' ? `<p><a class="btn" href="/plans/${id}/edit">Write the plan</a></p>` : ''}
      <p><a href="/players/${id}">Back to clips</a></p>`, req.user));
  }
  const updatedLine = planRow.updated_at
    ? `<p class="meta">Last updated${planRow.updated_by_name ? ' by ' + esc(planRow.updated_by_name) : ''} on ${esc(planRow.updated_at.slice(0, 16))} UTC</p>`
    : '';
  const editBar = req.user.role === 'coach'
    ? `<p><a class="btn" href="/plans/${id}/edit">Edit plan</a> &nbsp;<a class="btn secondary" href="/players/${id}/plan.pdf">View plan PDF</a> &nbsp;<a class="btn secondary" href="/players/${id}">Back to clips</a></p>`
    : `<p><a class="btn secondary" href="/players/${id}/plan.pdf">View plan PDF</a> &nbsp;<a class="btn secondary" href="/players/${id}">Back to clips</a></p>`;
  res.send(page('Development plan', `${head}${updatedLine}${editBar}${renderPlan(plan, player)}
    <p><a href="/players/${id}">Back to clips</a></p>`, req.user));
});

// ---- Development plan PDF. Same privacy rule as the plan page: a coach
// may fetch any player's PDF; a player may fetch only their own. The PDFs
// live in dev-plans/ at the repo root, NOT under public/, so they are never
// served without login. Served inline so it opens in the browser. ----
const PLAN_PDF_DIR = path.join(__dirname, 'dev-plans');
app.get('/players/:id/plan.pdf', requireLogin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(404).send('Player not found.');
  const player = await getUserById(id);
  if (!player || player.role !== 'player') return res.status(404).send('Player not found.');
  if (req.user.role === 'player' && req.user.id !== id) {
    return res.status(403).send('Not allowed.');
  }
  const file = path.join(PLAN_PDF_DIR, `${player.username}-development-plan.pdf`);
  res.sendFile(file, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${player.username}-development-plan.pdf"`,
    },
  }, (err) => {
    if (!err) return;
    if (err.code === 'ENOENT') {
      if (!res.headersSent) return res.status(404).send('No plan PDF for this player yet.');
      return;
    }
    console.log('Plan PDF send failed:', err.message);
    if (!res.headersSent) return res.status(500).send('Could not open the plan PDF.');
  });
});

// ---- Local video file for a clip. Same privacy rule as the clips page:
// a coach may fetch any player's clip video; a player may fetch only
// their own. Files live in clips/ at the repo root, NOT under public/,
// so they are never served without login. Express sendFile handles Range
// requests, so the browser can seek. ----
const CLIP_DIR = path.join(__dirname, 'clips');

// A local clip file is a plain .mp4 basename already in clips/. No slashes
// and no parent-directory games, so a stored file name can never escape
// the clips folder. Returns the absolute path, or null when invalid.
function resolveClipFile(name) {
  if (!name) return null;
  const base = String(name).trim();
  if (!base || base !== path.basename(base) || !/\.mp4$/i.test(base)) return null;
  return path.join(CLIP_DIR, base);
}

app.get('/clips/:id/video', requireLogin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(404).send('Clip not found.');
  const clip = await db.prepare('SELECT * FROM clips WHERE id = ?').get(id);
  if (!clip) return res.status(404).send('Clip not found.');
  if (req.user.role === 'player' && clip.player_id !== req.user.id) {
    return res.status(403).send('Not allowed.');
  }
  if (!clip.file) return res.status(404).send('This clip has no video file.');
  if (String(clip.file).startsWith('r2:')) {
    const url = r2PresignedGetUrl(String(clip.file).slice(3), 3600);
    if (!url) return res.status(503).send('Video storage is not configured.');
    return res.redirect(302, url);
  }
  const file = resolveClipFile(clip.file);
  if (!file) return res.status(404).send('Clip file not found.');
  res.sendFile(file, {
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Disposition': `inline; filename="${path.basename(file)}"`,
    },
  }, (err) => {
    if (!err) return;
    if (err.code === 'ENOENT') {
      if (!res.headersSent) return res.status(404).send('Clip file not found.');
      return;
    }
    console.log('Clip video send failed:', err.message);
    if (!res.headersSent) return res.status(500).send('Could not open the clip video.');
  });
});

// ---- Edit a development plan. Coaches only (Dec 9, 2026): a player can
// view their own plan but cannot edit it. ----
app.get('/plans/:id/edit', requireLogin, requireCoach, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(404).send('Player not found.');
  const player = await getUserById(id);
  if (!player || player.role !== 'player') return res.status(404).send('Player not found.');
  const planRow = await getPlanForPlayer(id);
  const plan = (planRow && planRow.plan) || blankPlan(player.position);
  const csrf = csrfToken(req);
  const statInputs = Object.entries(plan.stats || {}).map(([k, v]) =>
    `<label>${esc(k)}</label><input type="text" name="stats_${esc(k)}" value="${esc(v)}">`).join('');
  const skillAreas = (plan.skills || []).map((s, i) =>
    `<label>${esc(s.label)}</label><textarea name="skill${i}">${esc(s.text)}</textarea>`).join('');
  const techBlock = (prefix, items) => (items || []).map((t, i) =>
    `<label>${prefix} ${i + 1} title</label><input type="text" name="${prefix}${i}_title" value="${esc(t.title)}">
     <label>${prefix} ${i + 1} detail</label><textarea name="${prefix}${i}_text">${esc(t.text)}</textarea>`).join('');
  const keyBlock = (plan.identity_keys || []).map((k, i) =>
    `<label>Identity key ${i + 1} title</label><input type="text" name="key${i}_title" value="${esc(k.title)}">
     <label>Identity key ${i + 1} points (one per line)</label>${linesArea(`key${i}_bullets`, k.bullets)}`).join('');
  res.send(page('Edit development plan', `<h2>Edit plan: ${esc(player.display_name)}</h2>
    <form method="post" action="/plans/${id}/edit" class="card">
      <input type="hidden" name="_csrf" value="${esc(csrf)}">
      <input type="hidden" name="kind" value="${esc(plan.kind)}">
      <h3>Season stats</h3>${statInputs}
      <label>Stats note (scope, e.g. games covered)</label><input type="text" name="stats_note" value="${esc(plan.stats_note || '')}">
      <h3>Player identity</h3>
      <label>Identity (one or two sentences)</label><textarea name="identity">${esc(plan.identity)}</textarea>
      <label>Identity points (one per line)</label>${linesArea('identity_bullets', plan.identity_bullets)}
      <label>Projected role</label><input type="text" name="projected_role" value="${esc(plan.projected_role)}">
      <h3>Identity keys</h3>${keyBlock}
      <h3>Individual skills</h3>${skillAreas}
      <h3>${esc(planSectionHeading(plan, 'off'))}</h3>${techBlock('off', plan.off_tech)}
      <label>${esc(planSectionHeading(plan, 'off_drills'))} (one per line)</label>${linesArea('off_drills', plan.off_drills)}
      <h3>${esc(planSectionHeading(plan, 'def'))}</h3>${techBlock('def', plan.def_tech)}
      <label>${esc(planSectionHeading(plan, 'def_drills'))} (one per line)</label>${linesArea('def_drills', plan.def_drills)}
      <p><button class="btn" type="submit">Save plan</button></p>
    </form>
    <p><a href="/players/${id}/plan">Back to plan</a></p>`, req.user));
});

app.post('/plans/:id/edit', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(404).send('Player not found.');
  const player = await getUserById(id);
  if (!player || player.role !== 'player') return res.status(404).send('Player not found.');
  const planRow = await getPlanForPlayer(id);
  const hadPlan = !!planRow;
  const current = (planRow && planRow.plan) || blankPlan(player.position);
  const lines = (v) => String(v || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const plan = { kind: req.body.kind === 'goalie' ? 'goalie' : 'skater' };
  plan.stats = {};
  for (const k of Object.keys(current.stats || {})) {
    plan.stats[k] = String(req.body[`stats_${k}`] || '').trim();
  }
  plan.stats_note = String(req.body.stats_note || '').trim();
  plan.identity = String(req.body.identity || '').trim();
  plan.identity_bullets = lines(req.body.identity_bullets);
  plan.projected_role = String(req.body.projected_role || '').trim();
  plan.identity_keys = (current.identity_keys || []).map((k, i) => ({
    title: String(req.body[`key${i}_title`] || '').trim(),
    bullets: lines(req.body[`key${i}_bullets`]),
  }));
  plan.skills = (current.skills || []).map((s, i) => ({
    label: s.label,
    text: String(req.body[`skill${i}`] || '').trim(),
  }));
  const tech = (prefix, items) => (items || []).map((t, i) => ({
    title: String(req.body[`${prefix}${i}_title`] || '').trim(),
    text: String(req.body[`${prefix}${i}_text`] || '').trim(),
  }));
  plan.off_tech = tech('off', current.off_tech);
  plan.off_drills = lines(req.body.off_drills);
  plan.def_tech = tech('def', current.def_tech);
  plan.def_drills = lines(req.body.def_drills);
  await savePlanForPlayer(id, plan, req.user.id);
  await recordChanges(req.user, player, [{
    action: hadPlan ? 'development plan updated' : 'development plan created',
    detail: plan.projected_role ? `Role: ${plan.projected_role}` : 'Development plan',
  }]);
  res.redirect(`/players/${id}/plan?saved=1`);
});

// ---- Coach: add player ----
app.get('/coach/players/new', requireLogin, requireCoach, (req, res) => {
  res.send(page('Add a player', `<h2>Add a player</h2>
    <form method="post" action="/coach/players" class="card">
      <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
      <label>Full name</label><input type="text" name="display_name" required>
      <label>Username (lowercase, no spaces, e.g. riopel)</label><input type="text" name="username" required>
      <label>Jersey number</label><input type="text" name="number">
      <label>Position</label><select name="position"><option value="skater">Skater</option><option value="goalie">Goalie</option></select>
      <label>Player email (optional, for change notifications)</label><input type="text" name="email" autocomplete="off" placeholder="player@example.com">
      <label>Temporary password (min 8 characters, give it to the player)</label><input type="text" name="password" required minlength="8" autocomplete="off">
      <p><button class="btn" type="submit">Add player</button></p>
    </form>`, req.user));
});

app.post('/coach/players', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const username = String(req.body.username || '').trim().toLowerCase();
  const displayName = String(req.body.display_name || '').trim();
  const number = String(req.body.number || '').trim() || null;
  const position = req.body.position === 'goalie' ? 'goalie' : 'skater';
  const password = String(req.body.password || '');
  const email = String(req.body.email || '').trim() || null;
  if (!username || !displayName || password.length < 8) return res.status(400).send('Fill in a name, username and a password of at least 8 characters.');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).send('That does not look like an email address.');
  if (await getUserByUsername(username)) return res.status(400).send('That username is already taken.');
  await db.prepare('INSERT INTO users (username, display_name, role, number, position, password_hash, email) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(username, displayName, 'player', number, position, bcrypt.hashSync(password, 10), email);
  res.redirect('/dashboard?added=1');
});

app.post('/coach/players/email', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const id = parseInt(req.body.player_id, 10);
  const email = String(req.body.email || '').trim() || null;
  if (!Number.isInteger(id)) return res.status(400).send('Pick a player.');
  const target = await getUserById(id);
  if (!target || target.role !== 'player') return res.status(404).send('Player not found.');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).send('That does not look like an email address.');
  await db.prepare('UPDATE users SET email = ? WHERE id = ?').run(email, id);
  res.redirect('/dashboard?email=1');
});

app.post('/coach/players/password', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const id = parseInt(req.body.player_id, 10);
  const password = String(req.body.password || '');
  if (!Number.isInteger(id) || password.length < 8) return res.status(400).send('Pick a player and a password of at least 8 characters.');
  const target = await getUserById(id);
  if (!target || target.role !== 'player') return res.status(404).send('Player not found.');
  await db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(password, 10), id);
  res.redirect('/dashboard?pw=1');
});

app.post('/coach/players/delete', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const id = parseInt(req.body.player_id, 10);
  if (!Number.isInteger(id)) return res.status(400).send('Pick a player.');
  const target = await getUserById(id);
  if (!target || target.role !== 'player') return res.status(404).send('Player not found.');
  await db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.redirect('/dashboard?removed=1');
});


// ---- Cloudflare R2 video storage (Dec 15, 2026). When R2 env vars are set
// on Render, uploaded MP4s go to the R2 bucket (full quality, no 50 MB
// GitHub limit, no redeploy wait) and playback redirects to a short-lived
// signed URL, so only a logged-in player/coach who passed the privacy
// check above ever gets a playable link. Env names accepted:
// R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
// (aliases R2_BUCKET_NAME, R2_ENDPOINT also honoured).
function r2Config() {
  const accountId = (process.env.R2_ACCOUNT_ID || '').trim();
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY || '').trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || process.env.R2_SECRET_KEY || '').trim();
  const bucket = (process.env.R2_BUCKET || process.env.R2_BUCKET_NAME || 'bears-portal-videos').trim();
  const endpoint = (process.env.R2_ENDPOINT || (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '')).replace(/\/$/, '');
  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) return null;
  return { endpoint, accessKeyId, secretAccessKey, bucket };
}
function r2Configured() { return !!r2Config(); }
function sha256hex(data) { return crypto.createHash('sha256').update(data).digest('hex'); }
function hmac(key, data) { return crypto.createHmac('sha256', key).update(data).digest(); }
// AWS SigV4 signing for R2's S3-compatible API, no SDK dependency.
function r2Sign(cfg, method, key, payloadHash, extraHeaders, query, presignDate) {
  const now = new Date();
  const amzDate = presignDate || now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const host = new URL(cfg.endpoint).host;
  const canonicalUri = '/' + cfg.bucket + '/' + key.split('/').map(encodeURIComponent).join('/');
  // Presigned URLs sign only the host header; the date travels in the query.
  const headers = presignDate ? { host } : { host, 'x-amz-content-sha256': payloadHash, 'x-amz-date': amzDate, ...(extraHeaders || {}) };
  const signedHeaders = Object.keys(headers).sort().join(';');
  const canonicalHeaders = Object.keys(headers).sort().map((h) => `${h}:${headers[h]}\n`).join('');
  const canonicalQuery = query ? Object.keys(query).sort().map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(query[k])}`).join('&') : '';
  const canonicalRequest = [method, canonicalUri, canonicalQuery, canonicalHeaders, signedHeaders, payloadHash].join('\n');
  const scope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256hex(canonicalRequest)].join('\n');
  let k = hmac('AWS4' + cfg.secretAccessKey, dateStamp);
  k = hmac(k, 'auto'); k = hmac(k, 's3'); k = hmac(k, 'aws4_request');
  const signature = crypto.createHmac('sha256', k).update(stringToSign).digest('hex');
  return { amzDate, dateStamp, scope, signedHeaders, signature, canonicalUri, host };
}
async function r2PutObject(key, buffer, contentType) {
  const cfg = r2Config();
  if (!cfg) return { ok: false, status: 0, error: 'not configured' };
  const type = contentType || 'video/mp4';
  const payloadHash = sha256hex(buffer);
  const sig = r2Sign(cfg, 'PUT', key, payloadHash, { 'content-type': type });
  try {
    const res = await fetch(cfg.endpoint + sig.canonicalUri, {
      method: 'PUT',
      headers: {
        'Content-Type': type,
        'x-amz-content-sha256': payloadHash,
        'x-amz-date': sig.amzDate,
        Authorization: `AWS4-HMAC-SHA256 Credential=${cfg.accessKeyId}/${sig.scope}, SignedHeaders=${sig.signedHeaders}, Signature=${sig.signature}`,
      },
      body: buffer,
    });
    if (res.ok) return { ok: true, status: res.status };
    let detail = ''; try { detail = (await res.text()).slice(0, 300); } catch (e) {}
    return { ok: false, status: res.status, error: detail };
  } catch (e) { return { ok: false, status: 0, error: 'network' }; }
}
async function r2DeleteObject(key) {
  const cfg = r2Config();
  if (!cfg) return { ok: false, status: 0, error: 'not configured' };
  const payloadHash = sha256hex('');
  const sig = r2Sign(cfg, 'DELETE', key, payloadHash, {});
  try {
    const res = await fetch(cfg.endpoint + sig.canonicalUri, {
      method: 'DELETE',
      headers: {
        'x-amz-content-sha256': payloadHash,
        'x-amz-date': sig.amzDate,
        Authorization: `AWS4-HMAC-SHA256 Credential=${cfg.accessKeyId}/${sig.scope}, SignedHeaders=${sig.signedHeaders}, Signature=${sig.signature}`,
      },
    });
    return { ok: res.ok || res.status === 404, status: res.status };
  } catch (e) { return { ok: false, status: 0, error: 'network' }; }
}
function r2PresignedGetUrl(key, expiresSeconds, downloadName) {
  const cfg = r2Config();
  if (!cfg) return null;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const scope = `${dateStamp}/auto/s3/aws4_request`;
  const query = {
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${cfg.accessKeyId}/${scope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expiresSeconds || 3600),
    'X-Amz-SignedHeaders': 'host',
  };
  if (downloadName) {
    const safe = String(downloadName).replace(/["\\\r\n]/g, '_');
    query['response-content-disposition'] = `attachment; filename="${safe}"`;
  }
  const sig = r2Sign(cfg, 'GET', key, 'UNSIGNED-PAYLOAD', {}, query, amzDate);
  const qs = Object.keys(query).sort().map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(query[k])}`).join('&');
  return `${cfg.endpoint}${sig.canonicalUri}?${qs}&X-Amz-Signature=${sig.signature}`;
}

// ---- Direct video upload (Dec 9, 2026). A coach picks an MP4 in the Add
// a clip form and the portal pushes it into the GitHub repo itself, so no
// YouTube step and no manual GitHub step is needed. The GitHub key lives
// ONLY as a server env var (GITHUB_TOKEN); coaches never see it, never
// type it and never get a code for it. Without the key the upload is
// refused with a plain message and YouTube links still work. After a push
// the portal fires the Render deploy hook (RENDER_DEPLOY_HOOK, if set) so
// the new file is served after the deploy finishes, about 1-2 minutes. ----
const GITHUB_API_BASE = process.env.GITHUB_API_BASE || 'https://api.github.com';
const GITHUB_REPO = 'jlesage1/bears-player-portal';
const UPLOAD_MAX_BYTES = (process.env.R2_ACCESS_KEY_ID ? 250 : 50) * 1024 * 1024;

const clipUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: UPLOAD_MAX_BYTES },
  fileFilter: (req, file, cb) => {
    const okName = /\.mp4$/i.test(file.originalname || '');
    const okType = file.mimetype === 'video/mp4' || file.mimetype === 'application/octet-stream';
    if (okName && okType) return cb(null, true);
    cb(Object.assign(new Error('not an mp4'), { code: 'INVALID_FILE_TYPE' }));
  },
});

// Runs multer first so a multipart form is parsed (req.body and req.file)
// before the CSRF check. Multer errors do not fail the request; they are
// stashed on req.uploadError and the route re-renders the form with a
// plain message.
function handleClipUpload(req, res, next) {
  clipUpload.single('video_file')(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      req.uploadError = `That video is bigger than ${Math.round(UPLOAD_MAX_BYTES / 1048576)} MB. Try downloading the clip again at 720p.`;
    } else if (err.code === 'INVALID_FILE_TYPE') {
      req.uploadError = 'That file is not an MP4 video. Upload the .mp4 file you downloaded from InStat.';
    } else {
      console.log('Clip upload failed:', err.message);
      req.uploadError = 'The video upload did not work. Please try again.';
    }
    next();
  });
}

// Safe file name for an uploaded clip: lastname-tag-YYYYMMDD-HHMMSS.mp4,
// lowercase, letters/digits/hyphens only. The date comes from the game
// date when one was given, otherwise today. The time is UTC.
function makeUploadFileName(player, tag, gameDate) {
  const last = String(player.display_name || '').trim().split(/\s+/).pop() || 'player';
  const slug = last.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'player';
  const datePart = gameDate && /^\d{4}-\d{2}-\d{2}$/.test(gameDate)
    ? gameDate.replace(/-/g, '')
    : new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const now = new Date();
  const timePart = [now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds()]
    .map((n) => String(n).padStart(2, '0')).join('');
  return `${slug}-${tag === 'work' ? 'work' : 'good'}-${datePart}-${timePart}.mp4`;
}

// An MP4 starts with a 4-byte box size followed by "ftyp". Rejects a
// renamed .mov/.webm/text file that happens to end in .mp4.
function looksLikeMp4(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length >= 12
    && buffer.subarray(4, 8).toString('latin1') === 'ftyp';
}

// Push one file into the repo with the GitHub Contents API. Returns
// { ok: true } or { ok: false, status, error }. Never throws.
// GITHUB_API_BASE is overridable for tests (a local mock server).
async function pushFileToGitHub(fileName, buffer) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { ok: false, status: 0, error: 'not configured' };
  const url = `${GITHUB_API_BASE}/repos/${GITHUB_REPO}/contents/clips/${encodeURIComponent(fileName)}`;
  let res;
  try {
    res = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'bears-player-portal',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: `Add clip ${fileName}`, content: buffer.toString('base64'), branch: 'main' }),
    });
  } catch (e) {
    return { ok: false, status: 0, error: 'network' };
  }
  if (res.ok) return { ok: true, status: res.status };
  let detail = '';
  try { const j = await res.json(); detail = j.message || ''; } catch (e) { /* not JSON */ }
    return { ok: false, status: res.status, error: detail };
}

function githubPushErrorMessage(push) {
  if (push.status === 401 || push.status === 403) {
    return 'GitHub did not accept the portal upload key. Ask the portal admin to check the key, or use a YouTube link for now.';
  }
  if (push.status === 422) {
    return 'A clip with that file name already exists. Please try the upload again.';
  }
  if (push.error === 'network') {
    return 'Could not reach GitHub to save the video. Check your connection and try again.';
  }
  return 'GitHub did not accept the video upload. Please try again, or use a YouTube link for now.';
}

// Fire the Render deploy hook so the new clip file is served after the
// deploy finishes. Fire-and-forget: it never blocks or fails a save.
function triggerRenderDeploy() {
  const hook = process.env.RENDER_DEPLOY_HOOK;
  if (!hook) return;
  fetch(hook, { method: 'POST' }).catch((e) => console.log('Render deploy hook failed:', e.message));
}

// ---- Coach: add / edit / delete clips ----
async function clipForm(req, res, clip, playerId, error) {
  const players = await listPlayers();
  const isEdit = !!clip;
  const uploadsReady = r2Configured() || !!process.env.GITHUB_TOKEN;
  const c = clip || { player_id: playerId || '', youtube_url: '', file: '', title: '', game_date: '', tag: 'good', note: '', coach_video_url: '' };
  res.send(page(isEdit ? 'Edit clip' : 'Add a clip', `<h2>${isEdit ? 'Edit clip' : 'Add a clip'}</h2>
    ${error ? `<p class="error">${esc(error)}</p>` : ''}
    <form method="post" action="${isEdit ? `/coach/clips/${clip.id}/edit` : '/coach/clips'}" class="card" enctype="multipart/form-data">
      <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
      <label>Player</label>
      <select name="player_id">${players.map((p) => `<option value="${p.id}"${String(p.id) === String(c.player_id) ? ' selected' : ''}>${esc(p.display_name)}</option>`).join('')}</select>
      <label>YouTube link (watch, youtu.be or embed link, or the 11-character video id)</label>
      <input type="text" name="youtube_url" value="${esc(c.youtube_url || (c.youtube_id ? 'https://www.youtube.com/watch?v=' + c.youtube_id : ''))}">
      <label>Local video file (optional, a file already in the portal's clips/ folder)</label>
      <input type="text" name="file_name" value="${esc(c.file || '')}" placeholder="e.g. riopel-bad-gap-1.mp4">
      <label>Upload a video file (MP4, up to ${Math.round(UPLOAD_MAX_BYTES / 1048576)} MB)</label>
      <input type="file" name="video_file" accept="video/mp4,.mp4">
      ${uploadsReady
        ? '<p class="meta">Upload the .mp4 file you downloaded from InStat. It goes straight into the portal, no YouTube needed. The clip is ready to watch a couple of minutes after you add it, while the site updates.</p>'
        : '<p class="meta">Video upload is not set up yet, so this box will not work until the portal admin adds the upload key. YouTube links still work.</p>'}
      <p class="meta">Give a YouTube link, a local file name, or upload a video file, not more than one.</p>
      <label>Title</label><input type="text" name="title" required value="${esc(c.title)}">
      <label>Game date</label><input type="date" name="game_date" value="${esc(c.game_date || '')}">
      <label>Tag</label><select name="tag">
        <option value="good"${c.tag === 'good' ? ' selected' : ''}>Keep doing it (good clip)</option>
        <option value="work"${c.tag === 'work' ? ' selected' : ''}>Work on (needs improvement)</option>
      </select>
      <label>Coach note (what was good, what to fix)</label><textarea name="note">${esc(c.note)}</textarea>
      <label>Coach video link (optional, YouTube or Loom link of you explaining the clip)</label>
      <input type="text" name="coach_video_url" value="${esc(c.coach_video_url || '')}">
      <p><button class="btn" type="submit">${isEdit ? 'Save changes' : 'Add clip'}</button></p>
    </form>`, req.user));
}

app.get('/coach/clips/new', requireLogin, requireCoach, async (req, res) => {
  await clipForm(req, res, null, req.query.player || '');
});

app.post('/coach/clips', requireLogin, requireCoach, handleClipUpload, checkCsrf, async (req, res) => {
  if (req.uploadError) return clipForm(req, res, null, req.body.player_id, req.uploadError);
  const playerId = parseInt(req.body.player_id, 10);
  const youtubeUrlRaw = String(req.body.youtube_url || '').trim();
  const youtubeId = parseYouTubeId(youtubeUrlRaw);
  const fileName = String(req.body.file_name || '').trim();
  const filePath = resolveClipFile(fileName);
  const uploaded = req.file || null;
  const title = String(req.body.title || '').trim();
  const gameDate = String(req.body.game_date || '').trim() || null;
  const tag = req.body.tag === 'work' ? 'work' : 'good';
  const note = String(req.body.note || '').trim();
  const coachVideo = parseCoachVideo(req.body.coach_video_url);
  const player = await getUserById(playerId);
  if (!player || player.role !== 'player') return clipForm(req, res, null, req.body.player_id, 'Pick a player.');
  if (fileName && !filePath) return clipForm(req, res, null, req.body.player_id, 'That file name is not a plain .mp4 file name. Use just the file name, e.g. riopel-bad-gap-1.mp4.');
  const sources = (youtubeId ? 1 : 0) + (filePath ? 1 : 0) + (uploaded ? 1 : 0);
  if (sources === 0) {
    if (youtubeUrlRaw) return clipForm(req, res, null, req.body.player_id, 'That YouTube link did not work. Paste a youtube.com/watch, youtu.be or embed link.');
    return clipForm(req, res, null, req.body.player_id, 'Give the clip a YouTube link, a local video file name, or upload a video file.');
  }
  if (sources > 1) return clipForm(req, res, null, req.body.player_id, 'Give a YouTube link, a local file, or an uploaded video, not more than one.');
  if (filePath && !fs.existsSync(filePath)) return clipForm(req, res, null, req.body.player_id, `That file is not in the clips/ folder yet: ${fileName}. Place the file there first, then add the clip.`);
  if (!title) return clipForm(req, res, null, req.body.player_id, 'Give the clip a title.');
  if (req.body.coach_video_url && !coachVideo.url) return clipForm(req, res, null, req.body.player_id, 'That coach video link did not work. Paste a full YouTube or Loom link starting with https://.');
  // An uploaded file is pushed to GitHub now, so the clip record points at
  // a file that will exist after the next deploy. Nothing is saved when the
  // push fails.
  let storedFileName = fileName || null;
  let storedYoutubeId = youtubeId || '';
  if (uploaded) {
    if (!looksLikeMp4(uploaded.buffer)) return clipForm(req, res, null, req.body.player_id, 'That file is not an MP4 video. Upload the .mp4 file you downloaded from InStat.');
    storedFileName = makeUploadFileName(player, tag, gameDate);
    if (r2Configured()) {
      const push = await r2PutObject(storedFileName, uploaded.buffer);
      if (!push.ok) return clipForm(req, res, null, req.body.player_id, `Video storage did not accept the upload (${push.status} ${String(push.error||'').replace(/<[^>]+>/g,' ').slice(0,200)}). Please try again.`);
      storedFileName = 'r2:' + storedFileName;
    } else {
      if (!process.env.GITHUB_TOKEN) return clipForm(req, res, null, req.body.player_id, 'Video upload is not set up yet. Ask the portal admin to add the upload key, or use a YouTube link for now.');
      const push = await pushFileToGitHub(storedFileName, uploaded.buffer);
      if (!push.ok) return clipForm(req, res, null, req.body.player_id, githubPushErrorMessage(push));
    }
    storedYoutubeId = '';
  }
  // A local-file clip stores an empty youtube_id (older databases still
  // require it) and the file name; a YouTube clip stores no file.
  await db.prepare(`INSERT INTO clips (player_id, youtube_id, file, title, game_date, tag, note, coach_video_url, coach_video_youtube_id, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(playerId, storedYoutubeId, storedFileName, title, gameDate, tag, note, coachVideo.url, coachVideo.youtubeId, req.user.id);
  const detailParts = [title];
  if (note) detailParts.push('with a coach note');
  if (coachVideo.url) detailParts.push('with a coach video');
  await recordChanges(req.user, player, [{ action: 'clip added', detail: detailParts.join(' ') }]);
  if (uploaded) {
    if (!String(storedFileName || '').startsWith('r2:')) triggerRenderDeploy();
    return res.redirect(`/players/${playerId}?clip=1&uploaded=1`);
  }
  res.redirect(`/players/${playerId}?clip=1`);
});

app.get('/coach/clips/:id/edit', requireLogin, requireCoach, async (req, res) => {
  const clip = await db.prepare('SELECT * FROM clips WHERE id = ?').get(req.params.id);
  if (!clip) return res.status(404).send('Clip not found.');
  await clipForm(req, res, clip, clip.player_id);
});

app.post('/coach/clips/:id/edit', requireLogin, requireCoach, handleClipUpload, checkCsrf, async (req, res) => {
  const clip = await db.prepare('SELECT * FROM clips WHERE id = ?').get(req.params.id);
  if (!clip) return res.status(404).send('Clip not found.');
  const player = await getUserById(clip.player_id);
  const youtubeUrlRaw = String(req.body.youtube_url || '').trim();
  const youtubeId = parseYouTubeId(youtubeUrlRaw);
  const fileName = String(req.body.file_name || '').trim();
  const filePath = resolveClipFile(fileName);
  const uploaded = req.file || null;
  const title = String(req.body.title || '').trim();
  const gameDate = String(req.body.game_date || '').trim() || null;
  const tag = req.body.tag === 'work' ? 'work' : 'good';
  const note = String(req.body.note || '').trim();
  const coachVideo = parseCoachVideo(req.body.coach_video_url);
  // Re-render keeps what the coach typed: the form reads `file`, the post
  // carries `file_name`, so map it across.
  const again = (msg) => clipForm(req, res, { ...clip, ...req.body, file: req.body.file_name !== undefined ? req.body.file_name : clip.file }, clip.player_id, msg);
  if (req.uploadError) return again(req.uploadError);
  if (fileName && !filePath) return again('That file name is not a plain .mp4 file name. Use just the file name, e.g. riopel-bad-gap-1.mp4.');
  const sources = (youtubeId ? 1 : 0) + (filePath ? 1 : 0) + (uploaded ? 1 : 0);
  if (sources === 0) {
    if (youtubeUrlRaw) return again('That YouTube link did not work. Paste a youtube.com/watch, youtu.be or embed link.');
    return again('Give the clip a YouTube link, a local video file name, or upload a video file.');
  }
  if (sources > 1) return again('Give a YouTube link, a local file, or an uploaded video, not more than one.');
  if (filePath && !fs.existsSync(filePath)) return again(`That file is not in the clips/ folder yet: ${fileName}. Place the file there first, then save.`);
  if (!title) return again('Give the clip a title.');
  if (req.body.coach_video_url && !coachVideo.url) return again('That coach video link did not work.');
  let storedFileName = fileName || null;
  let storedYoutubeId = youtubeId || '';
  if (uploaded) {
    if (!looksLikeMp4(uploaded.buffer)) return again('That file is not an MP4 video. Upload the .mp4 file you downloaded from InStat.');
    // Keep the existing file name on a re-upload (storage migration), so
    // the clip identity does not change; new uploads get a fresh name.
    const baseName = clip.file && String(clip.file).startsWith('r2:') ? String(clip.file).slice(3)
      : (clip.file && /^[^/]+\.mp4$/i.test(clip.file) ? clip.file : makeUploadFileName(player, tag, gameDate));
    storedFileName = baseName;
    if (r2Configured()) {
      const push = await r2PutObject(storedFileName, uploaded.buffer);
      if (!push.ok) return again(`Video storage did not accept the upload (${push.status} ${String(push.error||'').replace(/<[^>]+>/g,' ').slice(0,200)}). Please try again.`);
      storedFileName = 'r2:' + storedFileName;
    } else {
      if (!process.env.GITHUB_TOKEN) return again('Video upload is not set up yet. Ask the portal admin to add the upload key, or use a YouTube link for now.');
      const push = await pushFileToGitHub(storedFileName, uploaded.buffer);
      if (!push.ok) return again(githubPushErrorMessage(push));
    }
    storedYoutubeId = '';
  }
  await db.prepare('UPDATE clips SET youtube_id = ?, file = ?, title = ?, game_date = ?, tag = ?, note = ?, coach_video_url = ?, coach_video_youtube_id = ? WHERE id = ?')
    .run(storedYoutubeId, storedFileName, title, gameDate, tag, note, coachVideo.url, coachVideo.youtubeId, clip.id);
  const changes = [];
  if (note !== (clip.note || '')) {
    changes.push({ action: (clip.note || '') === '' ? 'note added' : 'note updated', detail: title });
  }
  if (coachVideo.url && !clip.coach_video_url) {
    changes.push({ action: 'coach video added', detail: title });
  }
  if (title !== clip.title || tag !== clip.tag || (gameDate || '') !== (clip.game_date || '') || (storedYoutubeId || '') !== (clip.youtube_id || '')) {
    changes.push({ action: 'clip updated', detail: title });
  }
  await recordChanges(req.user, player, changes);
  if (uploaded) {
    if (!String(storedFileName || '').startsWith('r2:')) triggerRenderDeploy();
    return res.redirect(`/players/${clip.player_id}?clipedited=1&uploaded=1`);
  }
  res.redirect(`/players/${clip.player_id}?clipedited=1`);
});

app.post('/coach/clips/:id/delete', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const clip = await db.prepare('SELECT * FROM clips WHERE id = ?').get(req.params.id);
  if (!clip) return res.status(404).send('Clip not found.');
  await db.prepare('DELETE FROM clips WHERE id = ?').run(clip.id);
  const player = await getUserById(clip.player_id);
  await recordChanges(req.user, player, [{ action: 'clip deleted', detail: clip.title }]);
  res.redirect(`/players/${clip.player_id}?clipdeleted=1`);
});

// ---- Coach documents (Dec 16, 2026). Reports, dossiers, graphs, charts,
// documents and stats about our team or another team. COACHES ONLY: every
// route below is requireLogin + requireCoach, players get 403 and never
// see the link. Files live in the same private R2 bucket under coach-docs/
// (local data/coach-docs/ when R2 is not configured, e.g. tests), served
// only after the coach check. No emails are sent for these uploads. ----
const COACH_DOC_CATEGORIES = ['Post-game Reports', 'Season Summary & Shooting', 'Team Analytics', 'Special Teams', 'Goaltending', 'Shift Length & Battles', 'Coaching & Practice', 'Player Dossiers', 'Player Stats & Comparisons', 'Pre-scouts', 'League Stats', 'Report', 'Dossier', 'Graph', 'Chart', 'Document', 'Stats', 'Other'];
const COACH_DOC_TYPES = {
  '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.csv': 'text/csv', '.txt': 'text/plain', '.md': 'text/markdown',
  '.mp4': 'video/mp4', '.mov': 'video/quicktime',
};
const COACH_DOC_MAX_BYTES = 100 * 1024 * 1024;
const coachDocUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: COACH_DOC_MAX_BYTES },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(String(file.originalname || '')).toLowerCase();
    if (COACH_DOC_TYPES[ext]) return cb(null, true);
    cb(Object.assign(new Error('bad type'), { code: 'INVALID_FILE_TYPE' }));
  },
});
function handleCoachDocUpload(req, res, next) {
  coachDocUpload.single('doc_file')(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') req.uploadError = 'That file is bigger than 100 MB.';
    else if (err.code === 'INVALID_FILE_TYPE') req.uploadError = 'That file type is not allowed. Upload a PDF, image, Word, Excel, PowerPoint, CSV, text or video file.';
    else { console.log('Coach doc upload failed:', err.message); req.uploadError = 'The upload did not work. Please try again.'; }
    next();
  });
}
function coachDocLocalDir() {
  const dir = path.join(__dirname, 'data', 'coach-docs');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
function formatBytes(n) {
  const v = Number(n) || 0;
  if (v < 1024) return v + ' B';
  if (v < 1024 * 1024) return (v / 1024).toFixed(1) + ' KB';
  return (v / (1024 * 1024)).toFixed(1) + ' MB';
}
async function coachDocsPage(req, res, error) {
  const q = String(req.query.q || '').trim().toLowerCase();
  const cat = String(req.query.category || '').trim();
  let docs = await db.prepare('SELECT * FROM coach_documents ORDER BY created_at DESC, id DESC').all();
  if (cat) docs = docs.filter((d) => d.category === cat);
  if (q) docs = docs.filter((d) => [d.title, d.team, d.description, d.file_name, d.category]
    .some((v) => String(v || '').toLowerCase().includes(q)));
  const msg = req.query.added ? '<p class="ok">Document uploaded. Only coaches can see it.</p>'
    : req.query.deleted ? '<p class="ok">Document deleted.</p>' : '';
  docs.sort((a, b) => (COACH_DOC_CATEGORIES.indexOf(a.category) - COACH_DOC_CATEGORIES.indexOf(b.category)) || String(a.title).localeCompare(String(b.title)));
  let lastCat = '';
  const cards = docs.length ? docs.map((d) => {
      const head = d.category !== lastCat ? `<h3>${esc(d.category)} (${docs.filter((x) => x.category === d.category).length})</h3>` : '';
      lastCat = d.category;
      return head + `<div class="card">
      <h3 style="margin-top:0">${esc(d.title)}</h3>
      <div><span class="badge good">${esc(d.category)}</span>${d.team ? `<span class="badge work">${esc(d.team)}</span>` : ''}</div>
      ${d.description ? `<p class="note">${esc(d.description)}</p>` : ''}
      <p class="meta">${esc(d.file_name)} &middot; ${formatBytes(d.size_bytes)} &middot; Uploaded by ${esc(d.uploaded_by_name || 'a coach')} &middot; ${esc(String(d.created_at).slice(0, 10))}</p>
      <div class="row">
        <a class="btn small" href="/coach/documents/${d.id}/view" target="_blank" rel="noopener">View</a>
        <a class="btn secondary small" href="/coach/documents/${d.id}/download">Download</a>
        <form method="post" action="/coach/documents/${d.id}/delete" onsubmit="return confirm('Delete this document for all coaches?');" style="display:inline">
          <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
          <button class="btn danger small" type="submit">Delete</button>
        </form>
      </div>
    </div>`; }).join('')
    : '<div class="card"><p class="note">No coach documents yet. Upload the first report, dossier, graph, chart or stats file above.</p></div>';
  res.status(error ? 400 : 200).send(page('Coach Docs', `<h2>Coach Docs</h2>
    <p class="meta">Coaches only. Players cannot see this page or these files. Upload reports, dossiers, graphs, charts, documents and stats about our team or another team.</p>
    ${msg}${error ? `<p class="error">${esc(error)}</p>` : ''}
    <form method="post" action="/coach/documents" enctype="multipart/form-data" class="card">
      <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
      <label>File (PDF, image, Word, Excel, PowerPoint, CSV, text or video, up to 100 MB)</label>
      <input type="file" name="doc_file" required>
      <label>Title (leave blank to use the file name)</label>
      <input type="text" name="title" placeholder="e.g. Strengths and weaknesses, season vs last 5">
      <label>Category</label>
      <select name="category">${COACH_DOC_CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join('')}</select>
      <label>Team (ours or the other team)</label>
      <input type="text" name="team" placeholder="e.g. Smiths Falls Bears, or Rockland Nationals">
      <label>Notes for the other coaches (optional)</label>
      <textarea name="description"></textarea>
      <p><button class="btn" type="submit">Upload document</button></p>
    </form>
    <form method="get" action="/coach/documents" class="filters"><div class="row">
      <input type="text" name="q" value="${esc(req.query.q || '')}" placeholder="Search title, team or notes" style="flex:2;min-width:180px">
      <select name="category"><option value="">All categories</option>${COACH_DOC_CATEGORIES.map((c) => `<option value="${c}"${cat === c ? ' selected' : ''}>${c}</option>`).join('')}</select>
      <button class="btn secondary" type="submit">Search</button>
    </div></form>
    <h3>Documents (${docs.length})</h3>
    ${cards}`, { ...req.user, csrf: csrfToken(req) }));
}
app.get('/coach/documents', requireLogin, requireCoach, async (req, res) => {
  await coachDocsPage(req, res, null);
});
app.post('/coach/documents', requireLogin, requireCoach, handleCoachDocUpload, checkCsrf, async (req, res) => {
  if (req.uploadError) return coachDocsPage(req, res, req.uploadError);
  if (!req.file) return coachDocsPage(req, res, 'Pick a file to upload.');
  const ext = path.extname(String(req.file.originalname || '')).toLowerCase();
  const contentType = COACH_DOC_TYPES[ext];
  if (!contentType) return coachDocsPage(req, res, 'That file type is not allowed.');
  const fileName = path.basename(String(req.file.originalname || 'document' + ext)).slice(0, 180);
  const title = String(req.body.title || '').trim().slice(0, 200) || fileName.replace(/\.[^.]+$/, '');
  const category = COACH_DOC_CATEGORIES.includes(String(req.body.category || '')) ? String(req.body.category) : 'Document';
  const team = String(req.body.team || '').trim().slice(0, 120);
  const description = String(req.body.description || '').trim().slice(0, 2000);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'document';
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const key = `coach-docs/${stamp}-${crypto.randomBytes(4).toString('hex')}-${slug}${ext}`;
  if (r2Configured()) {
    const push = await r2PutObject(key, req.file.buffer, contentType);
    if (!push.ok) return coachDocsPage(req, res, `Storage did not accept the upload (${push.status}). Please try again.`);
  } else {
    fs.writeFileSync(path.join(coachDocLocalDir(), path.basename(key)), req.file.buffer);
  }
  await db.prepare('INSERT INTO coach_documents (title, category, team, description, file_name, storage_key, content_type, size_bytes, uploaded_by, uploaded_by_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(title, category, team, description, fileName, key, contentType, req.file.size, req.user.id, req.user.display_name);
  // Deliberately no recordChanges/notifyChange: no emails for coach docs.
  res.redirect('/coach/documents?added=1');
});
async function serveCoachDocument(req, res, download) {
  const doc = await db.prepare('SELECT * FROM coach_documents WHERE id = ?').get(parseInt(req.params.id, 10));
  if (!doc) return res.status(404).send(page('Not found', '<p>That document does not exist.</p>', req.user));
  if (r2Configured()) {
    const url = r2PresignedGetUrl(doc.storage_key, 3600, download ? doc.file_name : null);
    if (!url) return res.status(500).send('Storage is not configured.');
    return res.redirect(url);
  }
  const filePath = path.join(coachDocLocalDir(), path.basename(doc.storage_key));
  if (!fs.existsSync(filePath)) return res.status(404).send('That file is missing from storage.');
  res.type(doc.content_type);
  if (download) return res.download(filePath, doc.file_name);
  return res.sendFile(filePath);
}
app.get('/coach/documents/:id/view', requireLogin, requireCoach, async (req, res) => {
  await serveCoachDocument(req, res, false);
});
app.get('/coach/documents/:id/download', requireLogin, requireCoach, async (req, res) => {
  await serveCoachDocument(req, res, true);
});
app.post('/coach/documents/:id/delete', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const doc = await db.prepare('SELECT * FROM coach_documents WHERE id = ?').get(parseInt(req.params.id, 10));
  if (!doc) return res.status(404).send('Document not found.');
  if (r2Configured()) {
    await r2DeleteObject(doc.storage_key);
  } else {
    try { fs.unlinkSync(path.join(coachDocLocalDir(), path.basename(doc.storage_key))); } catch (e) {}
  }
  await db.prepare('DELETE FROM coach_documents WHERE id = ?').run(doc.id);
  res.redirect('/coach/documents?deleted=1');
});

// Backwards-compat redirect for the old dashboard clip flag.
app.use((req, res) => res.status(404).send(page('Not found', '<p>That page does not exist.</p><p><a href="/">Home</a></p>', req.user || null)));

// Start the server. The database opens first (async for Turso); routes
// only run after that, so `db` is always set when a request arrives.
async function main() {
  db = await openDb();
  app.listen(PORT, () => {
    console.log(`Bears player portal running at http://localhost:${PORT}`);
    console.log(`Database (${db.kind}): ${db.label}`);
  });
}

if (require.main === module) {
  main().catch((err) => { console.error('Failed to start:', err); process.exit(1); });
}

module.exports = { app, parseYouTubeId, pushFileToGitHub, makeUploadFileName };
