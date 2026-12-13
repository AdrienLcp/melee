# Personal data

Every piece of data about a person Melee holds, where, why, on what legal
basis, for how long, and what removes it. `/legal` says the same to players;
`.claude/rules/privacy.md` is the rule that keeps both true. A new field kept
about a person is a new row here, with its retention and its purge, in the
same commit as the `/legal` sentence.

There are no accounts, so no row is keyed to a person: a table code, a time or
a browser is the only way back to one (`docs/observability.md`, _Erasing a
report_).

Legal bases: **(b)** what the person asked for, the table they join or open
and the choices their own browser remembers (GDPR art. 6(1)(b)); **(f)**
the publisher's legitimate interest in a site that works and is not flooded
(art. 6(1)(f)), which a person may object to.

## In the browser

Kept by the person's own browser, for this site only; clearing the site's
data erases every row. Each key is listed on `/legal` by its constant
(`LOCAL_KEYS`, `SESSION_KEYS` in `apps/game/src/features/legal/legal-page.tsx`).

| Data                                                                               | Key                                                              | Purpose                                             | Basis | Ends                                                                                                              |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------- |
| Nickname                                                                           | `melee:nickname` (`preferences-storage.ts`)                      | the next table fills it in                          | (b)   | when the person clears it                                                                                         |
| Seat: session id, nickname, table code                                             | `melee:seats` (`SEATS_KEY`, `session-storage.ts`)                | a reload or a locked phone gets its seat back       | (b)   | a day after it was written, dropped on every read (`stillRemembered`, `packages/core/src/room/session-memory.ts`) |
| Host token, table code                                                             | `melee:host-tokens` (`HOST_TOKENS_KEY`)                          | take a table back from another screen               | (b)   | a day, as above                                                                                                   |
| Wall key, table code                                                               | `melee:wall-keys` (`WALL_KEYS_KEY`, `wall-key-storage.ts`)       | a paired big screen gets back in                    | (b)   | a day                                                                                                             |
| The console id a host's device draws (`melee:console-id`, `console-id-storage.ts`) | device storage, sent with each table it opens                    | group one device's tables into sessions on `/admin` | (f)   | drawn again after 13 months; never drawn or sent once audience measurement is refused                             |
| Lines a host wrote, saved line-ups (may name family members)                       | `melee:*-lines` (`own-lines-storage.ts`), `melee:saved-evenings` | run them again                                      | (b)   | when the person clears them                                                                                       |
| Preferences (theme, locale, pawn, volume, layout, setup)                           | the other `melee:*` keys                                         | open the next visit the same way                    | (b)   | when the person clears them                                                                                       |

These three identifiers — seat, host token, wall key — are not the
"non-identifying preferences" rule #113 asks for. They are what brings a
locked phone back to its seat, so the deviation is deliberate, and each ends
after a day.

## On the server

| Data                                                                                                                                                                                                                                                                                                          | Where                                                                                | Purpose                          | Basis | Ends, and what removes it                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nicknames, answers, scores, decks, own lines; session ids, host token and wall keys as SHA-256 digests                                                                                                                                                                                                        | the table's Durable Object, `eu` jurisdiction (`room-object.ts`, `durable-ports.ts`) | run the table                    | (b)   | the host closes it, `ABANDONED_ROOM_GRACE_MS` (1 h) after the last screen leaves, or `IDLE_ROOM_CEILING_MS` (24 h) after anyone last acted (`room-deadlines.ts`); `ctx.storage.deleteAll()` in `room-object.ts` |
| Pairing code and the digest of its secret                                                                                                                                                                                                                                                                     | the pairing's Durable Object, `eu` (`wall-pairing-object.ts`)                        | pair a big screen                | (b)   | its alarm, ten minutes                                                                                                                                                                                          |
| A sent report: note, raw user agent, the sender's view with its nicknames, two minutes of events                                                                                                                                                                                                              | D1 `reports`, `kind = 'bug-report'`, `eu` (`storedClientReport`, `report-store.ts`)  | fix what the sender saw          | (f)   | `REPORT_RETENTION_MS` (30 days), the daily cron's `DELETE FROM reports` (`d1-report-store.ts`); on request, `pnpm reports delete <id>`                                                                          |
| A sent report's mail: note, role, game, phase, browser, room code, id — no nickname, no view                                                                                                                                                                                                                  | the owner's Gmail inbox (Google), sent by Email Routing (`bug-report-mail.ts`)       | know a report came in            | (f)   | deleted from the inbox by the owner within 30 days, as `legal.storage.bugReports` promises                                                                                                                      |
| An error report: browser name and version, error text and stack, table code                                                                                                                                                                                                                                   | D1 `reports`, `eu`                                                                   | fix faults                       | (f)   | 30 days, the same purge                                                                                                                                                                                         |
| Per round and per table: counts, ids, timings, flags, a table's settings and its ready-made line-up's as loaded (every typed word written `…`, `ledger-settings.ts`), the opening device's console id, browser and system unless it refused audience measurement — no nickname, answer, typed text or session | D1 `rounds` and `tables`, `eu`, linked by a random table id (`ledger-rows.ts`)       | fix questions, balance games     | (f)   | `LEDGER_RETENTION_MS` (13 months), the daily cron's purge (`d1-report-store.ts`)                                                                                                                                |
| IP address                                                                                                                                                                                                                                                                                                    | rate-limiter key only, never written (`rate-limit.ts`)                               | keep the site from being flooded | (f)   | the limiter's one-minute window                                                                                                                                                                                 |
| IP address, user agent, whole URL, rough place                                                                                                                                                                                                                                                                | Cloudflare's request log (`observability` in `wrangler.jsonc`)                       | find what broke                  | (f)   | seven days, Cloudflare's own purge (`docs/operations/hosting.md`)                                                                                                                                               |
| Country from the IP, path, referrer host, locale, theme, device class, engagement                                                                                                                                                                                                                             | the analytics service's database (`C:/git/analytics`, `page-view-store.ts`)          | audience measurement             | (f)   | 25 months (`RETENTION_MONTHS` there); refused by `analytics:ignore` or Global Privacy Control                                                                                                                   |

Recipients: **Cloudflare** hosts every server row above as processor, under
its DPA (EU–US Data Privacy Framework and standard contractual clauses); the
**analytics service** is the publisher's own; **Deezer** receives the
speaker's IP and browser name with each clip, and the host's search words from
the Worker (`docs/deezer-terms.md`). Nobody else receives any of it.

After a purge, Cloudflare's recovery history still holds a deleted table up
to 30 days and a deleted report up to 7; nothing is ever restored from it
(`docs/operations/hosting.md`, _Retention on Cloudflare's side_).
