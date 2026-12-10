// Copy the local seeded portal database into Turso, preserving user ids
// and password hashes so every login stays exactly the same.
// The live database then matches the local seed: 4 coaches, 25 players,
// 3 EXAMPLE clips.
//
// Usage (env vars from credentials/turso-credentials.txt):
//   TURSO_DATABASE_URL=libsql://... TURSO_AUTH_TOKEN=... node copy-local-to-turso.js
//   TURSO_DATABASE_URL=... TURSO_AUTH_TOKEN=... node copy-local-to-turso.js --force
// Reads the local file from DB_PATH or ./data/bears-portal.db.
// Refuses if Turso already has users, unless --force (wipes Turso first).
// Never touches credentials/seed-credentials.txt.

const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const { openDb } = require('./db');

async function main() {
  const localPath = process.env.DB_PATH || path.join(__dirname, 'data', 'bears-portal.db');
  const local = new DatabaseSync(localPath, { readOnly: true });
  const users = local.prepare('SELECT * FROM users ORDER BY id').all();
  const clips = local.prepare('SELECT * FROM clips ORDER BY id').all();
  console.log(`Local: ${users.length} users, ${clips.length} clips.`);

  const db = await openDb();
  if (db.kind !== 'turso') {
    console.error('TURSO_DATABASE_URL is not set. Nothing copied.');
    process.exit(1);
  }
  const force = process.argv.includes('--force');
  const existing = (await db.prepare('SELECT COUNT(*) c FROM users').get()).c;
  if (existing > 0 && !force) {
    console.error(`Turso already has ${existing} users. Run with --force to wipe and recopy.`);
    process.exit(1);
  }
  if (force) {
    await db.batch([
      { sql: 'DELETE FROM clips', args: [] },
      { sql: 'DELETE FROM users', args: [] },
    ]);
    console.log('Wiped existing Turso users and clips.');
  }

  // One batch round trip for all inserts: the sandbox network drops
  // connections, and 32 separate inserts died partway on the first try.
  const stmts = [];
  for (const u of users) {
    stmts.push({ sql: 'INSERT INTO users (id, username, display_name, role, number, position, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', args: [u.id, u.username, u.display_name, u.role, u.number, u.position, u.password_hash, u.created_at] });
  }
  for (const c of clips) {
    stmts.push({ sql: 'INSERT INTO clips (id, player_id, youtube_id, file, title, game_date, tag, note, coach_video_url, coach_video_youtube_id, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', args: [c.id, c.player_id, c.youtube_id, c.file || null, c.title, c.game_date, c.tag, c.note, c.coach_video_url, c.coach_video_youtube_id, c.created_by, c.created_at] });
  }
  await db.batch(stmts);
  console.log(`Inserted ${users.length} users, ${clips.length} clips in one batch.`);

  // Verify by reading back (one batch round trip).
  const [backUsers, backCoaches, backPlayers, backClips, backClipTitles, hashCheck] = await db.batch([
    { sql: 'SELECT COUNT(*) c FROM users', args: [] },
    { sql: "SELECT COUNT(*) c FROM users WHERE role = 'coach'", args: [] },
    { sql: "SELECT COUNT(*) c FROM users WHERE role = 'player'", args: [] },
    { sql: 'SELECT COUNT(*) c FROM clips', args: [] },
    { sql: 'SELECT id, player_id, title FROM clips ORDER BY id', args: [] },
    { sql: "SELECT password_hash FROM users WHERE username = 'jason'", args: [] },
  ]).then((rs) => rs.map((r) => r.rows));
  const backUsersN = backUsers[0].c;
  const backCoachesN = backCoaches[0].c;
  const backPlayersN = backPlayers[0].c;
  const backClipsN = backClips[0].c;
  const localJasonHash = local.prepare("SELECT password_hash FROM users WHERE username = 'jason'").get().password_hash;
  console.log(`Turso now: ${backUsersN} users (${backCoachesN} coaches, ${backPlayersN} players), ${backClipsN} clips.`);
  console.log('Clips:', JSON.stringify(backClipTitles));
  console.log('Jason password hash identical to local:', hashCheck[0].password_hash === localJasonHash);
  if (backUsersN !== users.length || backClipsN !== clips.length || hashCheck[0].password_hash !== localJasonHash) {
    console.error('MISMATCH after copy.');
    process.exit(1);
  }
  console.log('Copy verified.');
}

main().catch((err) => { console.error('Copy failed:', err); process.exit(1); });
