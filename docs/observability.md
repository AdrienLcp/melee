# Observability

What the deployed game tells us about itself, and where to read it.

| Source            | Holds                                                                                                      | Kept    | Read with                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------- | ------- | --------------------------------------------- |
| Workers Logs      | every request, and every `logger` line                                                                     | 7 days  | Cloudflare dashboard → Workers → melee → Logs |
| `reports` (D1)    | each screen's errors, the server's own, reported clips, reports sent from the menu                         | 30 days | `pnpm reports` (below)                        |
| `rooms_live` (D1) | one row per open room somebody sat in: game, phase, seats, walls, the opening device                       | 1 day   | written by every room as it changes           |
| `rounds` (D1)     | one row per round revealed or dropped: game, rubric, level, tallies, flags                                 | 13 mo.  | `pnpm stats`, `/admin`                        |
| `tables` (D1)     | one row per closed table: length, peak seats, wall, games, ending, door, markers, and its city for 30 days | 13 mo.  | the same                                      |

Workers Logs answers the Cloudflare API as well as the dashboard:
`POST /accounts/{account_id}/workers/observability/telemetry/query`, with
`view: 'events'`, a `timeframe` in epoch milliseconds and `parameters.filters`.
One room's whole evening is the filter `$workers.durableObjectId` — read the
id off any line carrying the room's `code` (a `needle`) — and it holds what no
`logger` line does: each socket's close with its code, every alarm, and the
arrival time of every frame (never its payload). That is production alone:
staging sets `invocationLogs: false` and keeps only its `logger` lines.

The Free plan takes in 0.5 GB of logs a day for the whole account, reset at
00:00 UTC, and past it Cloudflare drops new lines until the reset; the game is
not affected. On 23 December 2026 the account reached 75 % of it, on some
72 000 Worker requests that were nearly all test browsers opening staging: a
fresh browser then asked the Worker for every file of `/assets/*`. Those files
have since gone out without it, free and uncounted (`cloudflare.config.ts`,
`assets`), and only a lost one still reaches it. The same day used
75 % of the 100 000 Worker requests a day, and that ceiling is the one that
stops the game (`pnpm usage` shows it). Production was 3 881 of those
requests, one of them a report: what a report carries is not what costs.

## Alerts

Everything above is read on demand. What reaches a person on its own is a
mail for each report sent from the menu (below), and GitHub's mail on a red
run, to the owner:

| Run                           | Turns red when                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| `probe.yaml`, every half hour | production's `/api/health`, `/fr`, one of its scripts or a room lookup fails, or a cache header is wrong |
| `ci.yaml`, `deploy-staging`   | staging fails the same probe right after its deploy, or does not serve the commit it was just given      |
| `deploy-production.yaml`      | the same, on the environment it just deployed                                                            |
| `audit.yaml`, every Monday    | a critical advisory on a production dependency ([vulnerabilities](operations/vulnerabilities.md))        |

**A Cloudflare ceiling nearing** mails the owner by itself, at 50 % then 80 %
of the day's (`usage-alert.ts`, production's hourly Cron Trigger), and so does
that check when it keeps failing ([hosting](operations/hosting.md)).

**A report sent from the menu** mails the owner once it is kept
(`bug-report-mail.ts`, through the `BUG_REPORT_MAIL` `sendEmail` binding of
`apps/server/cloudflare.config.ts`, both environments). Email Routing is on for
`adrienlcp.com` — its MX, SPF and DKIM records were added by Cloudflare, and
the domain had no mail before — and the binding sends from
`melee@adrienlcp.com` to the account's verified address alone. The mail
holds the report's id and a link that opens it on `/admin`
(`/admin?report=<id>`, on staging's own site from staging, by the Worker's
`DEPLOYMENT` var), and nothing of the report: the inbox is Google's. It is sent after the answer, through
`waitUntil`, and a refused send is a `Could not mail a bug report` log line:
the report stands either way. Error reports send none.

