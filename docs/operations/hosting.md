# Hosting

One Worker per environment serves everything — the built app as static
assets, the API, the socket — so the QR code resolves on the origin the host
was served from. Every piece is declared in `apps/server/wrangler.jsonc`,
production at the top level and staging under `env.staging`.

| Piece                | Provider                                    | Production                                    | Staging                                        |
| -------------------- | ------------------------------------------- | --------------------------------------------- | ---------------------------------------------- |
| The Worker           | Cloudflare Workers, account `431a5290…`     | `melee`                                       | `melee-staging`                                |
| Its address          | Cloudflare DNS, zone `adrienlcp.com`        | custom domain `melee.adrienlcp.com`           | custom domain `staging.melee.adrienlcp.com`    |
| Rooms and wall pairs | Durable Objects (SQLite), jurisdiction `eu` | `RoomObject`, `WallPairingObject`             | their own copies                               |
| Reports, live rooms  | D1, jurisdiction `eu`                       | `melee-observability-eu` (`da219bda…`)        | `melee-staging-observability-eu` (`a40c59bb…`) |
| Rate limiters        | Workers rate limiting, in the Worker        | odd namespaces `1001`–`1031`, one per limiter | even namespaces `1002`–`1032`, one per limiter |
| Daily purge          | Cron trigger, in the Worker                 | `23 3 * * *`                                  | `23 3 * * *`                                   |

The `workers.dev` address is off: the game is only served at its own domain.
The identifiers the scripts read are in `scripts/operations/hosting.ts`. The
CI secrets that let GitHub deploy to Cloudflare are covered in
[secrets.md](secrets.md); what the D1 database holds, in
[`../observability.md`](../observability.md).

## How it is created

Almost nothing by hand: the CI's deploy step runs `wrangler deploy` (with
`--env staging` for staging), which creates the Worker on the first run,
uploads a new version on each run after, creates its Durable Object classes
from `migrations`, and attaches the custom domain in `routes`, with its DNS
record and certificate. A Worker deleted by mistake comes back with the next
deploy — `pnpm ship` for staging, `pnpm deploy:production` for
production — its rooms gone with it. The custom domain answers once its
certificate is issued, a few minutes later.

**The D1 database is the exception**: `wrangler.jsonc` names it by id, and a
deploy does not create one. Recreating it, in a terminal set up as in _Worker
secrets_, from `apps/server`:

```powershell
pnpm exec wrangler d1 create melee-observability-eu --jurisdiction eu
```

(`melee-staging-observability-eu` for staging). Never without
`--jurisdiction eu`: a jurisdiction is only set at creation, and
`--location weur` is a hint that keeps nothing in the Union. Expected: the
new `database_id`. Put it in `wrangler.jsonc` in place of the old one, commit and
deploy: the deploy job applies every migration to the empty database before
the Worker ships.

**The D1 database is disposable, so it has no backup.** It holds error
reports kept 30 days and one row per open room kept a day
([`../observability.md`](../observability.md)); the rooms themselves live in
their Durable Objects, and nothing about a person is kept. Losing it costs a
month of error reports, and the next room to change writes its row back.
Cloudflare keeps D1's history on its own — Time Travel, 7 days on the Workers
Free plan and 30 on Paid — which is the restore: in the terminal above, from `apps/server`,

```powershell
pnpm exec wrangler d1 time-travel info melee-observability
pnpm exec wrangler d1 time-travel restore melee-observability --timestamp 2026-12-02T22:46:03Z
```

with `melee-staging-observability` and `--env staging` for staging. `info`
prints the current bookmark; `restore` overwrites the database with its state
at that moment and prints the bookmark to restore to undo it. Tried on
staging on 2026-12-02: restored ten minutes back, row counts read before and
after with `wrangler d1 execute --remote`.

`ADMIN_TOKEN` is optional, so a recreated Worker deploys without it and keeps
`/admin` shut until it is set again (_Worker secrets_).

## Where the data is

Everything this repository stores sits in the European Union, by
jurisdiction rather than by hint. Read on 2026-12-03 with
`pnpm exec wrangler d1 info <name>` and the D1 API.

| Store                                     | Where                                                 | How it is held there                                                                       |
| ----------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| A room, a wall pairing                    | Durable Objects, jurisdiction `eu`                    | `durable-ports.ts` names every object through `.jurisdiction('eu')`, test `[jurisdiction]` |
| Reports, live rooms                       | D1, jurisdiction `eu` (created in `EEUR`)             | created with `--jurisdiction eu`, which cannot be changed afterwards                       |
| Request logs (Workers Logs)               | Cloudflare's core data centres, worldwide             | no Customer Metadata Boundary: an Enterprise feature this account does not have            |
| Audience measurement (`C:/git/analytics`) | D1 `analytics` (`b2670059…`), `WEUR`, no jurisdiction | a location hint only; that repository's to move                                            |

