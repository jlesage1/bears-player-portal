// Smiths Falls Bears player portal.
// Private portal: each player sees ONLY their own clips, enforced server-side.
// Coaches see every player and can add clips, notes and coach videos.
// Clips are unlisted YouTube videos. The portal stores links only, never video files.
//
// Run:  npm install && node seed.js && npm start
// Env:  PORT (default 3000), SESSION_SECRET (set a long random value in production),
//       DB_PATH (default ./data/bears-portal.db)

const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const { openDb } = require('./db');

const app = express();
let db; // opened by main() before the server starts listening
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: false }));
// Team logo and other static assets (Bears logo lives in public/).
app.use('/public', express.static(path.join(__dirname, 'public')));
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
  return db.prepare("SELECT id, username, display_name, role, number, position FROM users WHERE role = 'player' ORDER BY display_name").all();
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
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #f2f4f7; color: #1a1a1a; }
  header { background: #111; color: #fff; padding: 14px 16px; }
  header .inner { max-width: 760px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  header h1 { font-size: 18px; margin: 0; letter-spacing: .5px; display: flex; align-items: center; gap: 10px; }
  header h1 .logo { height: 38px; width: auto; }
  header a { color: #ffd400; text-decoration: none; font-size: 14px; }
  main { max-width: 760px; margin: 0 auto; padding: 16px; }
  h2 { font-size: 20px; margin: 6px 0 12px; }
  h3 { font-size: 16px; margin: 20px 0 8px; }
  .card { background: #fff; border: 1px solid #d9dee5; border-radius: 10px; padding: 14px; margin: 0 0 16px; }
  .video { position: relative; width: 100%; padding-top: 56.25%; border-radius: 8px; overflow: hidden; background: #000; }
  .video iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }
  .badge { display: inline-block; font-size: 12px; font-weight: 700; padding: 3px 9px; border-radius: 20px; margin-right: 6px; }
  .badge.good { background: #d9f2dd; color: #146c2e; }
  .badge.work { background: #fdeecb; color: #7a5b00; }
  .badge.example { background: #e3e3e3; color: #333; }
  .meta { color: #555; font-size: 13px; margin: 8px 0; }
  .note { white-space: pre-wrap; margin: 8px 0; line-height: 1.45; }
  .btn { display: inline-block; background: #ffd400; color: #111; border: 0; border-radius: 8px; padding: 10px 16px; font-size: 15px; cursor: pointer; text-decoration: none; font-weight: 600; }
  .btn.secondary { background: #e7ebef; color: #111; }
  .btn.danger { background: #111; color: #fff; }
  .btn.small { padding: 6px 10px; font-size: 13px; }
  label { display: block; font-weight: 600; font-size: 14px; margin: 12px 0 4px; }
  input[type=text], input[type=password], input[type=date], select, textarea { width: 100%; padding: 10px; font-size: 15px; border: 1px solid #b9c2cc; border-radius: 8px; }
  textarea { min-height: 90px; }
  .row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
  .player-list a { display: block; background: #fff; border: 1px solid #d9dee5; border-radius: 10px; padding: 12px 14px; margin: 0 0 8px; color: #111; text-decoration: none; font-weight: 600; }
  .player-list a span { color: #555; font-weight: 400; }
  .error { background: #fff3c4; color: #111; border: 1px solid #ffd400; border-radius: 8px; padding: 10px 12px; margin: 0 0 12px; font-weight: 600; }
  .ok { background: #e2f4e5; color: #146c2e; border: 1px solid #a8d8b0; border-radius: 8px; padding: 10px 12px; margin: 0 0 12px; }
  .copybtn { cursor: pointer; }
  .filters { background: #fff; border: 1px solid #d9dee5; border-radius: 10px; padding: 12px 14px; margin: 0 0 16px; }
  .filters .row { gap: 8px; }
  .filters select { width: auto; flex: 1; min-width: 130px; }
  .chips { color: #555; font-size: 13px; margin: 0 0 12px; }
  .pager { display: flex; justify-content: space-between; align-items: center; margin: 4px 0 16px; }
  main a { color: #111; text-decoration: underline; }
  main a.btn, main .player-list a { text-decoration: none; }
  footer { text-align: center; color: #555; font-size: 12px; padding: 18px; }
`;

function page(title, body, user) {
  const nav = user
    ? `<span>${esc(user.display_name)} (${esc(user.role)})</span>
       <span><a href="/">Home</a> &nbsp; <a href="/logout">Log out</a></span>`
    : '';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Bears Player Portal</title><style>${CSS}</style></head>
<body><header><div class="inner"><h1><img src="/public/bears-logo.png" class="logo" alt="Smiths Falls Bears logo">SMITHS FALLS BEARS &middot; PLAYER PORTAL</h1>${nav}</div></header>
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
</script></body></html>`;
}

function clipCard(clip, user) {
  const isExample = /EXAMPLE/i.test(clip.title) || /EXAMPLE/i.test(clip.note);
  const tag = clip.tag === 'good'
    ? '<span class="badge good">KEEP DOING IT</span>'
    : '<span class="badge work">WORK ON</span>';
  const example = isExample ? '<span class="badge example">EXAMPLE &ndash; DELETE</span>' : '';
  const watchUrl = `https://www.youtube.com/watch?v=${clip.youtube_id}`;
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
    <div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(clip.youtube_id)}" allowfullscreen title="${esc(clip.title)}"></iframe></div>
    <h3 style="margin-top:12px">${esc(clip.title)}</h3>
    <div>${tag}${example}</div>
    <p class="meta">${clip.game_date ? 'Game: ' + esc(clip.game_date) + ' &middot; ' : ''}Added ${esc(clip.created_at.slice(0, 10))}</p>
    ${clip.note ? `<p class="note">${esc(clip.note)}</p>` : ''}
    ${coachVideo}
    <p><button class="btn secondary small copybtn" data-link="${esc(watchUrl)}">Copy link to send to a scout</button></p>
    ${coachTools}
  </div>`;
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
  res.send(page('Log in', `<h2>Log in</h2>
    ${req.query.err ? '<p class="error">Wrong username or password.</p>' : ''}
    <form method="post" action="/login" class="card">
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

// ---- Coach dashboard: list of all players ----
app.get('/dashboard', requireLogin, requireCoach, async (req, res) => {
  const players = await listPlayers();
  const msg = req.query.added ? '<p class="ok">Player added.</p>'
    : req.query.removed ? '<p class="ok">Player removed.</p>'
    : req.query.pw ? '<p class="ok">Password changed.</p>'
    : req.query.clip ? '<p class="ok">Clip added.</p>'
    : req.query.clipdeleted ? '<p class="ok">Clip deleted.</p>'
    : req.query.clipedited ? '<p class="ok">Clip updated.</p>' : '';
  const rows = (await Promise.all(players.map(async (p) => {
    const clips = (await db.prepare('SELECT COUNT(*) c FROM clips WHERE player_id = ?').get(p.id)).c;
    return `<a href="/players/${p.id}">${esc(p.display_name)}${p.number ? ' #' + esc(p.number) : ''} <span>&middot; ${clips} clip${clips === 1 ? '' : 's'}</span></a>`;
  }))).join('');
  res.send(page('Coaches', `<h2>Players (${players.length})</h2>${msg}
    <div class="player-list">${rows}</div>
    <p><a class="btn" href="/coach/players/new">Add a player</a></p>
    <h3>Manage a player</h3>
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
  const msg = req.query.clip ? '<p class="ok">Clip added.</p>'
    : req.query.clipdeleted ? '<p class="ok">Clip deleted.</p>'
    : req.query.clipedited ? '<p class="ok">Clip updated.</p>' : '';
  const list = pageClips.length
    ? pageClips.map((c) => clipCard(c, user)).join('')
    : '<p class="meta">No clips match this filter yet.</p>';
  res.send(page(player.display_name, `<h2>${esc(player.display_name)}${player.number ? ' #' + esc(player.number) : ''}</h2>
    ${msg}
    <p class="chips">${goodCount} keep doing it &middot; ${workCount} work on &middot; ${clips.length} total</p>
    ${coachBar}${filterBar}${list}${pager}`, user));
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
  if (!username || !displayName || password.length < 8) return res.status(400).send('Fill in a name, username and a password of at least 8 characters.');
  if (await getUserByUsername(username)) return res.status(400).send('That username is already taken.');
  await db.prepare('INSERT INTO users (username, display_name, role, number, position, password_hash) VALUES (?, ?, ?, ?, ?, ?)')
    .run(username, displayName, 'player', number, position, bcrypt.hashSync(password, 10));
  res.redirect('/dashboard?added=1');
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

// ---- Coach: add / edit / delete clips ----
async function clipForm(req, res, clip, playerId, error) {
  const players = await listPlayers();
  const isEdit = !!clip;
  const c = clip || { player_id: playerId || '', youtube_url: '', title: '', game_date: '', tag: 'good', note: '', coach_video_url: '' };
  res.send(page(isEdit ? 'Edit clip' : 'Add a clip', `<h2>${isEdit ? 'Edit clip' : 'Add a clip'}</h2>
    ${error ? `<p class="error">${esc(error)}</p>` : ''}
    <form method="post" action="${isEdit ? `/coach/clips/${clip.id}/edit` : '/coach/clips'}" class="card">
      <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
      <label>Player</label>
      <select name="player_id">${players.map((p) => `<option value="${p.id}"${String(p.id) === String(c.player_id) ? ' selected' : ''}>${esc(p.display_name)}</option>`).join('')}</select>
      <label>YouTube link (watch, youtu.be or embed link, or the 11-character video id)</label>
      <input type="text" name="youtube_url" required value="${esc(c.youtube_url || (c.youtube_id ? 'https://www.youtube.com/watch?v=' + c.youtube_id : ''))}">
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

app.post('/coach/clips', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const playerId = parseInt(req.body.player_id, 10);
  const youtubeId = parseYouTubeId(req.body.youtube_url);
  const title = String(req.body.title || '').trim();
  const gameDate = String(req.body.game_date || '').trim() || null;
  const tag = req.body.tag === 'work' ? 'work' : 'good';
  const note = String(req.body.note || '').trim();
  const coachVideo = parseCoachVideo(req.body.coach_video_url);
  const player = await getUserById(playerId);
  if (!player || player.role !== 'player') return clipForm(req, res, null, req.body.player_id, 'Pick a player.');
  if (!youtubeId) return clipForm(req, res, null, req.body.player_id, 'That YouTube link did not work. Paste a youtube.com/watch, youtu.be or embed link.');
  if (!title) return clipForm(req, res, null, req.body.player_id, 'Give the clip a title.');
  if (req.body.coach_video_url && !coachVideo.url) return clipForm(req, res, null, req.body.player_id, 'That coach video link did not work. Paste a full YouTube or Loom link starting with https://.');
  await db.prepare(`INSERT INTO clips (player_id, youtube_id, title, game_date, tag, note, coach_video_url, coach_video_youtube_id, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(playerId, youtubeId, title, gameDate, tag, note, coachVideo.url, coachVideo.youtubeId, req.user.id);
  res.redirect(`/players/${playerId}?clip=1`);
});

app.get('/coach/clips/:id/edit', requireLogin, requireCoach, async (req, res) => {
  const clip = await db.prepare('SELECT * FROM clips WHERE id = ?').get(req.params.id);
  if (!clip) return res.status(404).send('Clip not found.');
  await clipForm(req, res, clip, clip.player_id);
});

app.post('/coach/clips/:id/edit', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const clip = await db.prepare('SELECT * FROM clips WHERE id = ?').get(req.params.id);
  if (!clip) return res.status(404).send('Clip not found.');
  const youtubeId = parseYouTubeId(req.body.youtube_url);
  const title = String(req.body.title || '').trim();
  const gameDate = String(req.body.game_date || '').trim() || null;
  const tag = req.body.tag === 'work' ? 'work' : 'good';
  const note = String(req.body.note || '').trim();
  const coachVideo = parseCoachVideo(req.body.coach_video_url);
  if (!youtubeId || !title) return clipForm(req, res, { ...clip, ...req.body }, clip.player_id, 'Check the YouTube link and the title.');
  if (req.body.coach_video_url && !coachVideo.url) return clipForm(req, res, { ...clip, ...req.body }, clip.player_id, 'That coach video link did not work.');
  await db.prepare('UPDATE clips SET youtube_id = ?, title = ?, game_date = ?, tag = ?, note = ?, coach_video_url = ?, coach_video_youtube_id = ? WHERE id = ?')
    .run(youtubeId, title, gameDate, tag, note, coachVideo.url, coachVideo.youtubeId, clip.id);
  res.redirect(`/players/${clip.player_id}?clipedited=1`);
});

app.post('/coach/clips/:id/delete', requireLogin, requireCoach, checkCsrf, async (req, res) => {
  const clip = await db.prepare('SELECT * FROM clips WHERE id = ?').get(req.params.id);
  if (!clip) return res.status(404).send('Clip not found.');
  await db.prepare('DELETE FROM clips WHERE id = ?').run(clip.id);
  res.redirect(`/players/${clip.player_id}?clipdeleted=1`);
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

module.exports = { app, parseYouTubeId };
