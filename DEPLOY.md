# Deploying the Bears player portal for free

**Hard rule from Jason: everything free, no out-of-pocket cost, no asking the
team for money.** This page shows why the portal stays free even at 100 clips
per player, which free hosts to use, what their limits are, and the exact
steps to go live.

## Why 100 clips per player costs nothing extra

The portal stores only text. One clip row is a YouTube video id (11
characters), a title, a game date, a tag, a note and an optional coach-video
link: roughly 400-600 bytes per clip. The math:

- 2,500 clips (25 players x 100 clips) = about 1.0-1.5 MB of clip rows.
- 29 user accounts = about 10 KB.
- SQLite overhead and indexes included, the whole database is **a few
  megabytes at most**.
- Video storage and streaming are YouTube's, not the portal's. The portal
  never stores, transcodes or serves a video file. A page load is 10-30 KB
  of HTML; the video bytes come from YouTube.

So going from 3 clips to 2,500 clips changes nothing about the hosting bill.
It is still $0.

## Recommended setup: Render (free) + Turso (free)

Both are free tiers with **no credit card required**.

| Service | Free tier | Limit | Where this portal sits |
|---|---|---|---|
| Render web service, free plan | 750 instance hours/month, 100 GB bandwidth/month | One service running 24/7 uses about 720 hours/month, inside the 750. Free instances spin down after 15 minutes with no traffic; the first visit after that takes about 30-60 seconds to wake up. | HTML only, 10-30 KB per page. Even 5,000 page loads a month is about 150 MB, or 0.15% of the 100 GB bandwidth. |
| Turso database, free tier | 9 GB storage per database, 500M rows read/month, 25M rows written/month | Storage and read limits | Database is a few MB of 9 GB (about 0.06%). A page load reads tens of rows; even 5,000 page loads a month is roughly 500,000 rows, or 0.1% of the allowance. |

**Why two services instead of one:** Render's free plan has an ephemeral
filesystem, so a SQLite file stored on the Render machine would be wiped on
restart or redeploy. The database has to live somewhere persistent, and
Turso's free tier is exactly that: a hosted SQLite-compatible database
(libSQL), free, no card. The app's SQL is plain and portable, so the swap is
one small module change, not a rewrite. See "The one code change" below.

**What happens at the limits:** nothing the team will ever hit. The portal
would need about 600x its expected traffic to approach Render's bandwidth
limit and about 1,000x its expected reads to approach Turso's read limit.
If the team somehow outgrew the free tiers, the app would keep working and
only the bill would change, which is a decision for later, not a surprise.

## The one code change before going live

The app as built uses `node:sqlite` against a local file. Before the first
deploy, the database module (`db.js`) is swapped for Turso's libSQL client
(`@libsql/client`), pointed at `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.
Same tables, same queries. I will make that change when Jason is ready to go
live; it is a small job and it is included in the build, not a separate
project.

## Alternative: Fly.io (runs the app as-is, but needs a card on file)

Fly.io gives about $5/month of free allowance. A 256 MB shared machine plus
a 1 GB persistent volume costs about $2.10/month, inside the allowance, so
still $0 out of pocket, and the SQLite file would persist on the volume with
no code change and no sleeping. The catch: Fly.io requires a credit card on
file for verification even though the bill is $0. Jason said no card if
possible, so this is second choice, not the recommendation.

Not recommended: Railway (no free tier any more), Vercel/Netlify (serverless
does not fit a stateful Express + SQLite app without the same Turso change
plus more rework), Cloudflare Workers + D1 (free and no card, but the
Express app would need porting to Workers).

## What Jason needs to do (the one step I cannot do for him)

I cannot create accounts in Jason's name. He needs to:

1. Create a free Render account at https://render.com (email and password,
   no card). Note the account email and password somewhere safe.
2. Create a free Turso account at https://turso.tech (sign in with GitHub,
   no card). Create one database called `bears-portal` and copy its URL and
   auth token.
3. Tell me both are done. I will make the Turso driver change, finish
   `render.yaml`, and hand back the exact deploy commands, or walk him
   through them live.

Then, in Render, set these environment variables on the web service:

- `SESSION_SECRET` — a long random string. Render can generate one
  (`generateValue: true` is already in `render.yaml`). Never use the local
  dev default in production.
- `COOKIE_SECURE` — `true`.
- `TURSO_DATABASE_URL` — from the Turso dashboard.
- `TURSO_AUTH_TOKEN` — from the Turso dashboard.

Optional, for change-notification emails (see README.md). Without these,
no email is sent and the activity log on the dashboard is the only record:

- `SMTP_HOST`, `SMTP_PORT` (default 587), `SMTP_SECURE` (`true` if port 465),
  `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — from whichever email account or
  transactional-email service the team uses. No password or key is stored
  in the code or the repo.
- `PORTAL_URL` — the portal's public URL, used in the email body
  (defaults to `https://bears-player-portal.onrender.com`).

After the first deploy: log in as `jason`, delete the 3 EXAMPLE clips from
the coach dashboard, and hand out the player logins from
`credentials/seed-credentials.txt`.

## YouTube upload pace (honest note)

YouTube limits how many videos a channel can upload per day: around 50-100
a day for a verified channel. Uploading hundreds of clips at once would take
days of paced uploading, not one afternoon, but it is still free. In
practice coaches upload a few clips per game, so the limit never binds day
to day. See `YOUTUBE.md` for the upload steps, including verifying the
channel (needed for videos over 15 minutes and for the higher daily limit).

## Production notes

- Sessions live in server memory. Render free runs a single instance, so
  that is fine. If the instance restarts, everyone is simply logged out and
  logs back in. No data is lost: clips and accounts live in Turso.
- The app sets `httpOnly`, `sameSite=lax` cookies. Behind HTTPS,
  `COOKIE_SECURE=true` is required.
- No paid service is used anywhere: no paid video hosting, no paid auth
  provider, no paid database. If any of that ever changed, it would be a
  new decision, not something done quietly.