The probe is `scripts/operations/probe.ts`: run it from a terminal against
either host to read the same thing, `node scripts/operations/probe.ts
https://melee.adrienlcp.com`. GitHub starts a scheduled run late, sometimes
by many minutes, and stops scheduling it after sixty days without a commit:
a tripwire, not an SLA.

Two alerts are accepted gaps, each needing something outside this
repository:

- **The Worker's error rate and a failed daily purge.** The purge throws so
  Cloudflare lists the run as failed, and nobody is told. Closing it:
  Cloudflare dashboard → _Notifications_ → _Add_, and pick the Workers alert
  the account's plan offers, to the owner's address; then throw on purpose
  on staging once and check the mail arrives.
- **A day with server errors.** Each one is a `server-error` row in
  `reports`, read when somebody looks. Closing it: a second `sendEmail` binding beside `BUG_REPORT_MAIL` (Email Routing is already on), and the
  daily purge (`purgeObservability` in
  `apps/server/src/worker.ts`) counting the last day's `server-error` rows
  and sending one mail when there are any.

## A report is a fault waiting for its fix

The `reports` table, `/admin` and `pnpm reports` are a queue, not an archive:
a row stands for something still broken. The session that fixes one deletes
it once the fix is on `main`, in the same step as the push —
`pnpm reports delete <id>`, with `--env staging` when it came from there —
and every other row of the same cause with it, found by its message or by
`pnpm reports room <code>`. A report of the same cause that comes back later,
from a build carrying the fix (`client_build`, `server_build`), says the fix
was not the whole answer. Before a handled report is deleted, its lesson is
written in the global `field-lessons` skill, or the reply says why the fault is
specific to this app. A report the code cannot act on — a browser
extension, a network that dropped — is deleted too, with a line in the
commit or the reply saying why. What nobody reads goes on its own at
`REPORT_RETENTION_MS`.

## Error reports

A screen sends one with `navigator.sendBeacon` to `POST /api/reports`
(`fetch` with `keepalive` where the beacon is refused) from
`apps/game/src/infrastructure/diagnostics.ts`, the only module that builds
one. What triggers it, as `kind`:

| `kind`                | Sent when                                                                                                                           | `code`                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `uncaught`            | React's `onUncaughtError`, or a `window` `error` no handler caught                                                                  | —                                   |
| `caught-by-boundary`  | React's `onCaughtError`, and the root error screen                                                                                  | —                                   |
| `unhandled-rejection` | a `window` `unhandledrejection`                                                                                                     | —                                   |
| `refused-frame`       | the server answered `invalid_message` to a frame this app built, save a hello past its deadline (`HELLO_DEADLINE_REFUSAL`)          | the refusal's code                  |
| `socket-fatal`        | a fatal refusal other than an exit somebody chose (`room_closed`, a console taken over, …)                                          | the refusal's code                  |
| `clip-fault`          | the speaker reports its clip silent (`speaker.reportClip`)                                                                          | `blocked`, `unreachable`, `stalled` |
| `server-error`        | written by the server: an unhandled error in a route (`answerUnexpected`), its code the `errorId` the 500's body and log line carry | —                                   |
| `clip-reported`       | written by the server: the `speaker.reportClip` it received                                                                         | the fault                           |

`source` is `client` or `server`; a silent clip makes one row of each, the
client's carrying the browser and audio state, the server's proving the frame
arrived.

The context — `errorReportSchema` in `packages/protocol/src/http.ts` is the
whole list — is the error's name, message and stack (truncated), the entry
chunk's hashed name (`client_build`) and the server's commit (`server_build`),
the route, the role, whether the screen is the speaker, the browser's family,
major.minor version and system read off the user agent, the viewport and
pixel ratio, the room's code, game, phase and round, the cue context's state,
this device's stored volume (`null` is the 80% default), the last
`MediaError.code`, what the last press arming the clip met short of playing
(`armingRefusal`: the rejection's name, `unsettled` for a play that never
answered — a television sounds one element at a time and cuts the other
off), and the types of the last 20 frames either way, the clock's
ping and pong left out.

