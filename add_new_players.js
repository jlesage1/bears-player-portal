// Add only the 5 new players to an existing portal database (Turso or local).
// Does NOT touch existing users or clips. Appends their logins to
// credentials/seed-credentials.txt (mode 0600). Safe to re-run: skips
// usernames that already exist.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const { openDb } = require('./db');

const NEW_PLAYERS = [
  { username: 'delamaire', display: 'Shane Delamaire', number: '11', position: 'skater' },
  { username: 'cox', display: 'Cooper Cox', number: '15', position: 'skater' },
  { username: 'barnett', display: 'Nicholas Barnett', number: '18', position: 'skater' },
  { username: 'pasher', display: 'Xander Pasher', number: '85', position: 'skater' },
  { username: 'ohare', display: "Darcy O'Hare", number: '30', position: 'goalie' },
];

async function main() {
  const db = await openDb();
  const insertUser = db.prepare(
    'INSERT INTO users (username, display_name, role, number, position, password_hash, email) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const added = [];
  for (const p of NEW_PLAYERS) {
    const existing = await db.prepare('SELECT id FROM users WHERE username = ?').get(p.username);
    if (existing) { console.log(`skip ${p.username}: already exists`); continue; }
    const pw = crypto.randomBytes(9).toString('base64url');
    await insertUser.run(p.username, p.display, 'player', p.number, p.position, bcrypt.hashSync(pw, 10), null);
    added.push({ username: p.username, display: p.display, password: pw });
    console.log(`added ${p.username} (${p.display})`);
  }
  if (added.length) {
    const credPath = path.join(__dirname, 'credentials', 'seed-credentials.txt');
    const lines = added.map(c => `PLAYER  ${c.display}  username: ${c.username}  password: ${c.password}`);
    fs.appendFileSync(credPath, '\n' + lines.join('\n') + '\n', { mode: 0o600 });
    console.log(`Appended ${added.length} logins to ${credPath}`);
  }
  console.log(`Done: ${added.length} new players added.`);
  if (db.close) db.close();
}
main().catch((err) => { console.error('Add players failed:', err); process.exit(1); });
