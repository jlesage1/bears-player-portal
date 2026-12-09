# Smiths Falls Bears Player Portal

A private portal for Bears coaches and players. Coaches upload game clips
(unlisted YouTube links) with notes explaining what was good and what to work
on. Each player logs in and sees **only their own page**. Coaches see every
player. Players can copy a clip link and send it to a pro or college scout.

**Everything is free.** The portal stores only text (YouTube video ids,
titles, dates, tags, notes) in a small SQLite database. Video storage and
streaming are YouTube's, not ours. See `DEPLOY.md` for the sizing numbers.

## How it works

- **Players** log in with a username and password. They see their own clips
  grouped by tag: **Keep doing it** (good) and **Work on** (needs improvement).
  Each clip embeds the YouTube player, shows the coach note, and, where the
  coach added one, a coach video (YouTube or Loom) explaining the clip. A
  "Copy link to send to a scout" button copies the YouTube link. Each player
  also has a **Development plan** (see below) that they can view and edit.
- **Coaches** log in and see all 25 players. From a player page they can add,
  edit or delete clips, and from the dashboard they can add or remove players
  and change a player's password. They can view and edit any player's
  development plan.
- **Privacy is enforced server-side.** Every player page and plan checks the
  logged-in session against the player id in the URL. A player who guesses
  another player's page address gets a 403 denial, not the other player's
  clips or plan. There is no client-side-only check anywhere.

## Development plans

Modelled on the Anaheim Ducks template Jason provided. Each player has one
current plan: season stats, player identity, projected role, four identity
keys, individual skills, offensive and defensive technical/tactical skills,
and key drills. Goalies get a goaltending version (positioning, rebound
control, puck handling, reads).

- A player can view and **edit their own plan** (their own plan only).
- A coach can view and edit **any** player's plan.
- The plan page shows who last updated it and when.
- Plans are seeded from `dev_plans_data.js` with `node seed_dev_plans.js`
  (safe to re-run: it inserts new plans and updates existing ones, and
  never touches users or clips). The stats in the seeded plans come from
  the real Bears analytics (`tables_v2.json`, 26 games Sep 18 - Dec 6,
  2026); where the template has a stat we do not have, it is left out
  rather than made up.

## Activity log and change notifications

Every plan create/edit, clip add/delete, note add/update, and coach-video
add is recorded in the `activity_log` table (who did what, to which player,
what changed, when). The coach dashboard shows a **Recent activity** feed,
newest first, so coaches can see at a glance what changed.

When a change is made, the portal also emails the four coaches and the
affected player (if they have an email on file). Email is set up with
environment variables only (see below); if no email is configured, the
send is skipped silently and the save still works. The activity log is
the reliable record; email is a best-effort extra.

- Coach emails are seeded: Jason LeSage (jason.lesage1@gmail.com), Pat
  Malloy (Pmalloy@sympatico.ca), Kyle Rankin (Kmrankin19@gmail.com),
  Marc LaFleur (lafleur_marc@hotmail.com).
- Player emails start blank. A coach sets one from the dashboard
  ("Save email" form) or when adding a player.
- Email is sent with nodemailer over SMTP. Set these on Render when an
  email account is ready: `SMTP_HOST`, `SMTP_PORT` (default 587),
  `SMTP_SECURE` (true if port 465), `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
  (defaults to SMTP_USER), `PORTAL_URL` (defaults to the live portal URL).
  No password or API key is stored in the code or the repo.

## Run it locally

Requires Node.js 22 or newer (for the built-in `node:sqlite`).

```sh
npm install
npm run seed        # creates data/bears-portal.db and credentials/seed-credentials.txt
node seed_dev_plans.js   # adds the 25 development plans
npm start           # serves at http://localhost:3000
```

`npm run seed` refuses if users already exist. `npm run seed --force` wipes
users and clips and reseeds.

Environment variables (all optional locally):

- `PORT` — default 3000.
- `SESSION_SECRET` — set a long random value in production. The default is
  for local use only.
- `DB_PATH` — default `./data/bears-portal.db`.
- `COOKIE_SECURE=true` — set in production behind HTTPS.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`,
  `SMTP_FROM`, `PORTAL_URL` — email notifications (see "Activity log and
  change notifications" above). All optional; without them, no email is
  sent and the activity log is the only record.

## Logins

Seeded accounts live in `credentials/seed-credentials.txt` (mode 0600, **for
Jason only**, never commit it, never paste it into the app). Usernames are
lowercase last names: `riopel`, `benoit`, `campbell`, and so on. Coaches:
`jason` (Jason LeSage), `pat` (Pat Malloy), `kyle` (Kyle Rankin), `marc`
(Marc LaFleur). Passwords are random per account and hashed with bcrypt.

## Adding clips (coach)

1. Upload the clip to the team's YouTube channel as **Unlisted**. See
   `YOUTUBE.md`.
2. Open the player's page, click **Add a clip**, paste the YouTube link
   (watch, youtu.be or embed link all work), add a title, game date, tag
   (Keep doing it / Work on), and a note.
3. Optionally paste a coach video link (YouTube or Loom) of yourself
   explaining the clip.

The portal validates the YouTube link and stores the 11-character video id.
It never stores a video file.

## Example clips

The seed adds 3 example clips (marked EXAMPLE) on Riopel, Fortier and
Bonomo, using real public YouTube videos, so Jason can see it working.
**Delete them from the coach dashboard before going live.** They are the
only clips in the seeded database.

## Large clip lists

A player page with ~100 clips stays fast on a phone: clips are filtered by
tag (all / keep doing it / work on) and by game, and only 6 video players
load at a time (pagination). The database for 2,500 clips is a few megabytes
(see `DEPLOY.md`).

## Roster notes (Dec 7, 2026)

- Identity is the full name, never the number alone. Two players share
  InStat number 5 in the source data: Beaudoin's player page lists #5 but he
  wears #59 in games, and Bonomo is #5. Carroll and Prudhomme are both
  listed as #14 in the roster given. Prudhomme is #51 on the CCHL site and
  #14 in InStat; #14 is used here. A coach can correct a number or name by
  removing and re-adding the player.
- Ebrahim and Polyviou are listed without a first name in the source data.
  Same fix applies.

## Files

- `server.js` — the whole app (routes, auth, pages).
- `db.js` — SQLite schema and open helper.
- `seed.js` — creates coaches, players, example clips, credentials file.
- `dev_plans_data.js` — the 25 tailored development plans (data only).
- `seed_dev_plans.js` — inserts/updates the plans into the database.
- `email.js` — change-notification emails (SMTP from env vars only).
- `data/` — the SQLite database (created on first run, gitignored).
- `credentials/` — the generated login sheet (gitignored, Jason only).
- `DEPLOY.md` — how to put it on the internet for free.
- `YOUTUBE.md` — how to upload clips as Unlisted.
- `TESTS.md` — local test results.
- `test.sh` — the test script that produced them.
