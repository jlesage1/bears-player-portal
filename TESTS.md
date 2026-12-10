# Portal local test results

Run: 2026-12-10T01:24:49.150Z (America/Toronto, Dec 9, 2026).
Server started locally on port 3101 against a scratch database seeded
from the same seed script (users, 3 example clips, all 30 development
plans), plus 105 extra test clips on Riopel to prove
pagination at 100+ clips per player.

- PASS: unauthenticated player page redirects to /login (status 302)
- PASS: wrong password is rejected (status 302)
- PASS: player login works (status 302)
- PASS: player sees own page (200) (status 200)
- PASS: player page 1 shows newest clips first (newest bulk clip present)
- PASS: player sees own example clip on last page (clip title present on page 18)
- PASS: player page has copy-link button (button present)
- PASS: other player page denied (403) (status 403)
- PASS: denied page leaks no other-player clip (no Fortier clip title in body)
- PASS: second other-player page also denied (status 403)
- PASS: player POST to coach route is refused (status 403)
- PASS: refused coach POST created nothing (0 rows)
- PASS: coach login works (status 302)
- PASS: coach dashboard lists all 30 players (30/30 present)
- PASS: coach can open any player page (status 200)
- PASS: coach sees Fortier clip and coach video (clip + coach video present)
- PASS: coach add-clip posts cleanly (status 302, loc /players/22?clip=1)
- PASS: coach-added clip appears on player page (new clip title present)
- PASS: invalid YouTube URL rejected with error (status 200)
- PASS: rejected clip was not saved (109 -> 109)
- PASS: page 1 of many shows 6 video players only (6 embeds)
- PASS: page 1 reports correct page count (Page 1 of 18)
- PASS: page 2 loads and reports Page 2 of 18 (status 200)
- PASS: tag filter narrows the list (filtered page count differs)
- PASS: game filter narrows the list (game filter applied)
- PASS: player sees own development plan (status 200)
- PASS: plan page shows who last updated it and when (meta line present)
- PASS: player plan page offers no edit link (no edit link present)
- PASS: other player plan denied (403) (status 403)
- PASS: denied plan page leaks no other-player plan text (no Fortier identity in body)
- PASS: player own plan edit form denied (403) (status 403)
- PASS: player own plan edit POST refused (403) (status 403)
- PASS: refused own-plan edit changed nothing (Riopel identity intact)
- PASS: coach can open Riopel plan edit form (status 200)
- PASS: coach Riopel plan edit posts cleanly (status 302, loc /players/22/plan?saved=1)
- PASS: coach Riopel plan edit saved and shows (edited identity present)
- PASS: coach Riopel plan page names Jason as last updater (updater is Jason)
- PASS: coach Riopel plan edit recorded in activity log (1 rows)
- PASS: other player plan edit form denied (403) (status 403)
- PASS: other player plan edit POST refused (403) (status 403)
- PASS: refused plan edit changed nothing (Fortier identity intact)
- PASS: coach can open any plan edit form (status 200)
- PASS: coach plan edit posts cleanly (status 302, loc /players/15/plan?saved=1)
- PASS: coach plan edit saved and shows (edited identity present)
- PASS: coach plan page names Jason as last updater (updater is Jason)
- PASS: coach plan edit recorded in activity log (1 rows)
- PASS: dashboard shows Recent activity feed (feed heading present)
- PASS: feed shows the plan updates (plan entries present)
- PASS: feed shows the coach-added clip (clip entry present)
- PASS: activity log has the plan and clip entries (3 rows)
- PASS: coach email seeded for Jason (jason.lesage1@gmail.com)
- PASS: coach set player email posts cleanly (status 302, loc /dashboard?email=1)
- PASS: player email stored (riopel-test@example.com)
- PASS: no-SMTP email send skipped silently (logged, no crash) (skip logged)
- PASS: coach can fetch a player plan PDF (200, application/pdf) (status 200, type application/pdf)
- PASS: player can fetch their own plan PDF (200) (status 200)
- PASS: other player plan PDF denied (403) (status 403)
- PASS: denied plan PDF leaks no PDF bytes (no %PDF marker in body)
- PASS: missing plan PDF returns 404 (status 404)
- PASS: missing plan PDF returns no PDF bytes (no %PDF marker in body)
- PASS: plan page offers View plan PDF (link present)
- PASS: clips page offers View plan PDF (link present)
- PASS: coach add file clip posts cleanly (status 302, loc /players/22?clip=1)
- PASS: file clip stores file name, empty youtube_id (file=test-sample.mp4, yt=)
- PASS: file clip renders a video player (video tag present)
- PASS: file clip omits the scout copy link (5 copy buttons)
- PASS: coach can stream a player video clip (200, video/mp4) (status 200, type video/mp4)
- PASS: video stream supports range requests (206) (status 206, range bytes 0-99/2296)
- PASS: player can stream their own clip (200) (status 200)
- PASS: coach add second file clip posts cleanly (status 302)
- PASS: other player clip video denied (403) (status 403)
- PASS: denied clip video leaks no video bytes (no ftyp marker in body)
- PASS: missing clip file returns 404 (status 404)
- PASS: missing clip file returns no video bytes (no ftyp marker in body)
- PASS: YouTube clip video route returns 404 (status 404)
- PASS: path-traversal file name rejected, nothing saved (status 200)
- PASS: file not in clips folder rejected (status 200)
- PASS: after logout, player page redirects to /login (status 302)

**Result: 78/78 checks passed.**

## Sizing check (grounds the DEPLOY.md numbers)

- Test database with 111 clips: 217,088 bytes on disk.
- That is the whole database file (users, clips, indexes). 2,500 clips is
  a few megabytes at most, which is why the free tiers in DEPLOY.md have
  so much headroom.

## Example clips verified

- k9sNeli1Bzc "Best NHL Goals of Week 6" (NHL) - oEmbed 200.
- 9lx7LW1gUeE "Wristshot Training: Wrist Snaps - Complete Shot 1" (Coach Jeremy) - oEmbed 200.
- JWnEmDeKqSg "5 Steps - How To Take a Slapshot" (Coach Jeremy) - oEmbed 200, used as the example coach video.
- CFXUjNLUujI "Top 10 Goals from Week 25 (2023-24 NHL Season)" (NHL) - oEmbed 200.
