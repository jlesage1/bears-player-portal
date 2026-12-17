// Database layer for the Bears player portal.
// Two backends, one query surface:
//   - Turso (libSQL) when TURSO_DATABASE_URL is set (production on Render).
//   - Local node:sqlite file when it is not set (local dev, tests).
// The libSQL client is async, so every query returns a Promise, including
// on the local backend. server.js and seed.js await every call.
//
// Env: TURSO_DATABASE_URL, TURSO_AUTH_TOKEN (production);
//      DB_PATH (local file, default ./data/bears-portal.db).

const path = require('node:path');
const fs = require('node:fs');

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('player', 'coach')),
    number TEXT,
    position TEXT CHECK (position IN ('skater', 'goalie')),
    password_hash TEXT NOT NULL,
    email TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS clips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    youtube_id TEXT,
    file TEXT,
    title TEXT NOT NULL,
    game_date TEXT,
    tag TEXT NOT NULL CHECK (tag IN ('good', 'work')),
    note TEXT NOT NULL DEFAULT '',
    coach_video_url TEXT,
    coach_video_youtube_id TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_clips_player ON clips(player_id);
  CREATE TABLE IF NOT EXISTS dev_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    plan_json TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_by INTEGER REFERENCES users(id)
  );
  CREATE INDEX IF NOT EXISTS idx_dev_plans_player ON dev_plans(player_id);
  CREATE TABLE IF NOT EXISTS activity_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_id INTEGER REFERENCES users(id),
    actor_name TEXT NOT NULL,
    player_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    player_name TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_log(created_at DESC, id DESC);
  CREATE TABLE IF NOT EXISTS coach_documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Document',
    team TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    file_name TEXT NOT NULL,
    storage_key TEXT NOT NULL,
    content_type TEXT NOT NULL DEFAULT 'application/octet-stream',
    size_bytes INTEGER NOT NULL DEFAULT 0,
    uploaded_by INTEGER REFERENCES users(id),
    uploaded_by_name TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_coach_documents_created ON coach_documents(created_at DESC, id DESC);
`;

// Existing databases created before the email column existed get it added.
// Runs after SCHEMA, so on a fresh database the column is already there and
// the ALTER fails with "duplicate column", which is expected and swallowed.
// Any other failure is logged, never fatal: email is optional.
async function addEmailColumn(db) {
  try {
    await db.exec('ALTER TABLE users ADD COLUMN email TEXT');
  } catch (e) {
    const msg = String((e && e.message) || e);
    if (!msg.includes('duplicate column')) console.log('Email column migration:', msg);
  }
}

// Existing databases created before the file column existed get it added.
// Same pattern as addEmailColumn: on a fresh database the column is already
// there and the ALTER fails with "duplicate column", which is expected and
// swallowed. Any other failure is logged, never fatal: a clip without a
// file is just a YouTube clip.
async function addClipFileColumn(db) {
  try {
    await db.exec('ALTER TABLE clips ADD COLUMN file TEXT');
  } catch (e) {
    const msg = String((e && e.message) || e);
    if (!msg.includes('duplicate column')) console.log('Clip file column migration:', msg);
  }
}

function openLocalDb() {
  // Lazy require: production (Turso) never loads node:sqlite.
  const { DatabaseSync } = require('node:sqlite');
  const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'bears-portal.db');
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const raw = new DatabaseSync(DB_PATH);
  raw.exec('PRAGMA foreign_keys = ON;');
  raw.exec('PRAGMA journal_mode = WAL;');
  raw.exec(SCHEMA);
  const db = {
    kind: 'local',
    label: DB_PATH,
    prepare(sql) {
      const stmt = raw.prepare(sql);
      return {
        get: (...args) => Promise.resolve(stmt.get(...args)),
        all: (...args) => Promise.resolve(stmt.all(...args)),
        run: (...args) => Promise.resolve(stmt.run(...args)),
      };
    },
    exec: (sql) => Promise.resolve(raw.exec(sql)),
    // Run several statements in order, one call. Used by the Turso copy
    // script so a flaky network sees one round trip instead of dozens.
    batch: async (statements) => {
      const out = [];
      for (const s of statements) out.push(await raw.prepare(s.sql).run(...(s.args || [])));
      return out;
    },
    close: () => raw.close(),
  };
  // The ALTER runs synchronously inside db.exec, so this is complete
  // before openLocalDb returns even though the promise is not awaited.
  addEmailColumn(db);
  addClipFileColumn(db);
  return db;
}

async function openTursoDb() {
  const { createClient } = require('@libsql/client');
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN || undefined;
  const client = createClient({ url, authToken });
  try { await client.execute('PRAGMA foreign_keys = ON'); } catch (e) { /* remote may not accept it */ }
  await client.executeMultiple(SCHEMA);
  const db = {
    kind: 'turso',
    label: url,
    prepare(sql) {
      return {
        get: async (...args) => {
          const r = await client.execute({ sql, args });
          return r.rows.length ? r.rows[0] : undefined;
        },
        all: async (...args) => {
          const r = await client.execute({ sql, args });
          return r.rows;
        },
        run: async (...args) => {
          const r = await client.execute({ sql, args });
          return {
            lastInsertRowid: r.lastInsertRowid == null ? undefined : Number(r.lastInsertRowid),
            changes: r.rowsAffected,
          };
        },
      };
    },
    exec: (sql) => client.executeMultiple(sql),
    // One HTTP round trip for many statements (libSQL batch). The copy
    // script uses this so a flaky network does not die mid-seed.
    batch: (statements) => client.batch(statements.map((s) => ({ sql: s.sql, args: s.args || [] }))),
    close: () => client.close(),
  };
  await addEmailColumn(db);
  await addClipFileColumn(db);
  return db;
}

async function openDb() {
  if (process.env.TURSO_DATABASE_URL) return openTursoDb();
  return openLocalDb();
}

module.exports = { openDb };