The local runtime (`wrangler dev`, the end-to-end journeys, the worker
suite) implements no jurisdiction and refuses one, so those runs pass
`DURABLE_OBJECT_JURISDICTION=none`; absent, the variable means `eu`, so a
deploy leaves the Union only by saying so.

The jurisdiction is its own id space: a room named `ABCD` in it is not the
`ABCD` outside it. The first deploy carrying it — staging on 2026-12-03,
production at its next deploy — leaves every room open at that moment
unreachable; those expire on their own an hour later.

The databases the move replaced are still on the account, untouched:
`melee-observability` (`67578d39-7e76-4ba7-92c3-52ee46de2a22`) and
`melee-staging-observability` (`f064adf3-8ebd-4d8c-9516-6812bb197208`), both
`WEUR` with no jurisdiction. Production writes to its old one until its next
deploy; after that, neither is bound and their reports are at most 30 days
old. Deleting them is Adrien's call, from the dashboard or
`pnpm exec wrangler d1 delete <name>`.

Cloudflare, Inc. is a US company: its Data Processing Addendum, part of the
self-serve terms, covers transfers out of the Union under the EU–US Data
Privacy Framework, with the Standard Contractual Clauses as the fallback.

## The Free plan's daily ceilings

The account is on the Workers Free plan, whose ceilings are per day, shared
by every project on the account, and reset at 00:00 UTC; past one, the
Durable Objects fail, so a table playing at the time stops. `pnpm usage`
prints each day against them. Measured over 2026-11-22 → 2026-12-21:

| Ceiling (per day)                    | Busiest day                   |
| ------------------------------------ | ----------------------------- |
| Durable Object duration, 13 000 GB-s | 257 GB-s, 2 %                 |
| Durable Object requests, 100 000     | 44 251 messages counted, 44 % |
| Worker requests, 100 000             | 9 600, 10 %                   |

Then 75 272 Worker requests on 2026-12-23, 75 %, nearly all of them test
browsers opening staging (`docs/observability.md`): a day of tests can near the
ceiling production shares.

Duration stays low because an object waiting on sockets it may sleep through is
not billed. Requests are the ceiling to watch: the analytics count every
WebSocket message, which Cloudflare bills at 1/20 of a request for an
incoming one, so the billed share is far below the 44 %. Most of them were
the screens' clock pings, every 5 s, until a screen pinged every 30 s outside
a timed phase (`QUIET_PING_INTERVAL_MS`). If a month comes near a ceiling,
Workers Paid ($5 a month) raises it to 1 million requests and 400 000 GB-s a
month included.

Rows count too, 5 million read and 100 000 written a day, once for the Durable
Objects and once for D1: 42 309 written by the objects on 2026-12-25, 42 %.

Production's Worker reads today's figures every hour, at minute 47
(`USAGE_CHECK_CRON`, `apps/server/src/infrastructure/usage/`), and mails the
owner from `melee@adrienlcp.com` when a ceiling passes 50 %, then 80 %: once
per ceiling, per share and per day, kept in `usage_alerts` (D1). A check that
fails twice in a day mails too, once: most often its token,
`CLOUDFLARE_ANALYTICS_TOKEN` ([secrets.md](secrets.md)), has expired. Staging
runs none, the account being the same. It ran on GitHub first, which drops most
planned runs: three in seventeen hours. That workflow, `usage.yaml`, stays until
production is deployed with the Worker's check, then goes. The volume of logs is not in it: past
its 0.5 GB the game plays on.

Each check writes a _Read the Cloudflare usage of the day_ line in Workers
Logs, with the busiest ceiling's share: that line is the proof it runs.

## Retention on Cloudflare's side

What the platform keeps beyond what this code deletes, read on 2026-12-03 on
Cloudflare's documentation. The account is on **Workers Free**; a plan change
rewrites this section and the `/legal` sentences that quote it.

| What                         | Window                      | Source                                                                                   |
| ---------------------------- | --------------------------- | ---------------------------------------------------------------------------------------- |
| Workers Logs                 | 7 days                      | Cloudflare Observability pricing, in force since 2026-12-01 (3 days on Free before that) |
| D1 Time Travel               | 7 days (30 on Workers Paid) | D1 docs, _Time Travel and backups_                                                       |
| Durable Object point-in-time | 30 days                     | Durable Objects docs, _SQLite-backed storage_, PITR API                                  |

