// Seed the Bears player portal database.
// Creates the 4 coaches and 25 players with random passwords, plus 3 example
// clips (clearly marked EXAMPLE) so Jason can see it working.
// The passwords are written to credentials/seed-credentials.txt (mode 0600).
// That file is FOR JASON ONLY. Hand the logins out, then keep it somewhere safe.
//
// Usage:  node seed.js          (refuses if users already exist)
//         node seed.js --force  (wipes users and clips, then reseeds)

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const { openDb } = require('./db');

async function main() {
const db = await openDb();
const force = process.argv.includes('--force');

const existing = (await db.prepare('SELECT COUNT(*) c FROM users').get()).c;
if (existing > 0 && !force) {
  console.error(`Database already has ${existing} users. Run with --force to wipe and reseed.`);
  process.exit(1);
}
if (force) {
  await db.prepare('DELETE FROM clips').run();
  await db.prepare('DELETE FROM users').run();
  try { await db.exec("DELETE FROM sqlite_sequence WHERE name IN ('users', 'clips')"); } catch (e) { /* fresh db */ }
}

// Roster as approved by Jason, Dec 7, 2026. Identity is the full name, never
// the number alone: two players share InStat number 5 in the source data
// (Beaudoin's page lists #5 but he wears #59 in games; Bonomo is #5), and
// Carroll and Prudhomme are both listed as #14 in the roster given.
// Prudhomme is #51 on the CCHL site and #14 in InStat; #14 is used here and
// a coach can correct it from the dashboard flow (delete and re-add).
// Ebrahim and Polyviou are listed without a first name in the source data;
// a coach can fix the display name by deleting and re-adding the player.
const COACHES = [
  { username: 'jason', display: 'Jason LeSage', email: 'jason.lesage1@gmail.com' },
  { username: 'pat', display: 'Pat Malloy', email: 'Pmalloy@sympatico.ca' },
  { username: 'kyle', display: 'Kyle Rankin', email: 'Kmrankin19@gmail.com' },
  { username: 'marc', display: 'Marc LaFleur', email: 'lafleur_marc@hotmail.com' },
];

const PLAYERS = [
  { username: 'beaudoin', display: 'Lucas Beaudoin', number: '59', position: 'skater' },
  { username: 'benoit', display: 'Olivier Benoit', number: '2', position: 'skater' },
  { username: 'bonomo', display: 'Luca Bonomo', number: '5', position: 'skater' },
  { username: 'bourque', display: 'Simon Bourque', number: '12', position: 'skater' },
  { username: 'burchett', display: 'Nolan Burchett', number: '3', position: 'skater' },
  { username: 'carroll', display: 'Xavier Carroll', number: '14', position: 'skater' },
  { username: 'carvalho', display: 'Dean Carvalho', number: '17', position: 'skater' },
  { username: 'derbyshire', display: 'Will Derbyshire', number: '23', position: 'skater' },
  { username: 'dudizak', display: 'Jonathan Dudizak', number: '10', position: 'skater' },
  { username: 'ebrahim', display: 'Ebrahim', number: '75', position: 'skater' },
  { username: 'fortier', display: 'Alex Fortier', number: '20', position: 'skater' },
  { username: 'hockenhull', display: 'Kade Hockenhull', number: '13', position: 'skater' },
  { username: 'iannuzzi', display: 'Luca Iannuzzi', number: '7', position: 'skater' },
  { username: 'macisaac', display: 'Nick MacIsaac', number: '4', position: 'skater' },
  { username: 'miller', display: 'Matthew Miller', number: '8', position: 'skater' },
  { username: 'polyviou', display: 'Polyviou', number: '22', position: 'skater' },
  { username: 'prudhomme', display: 'Logan Prudhomme', number: '14', position: 'skater' },
  { username: 'riopel', display: 'Marc-Antoine Riopel', number: '21', position: 'skater' },
  { username: 'simeoni', display: 'Evan Simeoni', number: '9', position: 'skater' },
  { username: 'smith', display: 'Jacob Smith', number: '27', position: 'skater' },
  { username: 'vanderwal', display: 'Kian Vanderwal', number: '71', position: 'skater' },
  { username: 'weich', display: 'Jakob Weich', number: '24', position: 'skater' },
  { username: 'winterstein', display: 'Gavin Winterstein', number: '6', position: 'skater' },
  { username: 'delamaire', display: 'Shane Delamaire', number: '11', position: 'skater' },
  { username: 'cox', display: 'Cooper Cox', number: '15', position: 'skater' },
  { username: 'barnett', display: 'Nicholas Barnett', number: '18', position: 'skater' },
  { username: 'pasher', display: 'Xander Pasher', number: '85', position: 'skater' },
  { username: 'ohare', display: "Darcy O'Hare", number: '30', position: 'goalie' },
  { username: 'campbell', display: 'Beckett Campbell', number: null, position: 'goalie' },
  { username: 'heideman', display: 'Logan Heideman', number: null, position: 'goalie' },
];

// Example clips. All three video ids were verified as public, embeddable
// YouTube videos on Dec 7, 2026 (oEmbed returned 200 with the titles below).
// They are EXAMPLES ONLY. Delete them from the coach dashboard before going live.
const EXAMPLE_CLIPS = [
  {
    player: 'riopel', youtubeId: 'k9sNeli1Bzc', title: 'EXAMPLE: Best NHL Goals of Week 6',
    gameDate: '2026-12-06', tag: 'good',
    note: 'EXAMPLE CLIP - delete before going live. Good finish to keep doing: drive the net with speed and get the shot off quickly.',
    coachVideoUrl: null, coachVideoYoutubeId: null,
  },
  {
    player: 'fortier', youtubeId: '9lx7LW1gUeE', title: 'EXAMPLE: Wrist shot, quick release',
    gameDate: '2026-12-04', tag: 'work',
    note: 'EXAMPLE CLIP - delete before going live. Work on: get the puck off your stick faster, less wind-up, weight moving forward.',
    coachVideoUrl: 'https://www.youtube.com/watch?v=JWnEmDeKqSg', coachVideoYoutubeId: 'JWnEmDeKqSg',
  },
  {
    player: 'bonomo', youtubeId: 'CFXUjNLUujI', title: 'EXAMPLE: Top 10 Goals, Week 25',
    gameDate: '2026-12-06', tag: 'good',
    note: 'EXAMPLE CLIP - delete before going live. Good example of a defenceman joining the rush and finishing.',
    coachVideoUrl: null, coachVideoYoutubeId: null,
  },
];

function randomPassword() {
  return crypto.randomBytes(9).toString('base64url'); // 12 characters
}

const credentials = [];
const insertUser = db.prepare(
  'INSERT INTO users (username, display_name, role, number, position, password_hash, email) VALUES (?, ?, ?, ?, ?, ?, ?)'
);
const ids = {};

for (const c of COACHES) {
  const pw = randomPassword();
  const r = await insertUser.run(c.username, c.display, 'coach', null, null, bcrypt.hashSync(pw, 10), c.email);
  ids[c.username] = r.lastInsertRowid;
  credentials.push({ username: c.username, display: c.display, role: 'coach', password: pw });
}
for (const p of PLAYERS) {
  const pw = randomPassword();
  const r = await insertUser.run(p.username, p.display, 'player', p.number, p.position, bcrypt.hashSync(pw, 10), null);
  ids[p.username] = r.lastInsertRowid;
  credentials.push({ username: p.username, display: p.display, role: 'player', password: pw });
}

const insertClip = db.prepare(
  `INSERT INTO clips (player_id, youtube_id, title, game_date, tag, note, coach_video_url, coach_video_youtube_id, created_by)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
);
for (const c of EXAMPLE_CLIPS) {
  await insertClip.run(ids[c.player], c.youtubeId, c.title, c.gameDate, c.tag, c.note, c.coachVideoUrl, c.coachVideoYoutubeId, ids.jason);
}

// Credentials file. For Jason only. Never commit it to a public repo,
// never paste it into the app, never email it around.
// Override with CREDENTIALS_PATH (used by the test suite so it never
// overwrites the real credentials file).
const credDir = path.dirname(process.env.CREDENTIALS_PATH || path.join(__dirname, 'credentials', 'seed-credentials.txt'));
fs.mkdirSync(credDir, { recursive: true });
const credPath = process.env.CREDENTIALS_PATH || path.join(credDir, 'seed-credentials.txt');
const lines = [
  'SMITHS FALLS BEARS PLAYER PORTAL - LOGIN CREDENTIALS',
  'FOR JASON ONLY. Hand each login to its player or coach, then keep this',
  'file somewhere safe. Do not post it, email it around, or put it in the app.',
  'Coaches can change any player password from the coach dashboard.',
  '',
];
for (const c of credentials) {
  lines.push(`${c.role.toUpperCase()}  ${c.display}  username: ${c.username}  password: ${c.password}`);
}
lines.push('');
fs.writeFileSync(credPath, lines.join('\n'), { mode: 0o600 });

console.log(`Seeded ${COACHES.length} coaches, ${PLAYERS.length} players, ${EXAMPLE_CLIPS.length} example clips.`);
console.log(`Credentials written to ${credPath}`);
console.log('Jason logs in with username: jason (password in the credentials file).');
}

main().catch((err) => { console.error('Seed failed:', err); process.exit(1); });
