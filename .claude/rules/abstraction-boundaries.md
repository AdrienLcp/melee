---
description: Which module may import which external library
paths:
  - "apps/**/src/**"
  - "apps/*/scripts/**"
  - "packages/**/src/**"
---

# Abstraction boundaries

**Abstract capabilities, not libraries.** The repository, the adapter wrapping
an SDK, the design-system component — each of those already IS the boundary
between the application and an external library. Do not stack a second, thinner
abstraction below it: no generic `httpClient.request()`, no neutral
`storage.get()`, no "message bus" under the socket. The second layer leaks the
library's shape anyway, the migration it promises never arrives, and its cost is
paid on every read of the code.

## Where an external library may be imported

Each library, and the only module allowed to import it:

- **Deezer (via `fetch`)** — `apps/server/src/infrastructure/music/deezer-client.ts`
- **the question banks** — `apps/server/src/infrastructure/questions/question-bank.ts`, which folds in the flags `flag-questions.ts` deals from `flag-bank.json`, whose tiers the map's `country-bank.ts` reads through `countryTierOf`, and the rebuses `rebus-questions.ts` deals from `rebus-fr.json`, `rebus-en.json` and `rebus-pt.json`, and the capitals `capital-questions.ts` deals from `capital-bank.ts`, which the map's `world-capitals.ts` reads too, and the outlines `silhouette-questions.ts` deals from `silhouette-bank.json` and the hand-drawn `silhouette-drawings.json`; the timeline's dated events are `timeline-bank.ts`'s, from `timeline-bank.json`, black square's themes `black-square-bank.ts`'s, from `black-square-bank.json` and the hand-written `black-square-authored-*.json`, one a domain, most likely's lines `most-likely-bank.ts`'s, from `most-likely-bank.json`, think alike's prompts `think-alike-bank.ts`'s, from `think-alike-bank.json`, five clues' ladders `five-clues-bank.ts`'s, composed from the capital, quantity, flag and silhouette banks with `flagFileOf`, the estimate's quantities and higher or lower's pairs `quantity-bank.ts`'s, from `quantity-bank.json` and the hand-written prices of `price-bank.json`, and the word games' dictionaries `word-bank.ts`'s, from `word-bank-fr.json`, `word-bank-en.json` and `word-bank-pt.json`
- **`flag-icons`** — `apps/server/scripts/build-flag-bank.ts` — it copies each flag into `apps/game/public/flags/` under a name taken from its content, so nothing at runtime reads the package
- **`world-atlas`, `topojson-client`, `d3-geo` (server)** — `apps/server/src/infrastructure/map/world-atlas.ts` — the outlines a marker is measured against, and `apps/server/scripts/build-silhouette-bank.ts`, which projects each country once into `apps/game/public/silhouettes/` so nothing at runtime draws one; `@melee/core/atlas/distance` does the sphere's arithmetic on the rings it hands over, with no library
- **`world-atlas`, `topojson-client`, `d3-geo` (browser)** — `apps/game/src/infrastructure/map/world-geometry.ts` — the same 1:50m outlines projected in Equal Earth for the world, conic conformal for France and PT-TM06's transverse Mercator for Portugal (`mapGeometryOf(region)`), and the inverse that turns a spot on the map into the point a pawn sends; reached only through the map's lazy chunk (`presentation/components/lazy-world-map.tsx`)
- **`sharp`** — `apps/server/scripts/build-picture-bank.ts` — it resizes every Commons photograph once into `apps/game/public/pictures/`, so nothing at runtime touches an image
- **`hyparquet`** — `apps/server/scripts/polyfact-source.ts` — one upstream ships its half-million rows as parquet and nothing else here reads a byte of it
- **`hono`, `@hono/*`** — `apps/server/src/infrastructure/http/`, `apps/server/src/worker.ts`, and `@hono/node-server` in `infrastructure/node/`
- **`cloudflare:workers`** — `apps/server/src/worker.ts`, `apps/server/src/infrastructure/worker/`
- **`ws`** — `apps/server/src/infrastructure/node/node-app.ts` — the Node process the socket suites run, which nothing deploys
- **`WebSocket` (browser)** — `apps/game/src/infrastructure/messaging/use-room-socket.ts`
- **`hono/ws` (server)** — `apps/server/src/infrastructure/messaging/`
- **`localStorage`, `sessionStorage`** — `apps/game/src/infrastructure/storage/`: `session-storage.ts` (seats, host tokens) and `preferences-storage.ts` (locale, nickname, volume, host setup) and `analytics-opt-out-storage.ts` (the tracker's `analytics:ignore`) and `own-lines-storage.ts` (the lines a host writes ahead) through `@adrienlcp/safe-storage`, with `read-stored-with-schema.ts` for a blob a Zod schema must transform; `prepared-keys-storage.ts` (the slate's key, per tab) and `stale-build-storage.ts` (the reload guard, per tab) on `sessionStorage` directly, which the package does not cover. `stored-shelf-marks.ts` reads `localStorage` bare too, in a script the prerender inlines ahead of the first paint, where no module has loaded: it only asks whether a list is non-empty, to mark the root for the rows the served page holds open, reads back the height the own line-ups were last drawn at, which the app writes through `preferences-storage.ts`, and asks whether any key a device that has been at a table carries is there, to mark it returning (`data-returning`, which the home page reads), and whether the recent tables' key is, to mark a device that has run a table (`data-ran-table`, which picks the home's door). `stored-locale-redirect.ts` reads the stored locale bare too, inlined in the root document the prerender writes, which sends `/` to a language with `location.replace` before any module loads The theme is `@adrienlcp/theme-preference`'s own
- **`navigator`, `location`, `matchMedia`, `visualViewport`, feature detection, `startViewTransition`** — `apps/game/src/infrastructure/browser.ts` — `reloadPage()` included — plus `location.origin` in `router/navigation.ts`, and `browser-device.ts`, what a report somebody sends reads of the device, apart so the menu's chunk carries it rather than the entry
- **the clipboard** — `copyText` from `@adrienlcp/browser`, called only by `presentation/components/copy-button.tsx` — the package owns the `execCommand` fallback a host served from a LAN address over plain HTTP needs, since `navigator.clipboard` requires a secure context
- **the screen wake lock** — `useScreenAwake` from `@adrienlcp/browser/react`, called by the host console, the player page and the wall — the package re-takes the lock on every `visibilitychange`. Each page holds it for as long as a game runs, lobby included, and lets go on an exit (a refusal, a finished board), never on a phase: a screen that sleeps through the lobby misses the countdown
- **`AudioContext`, `Audio`** — `apps/game/src/features/host/round-audio.ts` for the clip's element, `apps/game/src/presentation/audio/cue-audio.ts` for the context every synthesised cue — the buzz, the last seconds' ticks — sounds through: two capabilities rather than one library, armed by the same press and refused the same way outside a gesture
- **`beforeinstallprompt`, `appinstalled`** — `apps/game/src/infrastructure/install-prompt.ts` — listening from `main.tsx`, because Chromium fires the prompt once and early; there is no service worker, and Chromium installs without one
- **`fetch`, `sendBeacon` (browser)** — `apps/game/src/infrastructure/api/melee-api.ts` — the error report goes out there, built by `diagnostics.ts`
- **`Date`, the wall clock** — `infrastructure/clock.ts` in each app, through `nowMs()`
- **`console` in the browser** — `apps/game/src/infrastructure/diagnostics.ts`, which is also the only module that builds an error report (`docs/observability.md`)
- **A built-in defined where missing (a polyfill)** — `apps/game/src/infrastructure/polyfills.ts`, the entry's first import — the floor it serves is `docs/browser-support.md`
- **`process.env`** — `apps/server/src/env.ts`; a flag is a function read when asked, never a constant fixed at module load, which a test cannot change
- **Making an id (`nanoid`)** — `apps/server/src/infrastructure/ids.ts`, one function per kind of id owning its length — a secret is its own kind (`newWallSecret()`, `newHostToken()`). An id both apps mint lives in `packages/core`: `newSessionId()` in `room/session-id.ts`. The domain receives an id as an argument, the way it receives `now`. `crypto.randomUUID` is used nowhere: it exists only in a secure context, and a room tried over plain HTTP on a LAN address is not one
- **`Math.random`** — `packages/core/src/helpers/random.ts` — `shuffled`, `pickRandom`, `randomIntBetween` — for a game's draw; secure randomness is `ids.ts`'s
- **`localeCompare`, `Intl.Collator`** — `packages/core/src/helpers/collation.ts` — `compareText`, one constant locale, so every screen orders names alike whatever language it speaks
- **JSON a script reads — a file, a cache, a download** — `apps/server/scripts/json-file.ts`: `readJsonFile(path, schema)` and `parseJson(text, schema)` return a `Result`, `orStop` ends the run on a failure; `withRetries` and `getJson` take the schema and parse through `jsonOf`
- **Digesting a secret (`node:crypto`)** — `apps/server/src/infrastructure/secret-digest.ts` — `digestOf`, the SHA-256 the room keeps of its token, session ids and wall keys. Synchronous, because a claim is checked inside the frame that makes it; the domain compares digests with `isSameDigest` and imports no library
- **`crypto.getRandomValues`** — `packages/core/src/room/random-code.ts` — `secureRandomIndex`, the rejection sampling that keeps a room code's alphabet uniform. A rule about the code's meaning, not an id library, so it stays in core and `ids.ts` calls it
- **`react-router`** — `apps/game/src/infrastructure/router/`, plus the mounts: `main.tsx`, `entry-server.tsx`, `Outlet` in `presentation/app-shell.tsx` and `useRouteError` in `presentation/error-screen.tsx`. A component moves to another page through the design system's `Link`, and code through `usePageNavigation`; the change of page plays through the `<ViewTransition>` around the outlet in `app-shell.tsx`, keyed on `usePageKey`, never react-router's deprecated `viewTransition` option
- **`lucide-react`** — `apps/game/src/presentation/components/icons.tsx` — every glyph leaves it already in the family's weight
- **`react-aria-components`** — `apps/game/src/presentation/components/`, `presentation/i18n/i18n-provider.tsx` for `I18nProvider`, and a feature that genuinely needs a primitive the design system has not wrapped yet