**Workers Logs keep the whole request**, measured on a staging line: the URL
with its query string (`$workers.event.request.url`), the headers
(`cf-connecting-ip`, `user-agent`, `cf-ipcountry`) and Cloudflare's guess at
the place (`cf.city`, `cf.postalCode`, `cf.latitude`, `cf.longitude`,
`cf.asOrganization`). A plan change rewrites `legal.storage.logs`.

**Nothing here is ever restored.** Reports are disposable and a room dies
with its table, so no Time Travel or point-in-time restore is run, and none
may bring back a row past its retention. A purged report therefore stays
recoverable by Cloudflare's history for at most 7 more days, and a closed
room's storage for at most 30: the documentation does not say whether
`deleteAll()` also drops the object's history, so the 30 days are the
ceiling to state.

**The one-year retention of connection data does not apply.** French law
(LCEN art. 6, décret 2021-1362) asks a host to keep who posted content for a
year when that content is made available _to the public_. A table is
reachable only by the people holding its code, holds what they type for at
most an hour after its last screen leaves, and publishes nothing: it is a
private exchange, not a publication. So Melee keeps no connection data of its
own, and the 7 days of request logs are the platform's. Content anybody can
read without a code (a shared, public deck) would reopen this.

## Worker secrets

The Worker reads two secrets: `ADMIN_TOKEN`, one per environment, and
`CLOUDFLARE_ANALYTICS_TOKEN`, production's alone ([secrets.md](secrets.md),
_The entries_). The value goes from Bitwarden to Wrangler without being
printed, through this machine's `wrangler login`; the script runs Wrangler in `apps/server` (`workerDirectory` in
`scripts/operations/hosting.ts`):

```powershell
pnpm worker:secret ADMIN_TOKEN "melee ADMIN_TOKEN production" --env production
```

```powershell
pnpm worker:secret ADMIN_TOKEN "melee ADMIN_TOKEN staging" --env staging
```

```powershell
pnpm worker:secret CLOUDFLARE_ANALYTICS_TOKEN "melee CLOUDFLARE_ANALYTICS_TOKEN production" --env production
```

Expected: Wrangler's `Success! Uploaded secret ADMIN_TOKEN`, then
`ADMIN_TOKEN set on <environment> from "…"`. `--dry-run` reads the entry
and sets nothing.

The other commands of this page run in a terminal set up by hand: unlock
([secrets.md](secrets.md), _Unlocking_), then

```powershell
$env:CLOUDFLARE_ACCOUNT_ID = "431a529079f2d76802b95056e39950f0"; $env:CLOUDFLARE_API_TOKEN = bw get password "Cloudflare Pages token"
```

and close the terminal afterwards: it holds the token.

## Deploy by hand

The last resort, when CI cannot deploy: from a clean clone of `main` only (it
ships whatever the folder holds), in a terminal set up as in _Worker secrets_:

```powershell
pnpm install --frozen-lockfile
```

```powershell
pnpm build
```

From `apps/server`, staging first, then production without `--env staging`:

```powershell
pnpm exec wrangler d1 migrations apply OBSERVABILITY --remote --env staging
```

```powershell
pnpm exec wrangler deploy --env staging --var "GIT_COMMIT:$(git rev-parse HEAD)" --var "GIT_COMMIT_EPOCH:$(git log -1 --format=%ct)"
```

The two `--var` are what `/api/health` reports; without them it says `dev`.

## Common errors

| Message                                                          | Fix                                                                                                                                                                  |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A `Bitwarden …` message                                          | See [secrets.md](secrets.md).                                                                                                                                        |
| `Authentication error [code: 10000]`                             | The Cloudflare token lacks a permission listed in [secrets.md](secrets.md), or expired: renew it.                                                                    |
| The migration step fails on a D1 database it cannot find         | The database named by id in `wrangler.jsonc` is gone: recreate it (_How it is created_).                                                                             |
| `wrangler deploy` refuses the custom domain: a DNS record exists | A record already holds the hostname: in the dashboard, _adrienlcp.com → DNS → Records_, delete it, then re-run the deploy.                                           |
| The site answers `522` or a certificate error                    | The certificate is not issued yet: wait ten minutes. Still failing: dashboard → _Workers & Pages → melee → Settings → Domains & Routes_, and follow what it reports. |
| `/admin` refuses every key, `/api/admin/*` answers 404           | The Worker has no `ADMIN_TOKEN`, or one shorter than 32 characters: set it (_Worker secrets_).                                                                       |
