---
description: Privacy — no cookies, device storage for the user's own state, every key and third party on the /legal page, data about people that ends
paths:
  - "apps/game/src/features/legal/**"
  - "apps/game/src/infrastructure/storage/**"
  - "apps/game/src/infrastructure/browser.ts"
  - "apps/game/src/presentation/theme/theme-store.ts"
  - "apps/game/index.html"
  - "apps/server/src/infrastructure/logging/**"
  - "apps/server/src/infrastructure/music/**"
  - "apps/server/src/infrastructure/worker/**"
  - "apps/server/src/domain/room/room-deadlines.ts"
  - "apps/server/cloudflare.config.ts"
---

# Privacy

Melee is published from France by a private individual, so French law and
the GDPR apply. Everything below keeps it inside the consent exemptions, which
is why it has no cookie banner. `/:locale/legal` (`features/legal/`) is where
the site says all of it, and **the page is true only while the code agrees** —
a change to what is stored, kept or sent changes the page in the same commit.
Every field kept about a person, with its basis, retention and purge, is a row
of [`docs/personal-data.md`](../../docs/personal-data.md).

## Nothing is stored that the user did not ask for

- **No cookies**, first- or third-party.
- **Device storage holds the user's own preferences and state** — the theme,
  the locale, a nickname, a seat, a host token, a setup, a volume, a slate key.
  Each key is exported from its storage module and listed on the legal page by
  that constant, with what it remembers and, where it ends, when: a new key is
  a new row in `LOCAL_KEYS` or `SESSION_KEYS` and a sentence in all three
  dictionaries.
- **Audience is measured only by the cookieless tracker** `index.html` loads
  on the published origin and nowhere else, staging included
  (`analytics.adrienlcp.com`, source in `C:/git/analytics`). The
  legal page tells visitors, and its switch writes `analytics:ignore` =
  `'true'` to `localStorage` and removes it to resume
  (`infrastructure/storage/analytics-opt-out-storage.ts`). Global Privacy
  Control (`sendsGlobalPrivacyControl` in `infrastructure/browser.ts`) refuses
  it too. A page view records the path, the referrer's host and whether the
  visit came from elsewhere, locale, theme, device class, the country Cloudflare
  reads off the IP (never the IP), engagement, whether a program drove the
  browser, and web vitals; its key is drawn per page view and erased by the
  engagement beacon. Raw records are kept 25 months at most.

## Data about people has an end

A table's Durable Object holds nicknames, answers and scores, and it goes when
the host closes the table, `ABANDONED_ROOM_GRACE_MS` after the last screen
leaves, or `IDLE_ROOM_CEILING_MS` after anyone last acted in it, whatever is
still connected. Anything new kept server-side about a person states its retention on
the legal page and has a deletion path — "kept forever" is not a retention.
Lengthening the grace or the ceiling, or keeping a table past either, rewrites
`legal.storage.server` in all three dictionaries.

## What leaves is disclosed

Every request to a third party that carries user data or the visitor's IP is
on the legal page. Today that is **Cloudflare** (the host; nearly every limiter keys
on `CF-Connecting-IP`, and `legal.thirdParties.cloudflare` names the requests
it counts) and **Deezer**: the server sends it
the host's search or playlist, and only the **console** and the **wall** load
the 30-second clips straight from Deezer's CDN, so Deezer receives that
screen's IP. A player who turns the sound on gets the clip through
`GET /api/rooms/:code/clips/:clipId`, which the Worker streams, and so do the
console and the wall once Deezer's CDN would not answer them. Every
screen loads a cover through `GET /api/covers`, which the Worker fetches, so no
other address reaches Deezer — a new image or sound from Deezer goes the same
way, never straight to a player (`docs/deezer-terms.md`).
**Google** receives the mail each sent report makes, in the owner's Gmail:
its id and a link, nothing of the report (`legal.thirdParties.google`).
When the user types something that leaves the site, the field says where it
goes, naming the service — `blindtest.source.queryHint` under the search,
`playlistIdHint` under the playlist id.

## Error reports hold nothing about a person

A screen's error report (`docs/observability.md`) is kept 30 days in D1 and
purged by the daily cron. Its schema is closed — a field it does not name is
refused — and names no nickname, answer, typed text, session id, host token,
frame payload, raw user agent or IP. `REPORT_LIMITER` keys on
`CF-Connecting-IP` for a screen in no room and never stores it. A field added
to `errorReportSchema` rewrites `legal.storage.errorReports` in all three
dictionaries in the same commit; the analytics opt-out does not cover reports,
and the page says so.

## A report somebody sends says so first

The menu's _Report a problem_ sends `bugReportSchema` only on its _Send_:
the note typed, the raw user agent, the screen, the table and this screen's
own room view — nicknames included — and its last two minutes of viewport,
focus, socket and error events, never a typed value, a session id, a host
token or an IP. It shares the error reports' table, retention and purge. The
field says what goes with it (`menu.report.attached`), and a field added to
the schema rewrites `legal.storage.bugReports` in all three dictionaries in the
same commit. `BUG_REPORT_LIMITER` keys on `CF-Connecting-IP` within a room and
never stores it. Each one mails the owner's Gmail (`bug-report-mail.ts`): its
id and a link to `/admin`, nothing of the report — a field added to that mail
is said in `legal.storage.bugReports` first.

## Logs keep no more than the page claims

`observability` is on, so Cloudflare logs every request — its whole URL,
query string included, its IP, user agent and guessed place — kept seven days
(`docs/operations/hosting.md`, _Retention on Cloudflare's side_). A log line written here carries codes, counts, paths,
the ids the server minted and its own clock — a room code, a round's id, a
fault, a reason, a timestamp, a duration — and what a round dealt from a bank
or the music catalogue, in the bank's words (`dealtLabelOf`, also kept in the
ledger's `label`); never a nickname, a player's answer, a line the host wrote
or a search the user typed: a fault's path drops its query (`failed` in
`deezer-client.ts`). `legal.storage.logs` states this; a log that needs more
changes the page first.