**Never** a nickname, an answer, typed text, a session id, a host token, a
frame's payload, the raw user agent or an IP address. The schema is closed —
`strictObject` all the way down, enums and patterns for everything but the
error's own text — so none has a field to travel in, and `http.test.ts` fails
if one is accepted. `/legal` says this in both dictionaries
(`legal.storage.errorReports`).

A `window` `error` or unhandled rejection that is a browser's notice rather than a fault — the
`ResizeObserver` loop notice, a bare message with no `Error` behind it, and a
view transition the browser skipped, its own `InvalidStateError` — goes into
the trail as an event and is never sent as a report
(`helpers/browser-notice.ts`). The loop itself is still a fault to fix where
it starts: the menu's leaflet sized to its content raised it on every
disclosure opened inside, until it took a width. The skipped transition
reaches `window` because React swallows it by its exact wording and
Chromium 157 added a sentence to it, so React hands it to `reportError`.

What was thrown is read by its fields, not by `instanceof Error`
(`helpers/fault-shape.ts`): an `Error` from another realm — Chrome on iOS
rejects one into the page from a script it injects — kept its stack that
way, where it once arrived as `NonError` _Error: Na_ with nothing to trace.

A `room_not_found` is reported only from a screen that was in that room. A
QR code scanned or a console reopened after the table broke up never held
one: twelve of the first fourteen were that, and said nothing. A screen that
slept through its host closing the table hears `room_closed` instead, which is
never reported: the room's object keeps when its host closed it
(`CLOSED_BY_HOST_KEY`, a day or until the code's next room), after the three
reports of 4–5 December turned out to be phones locked through a close.
A screen that saw no snapshot for `ABANDONED_SEAT_MS` is not reported either:
its seat was gone, and the table may have emptied and closed behind it — the
phone that woke on W7GE at 17:57 on 19 December, forty minutes after the room
was abandoned.

Limits: identical faults are sent once and ten at most per page load
(`helpers/report-gate.ts`); the body is refused past 16 KiB before parsing; the
`REPORT_LIMITER` binding keeps 20 a minute per room, or per address for a
screen in no room — the address is the limiter's key and is never written.
Reports are operational, not audience: the analytics opt-out does not stop
them.

## Reports somebody sends

The menu's _Report a problem_ (`presentation/components/report-problem.tsx`),
on every screen at every phase, sends one to `POST /api/bug-reports` when its
_Send_ is pressed, and never otherwise. `reportProblem` in `bug-report.ts`
builds it from what `diagnostics.ts` kept (`reportTrailAt`) and what
`browser-device.ts` reads at the press — both in the menu's chunk, so only the
ring that records the screen runs from the entry — `bugReportSchema` in `packages/protocol/src/http.ts` is the whole
list, and it is kept in the same `reports` table with `kind = 'bug-report'`,
`source = 'client'`, the person's note in `error_message` (500 characters; the
whole note is in `context`) and everything else in `context`:

- **the note** (`note`, up to 2000 characters, often empty);
- **the device**: the raw `userAgent`, `userAgentData` (client hints, Chromium
  only), `inAppBrowser` (Instagram, Messenger, WhatsApp, Facebook, TikTok,
  Snapchat, read off the user agent), `screen` with `devicePixelRatio` and
  orientation, `viewport`, `visualViewport` (height, width, offsets, scale),
  `safeArea` (the resolved `env(safe-area-inset-*)`), `preferences` (colour
  scheme, reduced motion, theme, locale), `build`;
- **the room**: `role` (`host`, `seated-host`, `player`, `wall`,
  `front-door`), `roomCode`, `game`, `phase`, `roundIndex`,
  `roundContentKind`, `settings`, and `view` — this screen's own room view,
  nicknames included, never another role's; dropped first when the body
  would pass 64 KiB;
- **the wire**: `connection` (socket status, clock offset and round trip)
  and the types of the last 20 `frames`;