An import of one of these anywhere else is a design bug. Fix it by moving the
call behind the existing module, or by adding a missing one — never by adding a
wrapper underneath. An `@adrienlcp/*` helper already speaks the app's
vocabulary: its home re-exports it rather than wrapping it a second time.

**Dates go through the clock.** `nowMs()` is the one reading of the wall clock,
in epoch milliseconds because every deadline on the wire and every `setTimeout`
is written in them. Domain functions take `now` as an argument, so a test sets
the time by passing a number; code that reads the clock itself is moved with
fake timers, which steer `nowMs()` because it reads `Date.now()`. Test files
follow the `Date` ban too: the root `vite.config.ts` exempts `clock.ts` and `dates.ts`, and
nothing else. Nothing here parses date
text or hands a `Date` to a library; the day one does, it gets a `dates.ts`
beside the clock that returns a `Result`, and the value is a Temporal type.
`nowMs()` keeps reading `Date.now()` then, because fake timers move `Date` and
never `Temporal.Now`; a timestamp written out keeps its millisecond fraction
(`smallestUnit: 'millisecond'`), and a test compares two Temporal values with
`.equals` — `toEqual` passes for any two, having no fields to walk.

`zod` is the exception, and deliberately so: it is not an infrastructure detail
here, it is the language the contract is written in. `packages/protocol` is
nothing but Zod schemas.
In the client build `zod` resolves to
`apps/game/src/infrastructure/schemas-without-eval.ts` (`resolve.alias`),
which switches Zod's `new Function` parsers off before any schema is built:
the content policy names no `'unsafe-eval'`.

**A boundary hides the library, never the property.** Preview URLs expire and
question banks do not, and each port is shaped by that rather than flattened
into a common denominator — see
[`../../docs/architecture.md`](../../docs/architecture.md) for what each one
buys and what it deliberately leaves visible.
