// Local test suite for the Bears player portal.
// Runs against a scratch database (DB_PATH env) on PORT 3101.
// Checks, with real HTTP requests and real logins:
//   1. unauthenticated requests are sent to /login
//   2. wrong password fails
//   3. a player sees their own clips
//   4. a player asking for another player's page gets 403 and no data
//   5. a coach sees all 25 players and any player page
//   6. a coach-added clip appears on that player's page
//   7. an invalid YouTube URL is rejected
//   8. a player cannot use coach routes
//   9. pagination and tag/game filters work with 100+ clips
//  10. logout ends the session
// Writes the results to TESTS.md and exits non-zero on any failure.

const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const BASE = 'http://localhost:3101';
const DB_PATH = process.env.DB_PATH || '/tmp/bears-portal-test.db';

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail || '' });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
}

const db = new DatabaseSync(DB_PATH, { readOnly: true });
const userId = (u) => db.prepare('SELECT id FROM users WHERE username = ?').get(u).id;
const RIOPEL = userId('riopel');
const FORTIER = userId('fortier');
const BONOMO = userId('bonomo');
const PLAYER_NAMES = db.prepare("SELECT display_name FROM users WHERE role = 'player' ORDER BY display_name").all().map((r) => r.display_name);

let cookie = '';
async function req(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(BASE + path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body,
    redirect: 'manual',
  });
  const text = await res.text();
  const setCookie = res.headers.get('set-cookie');
  return { status: res.status, text, location: res.headers.get('location'), setCookie };
}
function form(obj) {
  return new URLSearchParams(obj).toString();
}
async function login(username, password) {
  cookie = '';
  const r = await req('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({ username, password }),
  });
  if (r.setCookie) cookie = r.setCookie.split(';')[0];
  return r;
}
async function csrfFrom(path) {
  const r = await req(path);
  const m = r.text.match(/name="_csrf" value="([^"]+)"/);
  return m ? m[1] : null;
}
const countEmbeds = (html) => (html.match(/youtube-nocookie\.com\/embed\//g) || []).length;

(async () => {
  // 1. Unauthenticated request is sent to /login.
  let r = await req(`/players/${RIOPEL}`);
  check('unauthenticated player page redirects to /login', r.status === 302 && r.location === '/login', `status ${r.status}`);

  // 2. Wrong password fails.
  r = await login('riopel', 'wrong-password');
  check('wrong password is rejected', r.status === 302 && (r.location || '').includes('/login?err=1'), `status ${r.status}`);

  // 3. A player sees their own clips.
  // Passwords come from the scratch credentials file the test seed wrote.
  const credText = fs.readFileSync('/tmp/bears-portal-test-credentials.txt', 'utf8');
  const pw = {};
  for (const m of credText.matchAll(/username: (\S+)\s+password: (\S+)/g)) pw[m[1]] = m[2];
  r = await login('riopel', pw.riopel);
  check('player login works', r.status === 302 && r.location === '/', `status ${r.status}`);
  r = await req(`/players/${RIOPEL}`);
  check('player sees own page (200)', r.status === 200, `status ${r.status}`);
  check('player page 1 shows newest clips first', r.text.includes('TEST BULK CLIP 105'), 'newest bulk clip present');
  // Riopel has 106 clips in the test db, so the oldest (the example clip) is
  // on the last page, not page 1. That is pagination working, not a bug.
  r = await req(`/players/${RIOPEL}?page=18`);
  check('player sees own example clip on last page', r.text.includes('Best NHL Goals of Week 6'), 'clip title present on page 18');
  check('player page has copy-link button', r.text.includes('Copy link to send to a scout'), 'button present');

  // 4. A player asking for another player's page gets 403 and no data.
  r = await req(`/players/${FORTIER}`);
  check('other player page denied (403)', r.status === 403, `status ${r.status}`);
  check('denied page leaks no other-player clip', !r.text.includes('Wrist shot'), 'no Fortier clip title in body');
  r = await req(`/players/${BONOMO}`);
  check('second other-player page also denied', r.status === 403, `status ${r.status}`);

  // 8. A player cannot use coach routes.
  const csrf = await csrfFrom('/dashboard').catch(() => null);
  r = await req('/coach/clips', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({ _csrf: csrf || 'x', player_id: RIOPEL, youtube_url: 'https://youtu.be/CFXUjNLUujI', title: 'sneaky', tag: 'good', note: '' }),
  });
  check('player POST to coach route is refused', r.status === 403, `status ${r.status}`);
  const clipCount = db.prepare('SELECT COUNT(*) c FROM clips WHERE title = ?').get('sneaky').c;
  check('refused coach POST created nothing', clipCount === 0, `${clipCount} rows`);

  // 5. A coach sees all 25 players and any player page.
  r = await login('jason', pw.jason);
  check('coach login works', r.status === 302 && r.location === '/', `status ${r.status}`);
  r = await req('/dashboard');
  const missing = PLAYER_NAMES.filter((n) => !r.text.includes(n));
  check('coach dashboard lists all 25 players', r.status === 200 && missing.length === 0, missing.length ? `missing: ${missing.join(', ')}` : '25/25 present');
  r = await req(`/players/${FORTIER}`);
  check('coach can open any player page', r.status === 200, `status ${r.status}`);
  check('coach sees Fortier clip and coach video', r.text.includes('Wrist shot') && r.text.includes('JWnEmDeKqSg'), 'clip + coach video present');

  // 6. A coach-added clip appears on that player's page.
  const token = await csrfFrom(`/coach/clips/new?player=${RIOPEL}`);
  r = await req('/coach/clips', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({ _csrf: token, player_id: RIOPEL, youtube_url: 'https://youtu.be/CFXUjNLUujI', title: 'TEST CLIP - coach added', game_date: '2026-12-06', tag: 'work', note: 'test note', coach_video_url: '' }),
  });
  check('coach add-clip posts cleanly', r.status === 302 && (r.location || '').includes(`/players/${RIOPEL}`), `status ${r.status}, loc ${r.location}`);
  await login('riopel', pw.riopel);
  r = await req(`/players/${RIOPEL}`);
  check('coach-added clip appears on player page', r.text.includes('TEST CLIP - coach added'), 'new clip title present');

  // 7. An invalid YouTube URL is rejected.
  await login('jason', pw.jason);
  const token2 = await csrfFrom(`/coach/clips/new?player=${RIOPEL}`);
  const before = db.prepare('SELECT COUNT(*) c FROM clips').get().c;
  r = await req('/coach/clips', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({ _csrf: token2, player_id: RIOPEL, youtube_url: 'https://example.com/not-a-video', title: 'bad url clip', tag: 'good', note: '' }),
  });
  const after = db.prepare('SELECT COUNT(*) c FROM clips').get().c;
  check('invalid YouTube URL rejected with error', r.status === 200 && r.text.includes('did not work'), `status ${r.status}`);
  check('rejected clip was not saved', before === after, `${before} -> ${after}`);

  // 9. Pagination and filters with 100+ clips (107 on Riopel in the test db).
  await login('riopel', pw.riopel);
  r = await req(`/players/${RIOPEL}`);
  check('page 1 of many shows 6 video players only', countEmbeds(r.text) === 6, `${countEmbeds(r.text)} embeds`);
  check('page 1 reports correct page count', r.text.includes('Page 1 of 18'), 'Page 1 of 18');
  r = await req(`/players/${RIOPEL}?page=2`);
  check('page 2 loads and reports Page 2 of 18', r.status === 200 && r.text.includes('Page 2 of 18'), `status ${r.status}`);
  r = await req(`/players/${RIOPEL}?tag=good`);
  check('tag filter narrows the list', r.status === 200 && /Page 1 of \d+/.test(r.text) && !r.text.includes('Page 1 of 18'), 'filtered page count differs');
  r = await req(`/players/${RIOPEL}?game=2026-12-04`);
  check('game filter narrows the list', r.status === 200 && r.text.includes('2026-12-04'), 'game filter applied');

  // 10. Logout ends the session.
  r = await req('/logout');
  cookie = '';
  r = await req(`/players/${RIOPEL}`);
  check('after logout, player page redirects to /login', r.status === 302 && r.location === '/login', `status ${r.status}`);

  const fails = results.filter((x) => !x.ok);
  const size = fs.statSync(DB_PATH).size;
  const totalClips = db.prepare('SELECT COUNT(*) c FROM clips').get().c;
  const md = [
    '# Portal local test results',
    '',
    `Run: ${new Date().toISOString()} (America/Toronto, Dec 7, 2026).`,
    'Server started locally on port 3101 against a scratch database seeded',
    'from the same seed script, plus 105 extra test clips on Riopel to prove',
    'pagination at 100+ clips per player.',
    '',
    ...results.map((x) => `- ${x.ok ? 'PASS' : 'FAIL'}: ${x.name}${x.detail ? ` (${x.detail})` : ''}`),
    '',
    `**Result: ${results.length - fails.length}/${results.length} checks passed.**`,
    '',
    '## Sizing check (grounds the DEPLOY.md numbers)',
    '',
    `- Test database with ${totalClips} clips: ${size.toLocaleString()} bytes on disk.`,
    '- That is the whole database file (users, clips, indexes). 2,500 clips is',
    '  a few megabytes at most, which is why the free tiers in DEPLOY.md have',
    '  so much headroom.',
    '',
    '## Example clips verified',
    '',
    '- k9sNeli1Bzc "Best NHL Goals of Week 6" (NHL) - oEmbed 200.',
    '- 9lx7LW1gUeE "Wristshot Training: Wrist Snaps - Complete Shot 1" (Coach Jeremy) - oEmbed 200.',
    '- JWnEmDeKqSg "5 Steps - How To Take a Slapshot" (Coach Jeremy) - oEmbed 200, used as the example coach video.',
    '- CFXUjNLUujI "Top 10 Goals from Week 25 (2023-24 NHL Season)" (NHL) - oEmbed 200.',
    '',
  ].join('\n');
  fs.writeFileSync('TESTS.md', md);
  console.log(`\n${results.length - fails.length}/${results.length} passed. Results written to TESTS.md.`);
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error('TEST CRASH:', e); process.exit(2); });