- **the trail**: `events`, what the screen went through in the two minutes
  before `sentAt` — `viewport-resize` and `viewport-scroll` (the visual
  viewport's values and `innerHeight`), `window-resize`, `orientation`,
  `focus-in` / `focus-out` (the element's tag, role, type, name, class and
  `data-*`, never its value), `visibility`, `route`, `socket-open` /
  `socket-close` (code, reason, clean) / `socket-error`, `uncaught`,
  `unhandled-rejection` and `console-error` (message and stack, 2000
  characters). Each carries `ago`, milliseconds before `sentAt`, and `count`:
  a run of one type less than 120ms apart is one entry holding the last
  values (`helpers/event-ring.ts`). The ring is filled from the first script
  on (`watchScreenForReports`, `main.tsx`) and holds 200; the oldest go first
  when the body would pass 64 KiB (`helpers/fitted-bug-report.ts`).

Never a session id, a host token or an address. Limits: the menu offers no
second send for 30 seconds on one page (`BUG_REPORT_COOLDOWN_MS`), and
`BUG_REPORT_LIMITER` keeps two a minute per address within a room — the
address is the limiter's key and is never written. The Worker also writes one
`A screen sent a bug report` line to Workers Logs, holding the room code,
game, phase, role, route, browser, in-app browser, whether there is a note
and how many events, with the report's `receivedAt` and `id` to find its
row — never the note or the view — and mails the owner (_Alerts_).

### Reading them

On `/admin`, _Reports_ filtered by the kind `bug-report`. From the
repository root:

```sh
pnpm reports bugs        # the last twenty sent, newest first, with their notes
pnpm reports show 42     # one report whole: device, room, view and the event trail
pnpm reports trail       # the trail alone, oldest first, of the last report from an in-app browser
pnpm reports trail 42    # the trail of that report
```

Add `--env staging` for staging, and `--local` for the copy `pnpm dev`
writes. The same rows answer the admin API, for a session holding the
admin key: `GET /api/admin/reports?kind=bug-report` lists them and
`GET /api/admin/reports/:id` returns one with its whole `context`, both with
`Authorization: Bearer <ADMIN_TOKEN>`.

## The back office: `/admin`

`/admin` on any environment (`https://staging.melee.adrienlcp.com/admin`,
the production host likewise) asks for the admin key and keeps it on the
device (`melee:admin-key`) until the server refuses it. The key is the Worker secret `ADMIN_TOKEN`, one
value per environment, each an item of the owner's personal Bitwarden: which
item, and how it reaches each Worker and `pnpm dev`, is
[`operations/secrets.md`](operations/secrets.md).
The page calls
`GET /api/admin/rooms`, `/api/admin/rounds`, `/api/admin/tables`,
`/api/admin/tables/:id`, `/api/admin/reports` and `/api/admin/reports/:id`,
`DELETE /api/admin/reports/:id` and `DELETE /api/admin/flags`, with `Authorization: Bearer <key>`; anything else — no key, a wrong one, a
Worker with no secret — answers 404, so the routes cannot be told from absent
ones. Cloudflare Access would have put an email login in front instead, but it
is not enabled on the account, so the bearer key stands in.

Every place in it has its address, which a reload keeps and the browser's back
returns to: `/admin/sessions/<table>/<round>`, `/admin/activity`,
`/admin/contents` and `/admin/reports/<id>`. The period and the filters ride
after the `?` and replace the entry they are set on, so back never undoes them
one by one.

- **Live tables** lists each `rooms_live` row that still holds a seat,
  refreshed every ten seconds — a room nobody ever sat in writes none, and one
  everybody left drops off as its last seat is freed, `ABANDONED_SEAT_MS` later:
  code, the device that opened it (numbered as in the sessions once it has
  played a table of the period), game, phase, round, seats, walls, when it
  opened and when it was last active. A closed one stays a quarter of an hour
  (`CLOSED_ROOM_SHOWN_MS`), a finished one half an hour
  from its final board (`FINISHED_ROOM_SHOWN_MS`), whatever reconnects to it, though a tab left open keeps the room itself. A room writes its row on every
  change of game, phase, round, seats or walls, and at least every five
  minutes (`LIVE_ROOM_TOUCH_MS`), through `waitUntil` so no frame waits on it.
- **Reports** lists the reports kept, gathered by fault, filtered by kind,
  browser, game, build, table code and window. A table's silent clips are one
  fault, the screen's rows and the server's together; an error is one by its
  message, whatever the table; what a person wrote is never gathered
  (`report-faults.ts`). A fault unfolds on its reports and on a press that
  erases them together (`DELETE /api/admin/reports`, their ids in the body);
  it counts the pages loaded, not the whole table. A report opens beside the list on
  a wide screen — two panes the screen's height, each scrolling on its own —
  and in its place on a narrow one, with the error or note first, every
  context field by group, the frame trail and the stack. J and K step through
  the list, Escape closes the report, and a _Delete_ press (or the key) erases
  it and opens the next
  (`DELETE /api/admin/reports/:id`, the same key) — the way a fixed report
  leaves the queue without `pnpm reports delete`.

## Reading them in SQL

The databases are `melee-observability-eu` (production) and
`melee-staging-observability-eu` (staging), bound as `OBSERVABILITY`.
`pnpm reports` (`scripts/operations/reports.ts`) runs the usual SELECTs
through `cf d1 raw`, with the cf login on the machine:

```sh
pnpm reports             # the last twenty, newest first
pnpm reports show 42     # one report's whole context
pnpm reports top         # what broke most this week, by browser
pnpm reports room K7PX   # every report one table sent, oldest first
pnpm reports delete 42   # erase one report (below)
```

`--env staging` reads staging, `--local` the copy `pnpm dev` writes to
(`apps/server/.cloudflare/state`), `--limit` changes the row count and
`--dry-run` prints the cf command — the starting point for a query of
your own, run from `apps/server`.

## Erasing a report

`/legal` promises an answer within a month to anyone asking what is kept about
them, or for it to be erased. No account and no person key exist, so the
answer depends on where the person's data could be:

- **A report** is the only server-side row that can concern a person: a
  `bug-report` holds the note somebody typed, the raw user agent and the
  nicknames of the sender's `view`; an error report holds a browser and a
  table code, nothing about a person. Ask for the **table code** (the four
  characters the console and the wall showed) and roughly **when**:
  `pnpm reports room K7PX` lists that table's reports, `pnpm reports show 42`
  opens one to confirm it is theirs, and `pnpm reports delete 42` erases it —
  it prints the id when a row was there, nothing when it was not. Then
  `pnpm reports show 42` finds nothing. Without a code, `pnpm reports bugs`
  and the note's wording are the way in. Erase on both environments
  (`--env staging`) if the person played there.
- **A table** (nicknames, answers, scores) lives in its room's Durable Object
  and goes whole when the table closes, or an hour after its last screen
  left: there is nothing to erase by hand, only to say so.
- **The browser's own storage** is the person's: _clear this site's data_ in
  the browser removes every `melee:*` key `/legal` lists.
- **Workers Logs** keep request lines (address, user agent, URL) for seven
  days and cannot be searched by person: they are gone before an answer is
  owed.
- **Audience measurement** ties no row to a person, so there is nothing to
  find; the switch on `/legal` stops it on that browser.

Answer through the same channel the request came by, saying what was found
and erased, and nothing about anybody else's rows.

## Schema and retention

Migrations live in `apps/server/migrations/`. `pnpm dev` applies them to the
local copy, the e2e server to its own state directory, and each deploy job
(`ci.yaml` for staging, `deploy-production.yaml`) to its environment before the
Worker ships — so a migration stays additive: the Worker it lands under is
still the previous one. The daily Cron Trigger (`23 3 * * *`, `worker.ts`)
deletes reports older than `REPORT_RETENTION_MS` and `rooms_live` rows untouched
for `LIVE_ROOM_STALE_MS`, and empties the city of tables closed longer ago than
`CITY_RETENTION_MS`.

A migration is `NNNN_snake_case.sql`, numbered from `0001` with no gap and no
number twice: two branches each adding `0002_*.sql` would both land, applied
in file-name order, so `[migrations]` in
`apps/server/src/infrastructure/worker/migration-files.test.ts` refuses a
repeated or skipped number. Rebasing onto a `main` that took the number
renames the branch's file to the next one.

**The way back.** Each migration opens on a `-- Way back:` comment holding the
statements that undo it (the same test refuses one without it). D1 records an
applied migration by name and has no `down`, so undoing one is two steps, on
the environment concerned: run the statements of its comment with
`pnpm exec cf d1 raw <database id> --sql "…"` (the ids are in
`scripts/operations/hosting.ts`) from `apps/server`, then forget the name with
`DELETE FROM d1_migrations WHERE name = '0002_…sql'`, and delete or fix the
file before the next deploy applies it again. Because a migration is additive,
the Worker already running never needed what it added, so the way back is
safe while it serves. The day a migration drops or rewrites data, its way back
is a restore — D1's Time Travel (`cf d1 time-travel restore`) to a
moment before it ran — and that is written in its comment instead.

## Log lines

`logger` lines about a room carry `code`, `game` and `phase`
(`roomLogFields`), `roundId` and `roundIndex` while the room holds a round —
from its countdown to the end of its reveal, never in the lobby or on the
final board — and `role` where a socket is known. One evening reads as one thread: filter on `code`, then on `roundId`.
They are searchable in Workers Logs for seven days; never put a nickname, an
answer, typed text or a raw frame in one (`logger.ts`).

What a round and a hold write, each an `info` line beside the fields above:

| Message                  | Written when                                                                      | Fields of its own                      |
| ------------------------ | --------------------------------------------------------------------------------- | -------------------------------------- |
| `Round opened`           | a round opens, whichever path opened it (`beginRound`); `phase` is `countdown`    | `startsAt`, and what was dealt (below) |
| `Round revealed`         | the round's reveal is first published (`publishRoom`), once a round               | `ranMs`, `refusals`                    |
| `Round dropped`          | a round left before its reveal — a game changed or ended under it (`publishRoom`) | `ranMs`, `refusals`                    |
| `Host paused the round`  | `host.pause` takes hold; a second press of the same switch writes nothing         | —                                      |
| `Host resumed the round` | `host.pause` lets go                                                              | `heldMs`                               |
| `Host left the room`     | the last console's socket closes, a round on screen or not                        | —                                      |
| `Host came back`         | a console joins a room that had lost its last one; never for the first to arrive  | `awayMs`                               |

- **What was dealt** (`dealtLogFields`) is an id or a number, never an
  answer's words: `contentId` for a blind test (the track's id) and a quiz
  (the question's), `targetSeconds` for Inner clock, `flipDelayMs` for the
  reflex race, nothing for the other games. A blind test adds `poolSize`,
  the tracks left in the room's pool once this one is drawn. The lists that
  failed while the pool was refilled are on the line written just before,
  `Drew a track past failing catalogue paths`, which has no `roundId` yet.
- **`startsAt`** is the round's as it opened. A hold while the round plays
  moves the round's own on by the hold (`takeHoldOutOfRound`), so a count or
  a reaction read off a later view is measured from `startsAt` plus every
  `heldMs` and `awayMs` that followed.
- **`ranMs`** is the round's own clock at its reveal, holds left out.
- **`refusals`** counts the three refusals that change what a seat sees —
  `host_away`, `room_paused`, `joined_mid_round` — sent while the round
  played, `{ host_away: 0, joined_mid_round: 1, room_paused: 3 }`. They are
  counted on the round (`countRefusal`) and written once rather than a line
  a press; a refusal after the reveal is not counted, and a round dropped
  before its reveal (`host.changeGame`, a game ended mid-round) writes no
  line.
- **`heldMs`** runs from the first hold the round was under — a console that
  left a round already paused started none — and **`awayMs`** from the last
  console's socket closing. A console back in a round its host paused writes
  `Host came back` and the round stays held until `Host resumed the round`.

## The round ledger

Every round revealed — or dropped before its reveal, `is_dropped` — writes a
row in `rounds` where its `Round revealed` / `Round dropped` line goes
(`keepRoundLedger`, `room-engine.ts`), through `waitUntil`; a table writes
its row in `tables` as it closes (`closeRoomEngine`), saying whether its host
closed it, it emptied out (`abandoned`) or hit the idle ceiling with screens
still on (`idle`). Both carry a random `table_id`, never the code, and the
build. Nothing in either names a person: counts, ids, timings.

- **Correct** is a perfect award, **answers** a seat that answered, the
  **median** the round's own clock over its timed awards.
- **`choice_counts`** counts picks per candidate in the order the round
  showed them, with the right one's index; only in `choice` rooms.
- **`pay`** is how the round paid, written at the reveal so a score a player
  doubts can be checked afterwards (`roundPaySchema`): the board, catch-up,
  the clock and the round's length, then every seat the round opened on — told
  apart by its pawn's colour and head, never its name — with its stake, its
  awards as paid (verdict measures, points, the clock's share, the time it
  took, the top step) and its pawn's case before and how far it walked, and
  every team pawn's points and walk. It also names the proposals of a bank or
  catalogue round with how many took each (`proposals`), never who. `/admin`
  shows it on the round sheet, which a flagged question opens.
  A verdict holds measures and never a typed word, which is what lets it be
  kept whole. **A new game, mode or board rule ships with its pay readable
  here**: a round kept without it cannot be checked later.
- **Flags** are the screens that tapped _Question à revoir_ on the reveal of
  a game dealing from a bank (`hasAQuestionToReview`, `round.flag`): rewritten whole on the row
  with each tap, one per seat and one for the console. Once a flagged content
  is reviewed, repaired or kept, its flags go and its rounds stay, since the
  statistics read them: _Delete_ on `/admin`'s flagged list, one content or
  all of them (`DELETE /api/admin/flags`, each `game` and `contentId` in the
  body). One nobody reviewed keeps adding up.
- **Markers**: a table opened from a device marked on `/admin`
  (`melee:own-device`) is `is_own`, one opened by a driven browser
  (`navigator.webdriver`) `is_driven`. Kept and marked; every view leaves them
  out unless `withOwn=true` (`--with-own`).
- **Content ids and tiers** are filled for the blind test and the quiz alone;
  rubric for the quiz, five clues, puzzles, estimate and the blind test's
  source.

Read it with `pnpm stats` (`--days`, `--env staging`, `--local`, `--json`),
or on `/admin`. **The Worker computes none of it**: the Free plan gives a
request 10 ms of processor, and a week of rows took it 200 to 1500, so on
31 December Cloudflare cut the reads. SQLite writes a page of rows as one JSON
text (`GET /api/admin/rounds` and `/tables`, `LEDGER_PAGE_ROWS` a page) that
the Worker hands on unparsed, and the browser or the script counts them
(`packages/core/src/ledger/`). A table's settings and its rounds' pay weigh the
most and come as it is opened (`GET /api/admin/tables/:id`). The statistics read difficulty by rubric × tier; a question shows on its
own from `QUESTION_STATS_MIN_ROUNDS` (15) plays, or as soon as it is flagged.

`/admin` reads the period asked and the one of the same length before it, so
every figure carries its gap (`use-admin-ledger.ts`).
Its views and what feeds them:

- **Activity**: the statement line, rounds by day (twelve equal columns for a
  year), the games with tables, success, time and share dropped.
- **Content**: flagged questions, worded by the label their round kept; success by rubric × tier, hatched under
  `RUBRIC_CELL_MIN_ROUNDS` (5); picks with the right candidate apart from the
  decoys, summed by rank; each quiz rubric's size (`bank-sizes.ts`, written
  by the bank's own test) against what the window served.
- **A table counts once it played**: one round revealed (`hasPlayed`), from any
  device. Those opened and left are a figure of their own beside the count. Its
  length runs from its first round to its last results (`playedMinutesOf`),
  never to its closing, which an emptied table reaches an hour later.
- **City**: where Cloudflare places the device that opened the table
  (`request-city.ts`), on its session and its sheet; none from a device that
  refused audience measurement.
- **Tables**: the rooms open now, then the last `RECENT_TABLES_LISTED` (50)
  closed, by when and how — never by code.
- **Reports**: the reports view as it was, the rail counting the last day's.
