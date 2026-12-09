# Portal local test results

Run: 2026-12-09T16:58:09.795Z (America/Toronto, Dec 7, 2026).
Server started locally on port 3101 against a scratch database seeded
from the same seed script, plus 105 extra test clips on Riopel to prove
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
- PASS: coach dashboard lists all 25 players (25/25 present)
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
- PASS: after logout, player page redirects to /login (status 302)

**Result: 26/26 checks passed.**

## Sizing check (grounds the DEPLOY.md numbers)

- Test database with 109 clips: 36,864 bytes on disk.
- That is the whole database file (users, clips, indexes). 2,500 clips is
  a few megabytes at most, which is why the free tiers in DEPLOY.md have
  so much headroom.

## Example clips verified

- k9sNeli1Bzc "Best NHL Goals of Week 6" (NHL) - oEmbed 200.
- 9lx7LW1gUeE "Wristshot Training: Wrist Snaps - Complete Shot 1" (Coach Jeremy) - oEmbed 200.
- JWnEmDeKqSg "5 Steps - How To Take a Slapshot" (Coach Jeremy) - oEmbed 200, used as the example coach video.
- CFXUjNLUujI "Top 10 Goals from Week 25 (2023-24 NHL Season)" (NHL) - oEmbed 200.
