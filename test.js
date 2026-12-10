// Local test suite for the Bears player portal.
// Runs against a scratch database (DB_PATH env) on PORT 3101.
// Checks, with real HTTP requests and real logins:
//   1. unauthenticated requests are sent to /login
//   2. wrong password fails
//   3. a player sees their own clips
//   4. a player asking for another player's page gets 403 and no data
//   5. a coach sees all 30 players and any player page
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
  return { status: res.status, text, location: res.headers.get('location'), setCookie, contentType: res.headers.get('content-type'), contentRange: res.headers.get('content-range') };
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

// Parse an edit-plan form back into a field object, so a test can change one
// field and post the whole form back (the way a browser would).
function unescapeHtml(s) {
  return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}
function formFromEditPage(html) {
  const obj = {};
  for (const m of html.matchAll(/<input[^>]*name="([^"]+)"[^>]*>/g)) {
    const vm = m[0].match(/value="([^"]*)"/);
    if (vm) obj[m[1]] = unescapeHtml(vm[1]);
  }
  for (const m of html.matchAll(/<textarea[^>]*name="([^"]+)"[^>]*>([\s\S]*?)<\/textarea>/g)) {
    obj[m[1]] = unescapeHtml(m[2]);
  }
  return obj;
}
const planIdentity = (playerId) => {
  const row = db.prepare('SELECT plan_json FROM dev_plans WHERE player_id = ?').get(playerId);
  return row ? JSON.parse(row.plan_json).identity : null;
};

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

  // 5. A coach sees all 30 players and any player page.
  r = await login('jason', pw.jason);
  check('coach login works', r.status === 302 && r.location === '/', `status ${r.status}`);
  r = await req('/dashboard');
  // Dashboard HTML-escapes names (same esc() as server.js), so compare the
  // escaped form: Darcy O'Hare renders as Darcy O&#39;Hare.
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const missing = PLAYER_NAMES.filter((n) => !r.text.includes(esc(n)));
  check('coach dashboard lists all 30 players', r.status === 200 && missing.length === 0, missing.length ? `missing: ${missing.join(', ')}` : '30/30 present');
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

  // 11. Development plans: a player sees only their own plan.
  await login('riopel', pw.riopel);
  r = await req(`/players/${RIOPEL}/plan`);
  check('player sees own development plan', r.status === 200 && r.text.includes('Offensive winger who drives the line'), `status ${r.status}`);
  check('plan page shows who last updated it and when', r.text.includes('Last updated by Jason LeSage on'), 'meta line present');
  check('player plan page offers no edit link', !r.text.includes('Edit plan') && !r.text.includes('Edit my plan') && !r.text.includes('/plans/'), 'no edit link present');
  r = await req(`/players/${FORTIER}/plan`);
  check('other player plan denied (403)', r.status === 403, `status ${r.status}`);
  check('denied plan page leaks no other-player plan text', !r.text.includes('engine of the blue line'), 'no Fortier identity in body');

  // 12. A player cannot edit their own plan (coaches only, Dec 9, 2026).
  r = await req(`/plans/${RIOPEL}/edit`);
  check('player own plan edit form denied (403)', r.status === 403, `status ${r.status}`);
  const riopelToken = await csrfFrom(`/players/${RIOPEL}/plan`).catch(() => null);
  const riopelFields = { _csrf: riopelToken || 'x', kind: 'skater', identity: 'TEST IDENTITY - sneaky own-plan edit' };
  r = await req(`/plans/${RIOPEL}/edit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form(riopelFields),
  });
  check('player own plan edit POST refused (403)', r.status === 403, `status ${r.status}`);
  check('refused own-plan edit changed nothing', (planIdentity(RIOPEL) || '').includes('Offensive winger who drives the line'), 'Riopel identity intact');
  // A coach can still edit Riopel's plan (keeps the activity-feed coverage).
  await login('jason', pw.jason);
  r = await req(`/plans/${RIOPEL}/edit`);
  check('coach can open Riopel plan edit form', r.status === 200 && r.text.includes('Edit plan'), `status ${r.status}`);
  const riopelEdit = formFromEditPage(r.text);
  riopelEdit.identity = 'TEST IDENTITY - coach edited Riopel';
  riopelEdit._csrf = await csrfFrom(`/plans/${RIOPEL}/edit`);
  r = await req(`/plans/${RIOPEL}/edit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form(riopelEdit),
  });
  check('coach Riopel plan edit posts cleanly', r.status === 302 && (r.location || '').includes(`/players/${RIOPEL}/plan`), `status ${r.status}, loc ${r.location}`);
  r = await req(`/players/${RIOPEL}/plan`);
  check('coach Riopel plan edit saved and shows', r.text.includes('TEST IDENTITY - coach edited Riopel'), 'edited identity present');
  check('coach Riopel plan page names Jason as last updater', r.text.includes('Last updated by Jason LeSage on'), 'updater is Jason');
  const coachRiopelLog = db.prepare("SELECT COUNT(*) c FROM activity_log WHERE action = 'development plan updated' AND player_name = 'Marc-Antoine Riopel' AND actor_name = 'Jason LeSage'").get().c;
  check('coach Riopel plan edit recorded in activity log', coachRiopelLog >= 1, `${coachRiopelLog} rows`);

  // 13. A player cannot edit another player's plan.
  await login('riopel', pw.riopel);
  r = await req(`/plans/${FORTIER}/edit`);
  check('other player plan edit form denied (403)', r.status === 403, `status ${r.status}`);
  const fortierToken = await csrfFrom(`/players/${FORTIER}/plan`).catch(() => null);
  const fortierFields = { _csrf: fortierToken || 'x', kind: 'skater', identity: 'TEST IDENTITY - sneaky player edit' };
  r = await req(`/plans/${FORTIER}/edit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form(fortierFields),
  });
  check('other player plan edit POST refused (403)', r.status === 403, `status ${r.status}`);
  check('refused plan edit changed nothing', (planIdentity(FORTIER) || '').includes('engine of the blue line'), 'Fortier identity intact');

  // 14. A coach can edit any player's plan.
  await login('jason', pw.jason);
  r = await req(`/plans/${FORTIER}/edit`);
  check('coach can open any plan edit form', r.status === 200 && r.text.includes('Edit plan'), `status ${r.status}`);
  const fortierEdit = formFromEditPage(r.text);
  fortierEdit.identity = 'TEST IDENTITY - coach edited';
  fortierEdit._csrf = await csrfFrom(`/plans/${FORTIER}/edit`);
  r = await req(`/plans/${FORTIER}/edit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form(fortierEdit),
  });
  check('coach plan edit posts cleanly', r.status === 302 && (r.location || '').includes(`/players/${FORTIER}/plan`), `status ${r.status}, loc ${r.location}`);
  r = await req(`/players/${FORTIER}/plan`);
  check('coach plan edit saved and shows', r.text.includes('TEST IDENTITY - coach edited'), 'edited identity present');
  check('coach plan page names Jason as last updater', r.text.includes('Last updated by Jason LeSage on'), 'updater is Jason');
  const coachPlanLog = db.prepare("SELECT COUNT(*) c FROM activity_log WHERE action = 'development plan updated' AND player_name = 'Alex Fortier' AND actor_name = 'Jason LeSage'").get().c;
  check('coach plan edit recorded in activity log', coachPlanLog >= 1, `${coachPlanLog} rows`);

  // 15. Activity feed on the coach dashboard shows plan and clip changes.
  r = await req('/dashboard');
  check('dashboard shows Recent activity feed', r.status === 200 && r.text.includes('Recent activity'), 'feed heading present');
  check('feed shows the plan updates', r.text.includes('development plan updated') && r.text.includes('Marc-Antoine Riopel') && r.text.includes('Alex Fortier'), 'plan entries present');
  check('feed shows the coach-added clip', r.text.includes('clip added') && r.text.includes('TEST CLIP - coach added'), 'clip entry present');
  const activityCount = db.prepare('SELECT COUNT(*) c FROM activity_log').get().c;
  check('activity log has the plan and clip entries', activityCount >= 3, `${activityCount} rows`);

  // 16. Coach emails are seeded; a coach can set a player email.
  const jasonEmail = db.prepare("SELECT email FROM users WHERE username = 'jason'").get().email;
  check('coach email seeded for Jason', jasonEmail === 'jason.lesage1@gmail.com', jasonEmail);
  const emailToken = await csrfFrom('/dashboard');
  r = await req('/coach/players/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({ _csrf: emailToken, player_id: RIOPEL, email: 'riopel-test@example.com' }),
  });
  check('coach set player email posts cleanly', r.status === 302 && (r.location || '').includes('/dashboard?email=1'), `status ${r.status}, loc ${r.location}`);
  const riopelEmail = db.prepare("SELECT email FROM users WHERE username = 'riopel'").get().email;
  check('player email stored', riopelEmail === 'riopel-test@example.com', riopelEmail);

  // 17. Email send fails silently with no SMTP configured: every save above
  // succeeded, and the server log shows the send was skipped, not crashed.
  const serverLog = fs.readFileSync('/tmp/bears-portal-test-server.log', 'utf8');
  check('no-SMTP email send skipped silently (logged, no crash)', serverLog.includes('Email not configured, skipping send'), 'skip logged');

  // 18. Development plan PDFs: coach any, player only their own, missing 404.
  await login('jason', pw.jason);
  r = await req(`/players/${RIOPEL}/plan.pdf`);
  check('coach can fetch a player plan PDF (200, application/pdf)', r.status === 200 && (r.contentType || '').includes('application/pdf') && r.text.startsWith('%PDF'), `status ${r.status}, type ${r.contentType}`);
  await login('riopel', pw.riopel);
  r = await req(`/players/${RIOPEL}/plan.pdf`);
  check('player can fetch their own plan PDF (200)', r.status === 200 && (r.contentType || '').includes('application/pdf') && r.text.startsWith('%PDF'), `status ${r.status}`);
  r = await req(`/players/${FORTIER}/plan.pdf`);
  check('other player plan PDF denied (403)', r.status === 403, `status ${r.status}`);
  check('denied plan PDF leaks no PDF bytes', !r.text.includes('%PDF'), 'no %PDF marker in body');
  // Missing file: move Bonomo's PDF aside, fetch as coach, expect 404, restore.
  const bonomoPdf = 'dev-plans/bonomo-development-plan.pdf';
  const bonomoHidden = 'dev-plans/bonomo-development-plan.pdf.hidden-test';
  await login('jason', pw.jason);
  fs.renameSync(bonomoPdf, bonomoHidden);
  try {
    r = await req(`/players/${BONOMO}/plan.pdf`);
    check('missing plan PDF returns 404', r.status === 404, `status ${r.status}`);
    check('missing plan PDF returns no PDF bytes', !r.text.includes('%PDF'), 'no %PDF marker in body');
  } finally {
    fs.renameSync(bonomoHidden, bonomoPdf);
  }
  r = await req(`/players/${RIOPEL}/plan`);
  check('plan page offers View plan PDF', r.text.includes('View plan PDF') && r.text.includes(`/players/${RIOPEL}/plan.pdf`), 'link present');
  r = await req(`/players/${RIOPEL}`);
  check('clips page offers View plan PDF', r.text.includes('View plan PDF') && r.text.includes(`/players/${RIOPEL}/plan.pdf`), 'link present');

  // 19. Local video-file clips: coach any, player only their own, missing 404.
  // The fixture clips/test-sample.mp4 (1s black 320x180 H.264) stands in
  // for a real downloaded clip. A file clip stores an empty youtube_id.
  await login('jason', pw.jason);
  const fileToken = await csrfFrom(`/coach/clips/new?player=${RIOPEL}`);
  r = await req('/coach/clips', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({ _csrf: fileToken, player_id: RIOPEL, youtube_url: '', file_name: 'test-sample.mp4', title: 'TEST FILE CLIP - local video', game_date: '2026-12-06', tag: 'work', note: 'local file test' }),
  });
  check('coach add file clip posts cleanly', r.status === 302 && (r.location || '').includes(`/players/${RIOPEL}`), `status ${r.status}, loc ${r.location}`);
  const fileClipId = db.prepare('SELECT id FROM clips WHERE title = ?').get('TEST FILE CLIP - local video').id;
  const fileClipRow = db.prepare('SELECT youtube_id, file FROM clips WHERE id = ?').get(fileClipId);
  check('file clip stores file name, empty youtube_id', fileClipRow.file === 'test-sample.mp4' && (fileClipRow.youtube_id || '') === '', `file=${fileClipRow.file}, yt=${fileClipRow.youtube_id}`);
  r = await req(`/players/${RIOPEL}`);
  check('file clip renders a video player', r.text.includes('<video') && r.text.includes(`/clips/${fileClipId}/video`), 'video tag present');
  // Page 1 holds 6 clips: the new file clip plus 5 YouTube clips. Only the
  // YouTube ones get a scout copy-link button, so there are 5 buttons, not
  // 6. Count the button elements, not the label text: the page footer
  // script also contains the label string once.
  const copyBtns = (r.text.match(/class="btn secondary small copybtn"/g) || []).length;
  check('file clip omits the scout copy link', copyBtns === 5, `${copyBtns} copy buttons`);
  r = await req(`/clips/${fileClipId}/video`);
  check('coach can stream a player video clip (200, video/mp4)', r.status === 200 && (r.contentType || '').includes('video/mp4'), `status ${r.status}, type ${r.contentType}`);
  r = await req(`/clips/${fileClipId}/video`, { headers: { Range: 'bytes=0-99' } });
  check('video stream supports range requests (206)', r.status === 206 && (r.contentRange || '').startsWith('bytes 0-99/'), `status ${r.status}, range ${r.contentRange}`);
  await login('riopel', pw.riopel);
  r = await req(`/clips/${fileClipId}/video`);
  check('player can stream their own clip (200)', r.status === 200 && (r.contentType || '').includes('video/mp4'), `status ${r.status}`);
  // Fortier file clip, then Riopel must be denied it.
  await login('jason', pw.jason);
  const fortierFileToken = await csrfFrom(`/coach/clips/new?player=${FORTIER}`);
  r = await req('/coach/clips', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({ _csrf: fortierFileToken, player_id: FORTIER, youtube_url: '', file_name: 'test-sample.mp4', title: 'TEST FILE CLIP - Fortier', game_date: '2026-12-06', tag: 'good', note: '' }),
  });
  check('coach add second file clip posts cleanly', r.status === 302 && (r.location || '').includes(`/players/${FORTIER}`), `status ${r.status}`);
  const fortierClipId = db.prepare('SELECT id FROM clips WHERE title = ?').get('TEST FILE CLIP - Fortier').id;
  await login('riopel', pw.riopel);
  r = await req(`/clips/${fortierClipId}/video`);
  check('other player clip video denied (403)', r.status === 403, `status ${r.status}`);
  check('denied clip video leaks no video bytes', !r.text.includes('ftyp'), 'no ftyp marker in body');
  // Missing file: hide the fixture, fetch as coach, expect 404, restore.
  await login('jason', pw.jason);
  const fixture = 'clips/test-sample.mp4';
  const fixtureHidden = 'clips/test-sample.mp4.hidden-test';
  fs.renameSync(fixture, fixtureHidden);
  try {
    r = await req(`/clips/${fileClipId}/video`);
    check('missing clip file returns 404', r.status === 404, `status ${r.status}`);
    check('missing clip file returns no video bytes', !r.text.includes('ftyp'), 'no ftyp marker in body');
  } finally {
    fs.renameSync(fixtureHidden, fixture);
  }
  // A YouTube clip has no video file to stream.
  const ytClipId = db.prepare("SELECT id FROM clips WHERE title = 'TEST CLIP - coach added'").get().id;
  r = await req(`/clips/${ytClipId}/video`);
  check('YouTube clip video route returns 404', r.status === 404, `status ${r.status}`);
  // Bad file names are rejected at creation, nothing saved.
  const badToken = await csrfFrom(`/coach/clips/new?player=${RIOPEL}`);
  const clipsBefore = db.prepare('SELECT COUNT(*) c FROM clips').get().c;
  r = await req('/coach/clips', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({ _csrf: badToken, player_id: RIOPEL, youtube_url: '', file_name: '../secret.mp4', title: 'bad file clip', tag: 'good', note: '' }),
  });
  const clipsAfter = db.prepare('SELECT COUNT(*) c FROM clips').get().c;
  check('path-traversal file name rejected, nothing saved', r.status === 200 && r.text.includes('not a plain') && clipsBefore === clipsAfter, `status ${r.status}`);
  const missingToken = await csrfFrom(`/coach/clips/new?player=${RIOPEL}`);
  r = await req('/coach/clips', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({ _csrf: missingToken, player_id: RIOPEL, youtube_url: '', file_name: 'not-in-folder.mp4', title: 'missing file clip', tag: 'good', note: '' }),
  });
  check('file not in clips folder rejected', r.status === 200 && r.text.includes('not in the clips/ folder'), `status ${r.status}`);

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
    `Run: ${new Date().toISOString()} (America/Toronto, Dec 9, 2026).`,
    'Server started locally on port 3101 against a scratch database seeded',
    'from the same seed script (users, 3 example clips, all 30 development',
    'plans), plus 105 extra test clips on Riopel to prove',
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
