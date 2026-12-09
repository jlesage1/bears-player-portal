#!/bin/bash
# Runs the portal test suite against a scratch database.
# The scratch DB and scratch credentials live in /tmp, so the real seeded
# database and credentials file are never touched.
# Usage: ./test.sh
set -e
cd "$(dirname "$0")"

export DB_PATH=/tmp/bears-portal-test.db
export CREDENTIALS_PATH=/tmp/bears-portal-test-credentials.txt
rm -f "$DB_PATH" "$DB_PATH-wal" "$DB_PATH-shm" "$CREDENTIALS_PATH"

echo "Seeding scratch database..."
node seed.js --force > /dev/null

echo "Seeding development plans for all 25 players..."
node seed_dev_plans.js > /dev/null

echo "Adding 105 extra test clips for Riopel (106 total with the example)..."
node -e "
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(process.env.DB_PATH);
const riopel = db.prepare(\"SELECT id FROM users WHERE username = 'riopel'\").get().id;
const ins = db.prepare('INSERT INTO clips (player_id, youtube_id, title, game_date, tag, note, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)');
for (let i = 1; i <= 105; i++) {
  ins.run(riopel, 'k9sNeli1Bzc', 'TEST BULK CLIP ' + i, i % 2 ? '2026-12-06' : '2026-12-04', i % 2 ? 'good' : 'work', 'bulk test clip', 1);
}
console.log('test clips:', db.prepare('SELECT COUNT(*) c FROM clips').get().c);
"

PORT=3101 node server.js > /tmp/bears-portal-test-server.log 2>&1 &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null || true' EXIT

echo "Waiting for server..."
for i in $(seq 1 20); do
  if curl -s -o /dev/null http://localhost:3101/login; then break; fi
  sleep 0.5
done

node test.js
STATUS=$?
echo "Server log:"
cat /tmp/bears-portal-test-server.log
exit $STATUS
