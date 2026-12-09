// Seed development plans for the Bears player portal.
// Inserts or updates one current plan per player from dev_plans_data.js.
// Works against a local sqlite file (DB_PATH) and against Turso when
// TURSO_DATABASE_URL / TURSO_AUTH_TOKEN are set.
// The updater recorded on every plan is Jason (coach), since he commissioned
// the plans. A coach or the player can edit them later from the portal.
//
// Usage:  node seed_dev_plans.js
//         (safe to re-run: it upserts, it never wipes users or clips)

const { openDb } = require('./db');
const { DEV_PLANS } = require('./dev_plans_data.js');

async function main() {
  const db = await openDb();
  const jason = await db.prepare("SELECT id FROM users WHERE username = ? AND role = 'coach'").get('jason');
  const updaterId = jason ? jason.id : null;
  if (!updaterId) console.log('Note: coach jason not found, plans will record no updater.');

  let inserted = 0;
  let updated = 0;
  const missing = [];
  for (const [username, plan] of Object.entries(DEV_PLANS)) {
    const user = await db.prepare("SELECT id FROM users WHERE username = ? AND role = 'player'").get(username);
    if (!user) { missing.push(username); continue; }
    const json = JSON.stringify(plan);
    const existing = await db.prepare('SELECT id FROM dev_plans WHERE player_id = ?').get(user.id);
    if (existing) {
      await db.prepare("UPDATE dev_plans SET plan_json = ?, updated_at = datetime('now'), updated_by = ? WHERE player_id = ?")
        .run(json, updaterId, user.id);
      updated++;
    } else {
      await db.prepare('INSERT INTO dev_plans (player_id, plan_json, updated_by) VALUES (?, ?, ?)')
        .run(user.id, json, updaterId);
      inserted++;
    }
  }
  console.log(`Development plans: ${inserted} inserted, ${updated} updated, ${missing.length} players not found${missing.length ? ' (' + missing.join(', ') + ')' : ''}.`);
  if (db.close) db.close();
}

main().catch((err) => { console.error('Seed dev plans failed:', err); process.exit(1); });
