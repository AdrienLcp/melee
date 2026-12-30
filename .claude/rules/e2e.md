---
description: Playwright journeys — build first, three specs and no fourth, where the two paths resolve from
paths:
  - "e2e/**"
---

# The end-to-end journeys

## Build before running them

Playwright serves the server through `cf dev --mode e2e`, so the Worker itself is
rebuilt from source on every run — but its static assets are `apps/game/dist`,
which only a build writes, and the app the journeys drive
comes from Vite. Run `pnpm validate` (which builds) or `pnpm build` before a
spec run on its own.

So no journey plays the built bundle. What reads it instead: Lighthouse
loads the front doors and a player's arrival from `apps/game/dist` before
staging, and `scripts/operations/probe.ts` reads the deployed shell, a
script, their cache headers and a room lookup after each deploy. A journey
against staging was weighed and left out: the journeys need the stubbed
catalogue (`support/deezer-stub.ts`), which a deployed Worker does not have.
Driving the built app means dropping the Vite server for `pnpm --filter @melee/server preview` alone, the app then same-origin with the Worker — an accepted gap until a
bug shows only in the bundle.

## Locally, only the specs a change touches

Before a push a session runs the specs its change can move — `pnpm test:e2e
<spec>`, or `--grep '<title>'` — and none when nothing shows on a screen. The
whole suite runs in CI only, on `land/<branch>` before the change reaches
`main` (`worktrees.md`, _Landing on `main`_). **Layouts run in Chromium, Firefox and WebKit; what
the app does runs in Chromium alone** (`CHROMIUM_ONLY_SPECS` in
`playwright.config.ts`): a new spec joins that list unless an engine can
change its answer. `full-game` stays in all three, one whole room in each.
`MELEE_E2E_BROWSER` (`firefox`, `webkit`) picks another engine for a run. A
full local run takes about half an
hour on the two workers the config allows outside CI: four starved the local
servers into failures no code had caused.
Each run gets a fresh `WORKER_STATE` directory, so no room from a previous run
still holds its code.

## Three journeys, and no fourth

`full-game.spec.ts` plays a whole buzzer game across two browser contexts,
`everyone-answers.spec.ts` puts two players on the same clip in a simultaneous
round — with the wall open in a tab beside the console, so its reveal is read on
the podium — and `dead-socket.spec.ts` covers the screen a dead socket leaves behind — in
Portuguese, the one journey that reads a stored locale rather than the URL's.
The second earns its place because the two shapes are opposites — one player
taking the floor against everyone writing at once — and no socket suite can
stand in for two browsers, two forms and a screen that has to end up showing
both answers. They run on ports of their own against `support/deezer-stub.ts`,
so neither the dev server nor today's charts can turn them red — and those
ports are the **checkout's** own (`support/worktree-ports.ts`, a hash of its
path, `MELEE_E2E_PORT_SLOT` to force one), so a second worktree's run never
meets _is already used_. Nothing else may write a port down: the config, the
stub and every URL read it from there.

**Every module is compiled before the first test.** Vite transforms a module
on its first request, and on a machine running other sessions' suites the
first visit to a route outlasted the test's timeout: the first three specs of
a run failed on a page still saying _Loading…_ and passed on every later
visit. `support/warm-app.ts`, the `globalSetup`, requests every `.ts`, `.tsx`
and non-partial `.sass` under `apps/game/src` once the servers answer.

**A spec reads the app's modules the way a page imports them.** Both projects
load their pages from the one Vite process, and a console's scene is some 800
modules asked for one at a time after `load`, inside the ten seconds a
`choice-fits` test gives its first draw. A query of its own (`?direct`,
`?inline`, `?raw`) is a module of its own to Vite, which the warm-up never
compiled: `menu-opens` fetched the 303 stylesheets as `?direct` at once, five
seconds of Sass during which a compiled module came back in up to 600ms
instead of 3. The layout test beside it ran 11 to 15 seconds instead of 6 on
every run, until one console said hello 9.7 seconds in and drew its tiles
after the tenth.

**One journey per way in**, which is how the room-first flow got covered
without a fourth: the buzzer game presses the home page's **"Open a table"**
and picks its game on the console, the simultaneous one follows the blind
test's spine to its own page and presses **"Open a table"** there. The press on home
opens a room with no game, and that failure surfaces a minute
later at a launch that stays greyed out.

Playwright is the slowest tool available. Before adding a fourth spec, ask what
it covers that a socket test cannot; the answer is usually "nothing".

## Four specs that are not journeys

`choice-fits.spec.ts` plays nothing: it answers the player's socket in
the page (`page.routeWebSocket`) with a snapshot built in the spec, so the
question on screen is the bank row under test, and measures the choice screen
— a player's and a seated host's — at twenty-three viewports, folding phones among them: no scroll, every tile inside the viewport, nothing under
the 14px floor — and the player's buzzer screens the same way, the reflex
race's included. It measures every other stage of the room's console too, at
the same ones — the reveal, the countdown, the verdict, the final board, the
slate's two stages and the reflex race's wait, flip and finishing order: no
scroll, and no row drawn past the list that holds it nor squeezed narrower than
its own contents — a size container keeps its overflow off the page, so a
scroll check alone never sees a chip under the hold bar, nor a board drawn 0px
wide. A geometry claim, for the same reason as the one below. A console
seated far down a full table, a seat beyond it away, is held inside the
viewport sideways from the lobby to the final board: the page and every box
holding the score track, whose hidden "(you)" once widened the page.

**It is the config's `layouts` project, on every worker**; every other spec
is `journeys`, held to one worker because they share one server. It opens
no room, which is what lets it spread. `journeys` is listed first: workers
take tests in project order, and listed second it waited for every layout
test before its first. The two made a full run 14½ minutes on a loaded
laptop, down from fifty. A sweep run on four workers runs up to eight times
slower than alone: the full-table reveal, eight seconds alone, took 66 under
load and wears `test.slow()`. A new sweep that heavy wears it too.
A run long enough to outlast an idle timer needs the machine awake: a standby
reads as a test stuck 25 minutes on _Loading…_.

**A new spec joins `SPECS` in `ci.yaml`**, which names every spec but
`strip-rows`: CI runs nothing else, and `countdown-stays` went eight days
green locally without one CI run.

It runs under `reducedMotion: 'reduce'`. Every page arrives on `page-enter`,
8px low for 260ms, and the first viewport is measured inside that window: a
slow CI runner caught a full-height page one or two pixels under the fold, a
failure Windows never reproduced. A transform still counts as overflow, which is
also why `#root` clips its block axis.

**A field the host view gains is added to `seatedHostView`** — every host
snapshot is built from it, nothing types it against the schema, and the
console drops a frame its schema refuses without a word: `deckSummaries`
left every console test of `choice-fits` waiting on an empty stage for six
red runs.

`strip-rows.spec.ts` plays nothing either. One test per locale opens a room, walks every
game, and asserts that no choice strip ever holds rows of two different
lengths — the defect where a wrap leaves a short row, `flex: 1` stretches it,
and an unselected stamp ends up wearing the shape of a selected one.

It is the answer to the question above rather than an exception to it: the
stacking widths in `_strip.sass`'s call sites are **measured numbers**, a
dictionary edit moves them, and geometry is the one thing no socket test has an
opinion about. It cost 1.8 minutes inside a full local run on 2026-10-28, and
five on a CI runner by November, which is why it is split by locale: CI shards
it on runners of its own, beside the journeys' and the four that share `choice-fits`.

It sweeps the **strip's own box**, not the viewport — one `page.evaluate` per
game instead of eighty resizes — and starts each strip at the width the layout
hands it at 320px, so it never reports a band no screen can reach. The box is
the nearest ancestor with `container-type: inline-size`, because the playlist
picker's two grids take their column count from the picker and not from
themselves. Each strip's sweep **ends at its first single row**, which no wider
box can break: sweeping on to 1400px spent nine steps in ten laying the page
out to learn nothing, and a loaded machine ran the spec past its 60-second
timeout on them. A container query that grows a segment as its box widens
would break that premise.

A strip swept with **no floor** read at 320px is a failure of its own, never a
sweep from 0: a resize that remounts the host's panel has not drawn its rounds yet,
and a read taken there once measured the groups page instead, so the quiz's
duration strip "broke" at a width no screen reaches. The same goes for a strip
a press reveals: the answer window renders off the server's echo of the mode,
so the spec waits for the pressed segment's `data-selected` before reading
floors, or a slow runner sweeps a strip it read no floor for. The first
game picked opens its round's page before the server echoes it, so the
spec waits for the page's `.answer-mode` — mounted for every game — before
reading anything there. And a resize
returns before React swaps the panel's column for its tab bar: `resizeTo`
waits for the bar's _Partie_ tab to exist below the split and nowhere above
it, or the floors are read off a face about to unmount.

It runs under `reducedMotion: 'reduce'` too. Every tab, fold and resize it
walks moves, and a click waits for its target to stand still: 231 clicks
spent two and a half of its three and a half minutes waiting, which a loaded
machine stretched past the timeout — the flake that failed once and passed
on rerun.

Its floor, `STRIPS_EXPECTED`, is the guard that matters: a sweep that stopped
finding controls reports exactly what a console with nothing wrong reports.

`menu-opens.spec.ts` plays nothing either: on the home page, with no
gesture before it, the menu's first open fetches no script or stylesheet and
draws its panel within two frames of the press. A claim about the network and
the frame, which no socket test can make. It guards two ways the first open
went slow while the build stayed green: a front door that fetched the menu's
chunk on the press itself, and `React.lazy`, whose suspension React holds
300ms behind its fallback even with the chunk already in hand. **No key or
press before the measured one**: a version that pressed a key first passed
for weeks while a real first press waited 1.4s for a fetch gated on that
very gesture.

`countdown-stays.spec.ts` probes the countdown's top on every frame from
the press that opens it to its second tick: it moves less than a pixel. Once
after _Next round_ on a wide console, and once after the lobby's launch on a
laptop console, a desk console, and a wall with the console beside it. The
token is centred in what the header and footer leave, so anything still
settling in either slides it — a header piece re-keyed and reopening from no
height, a folded note handing back a height, the round's number and the way
in opening in the header the lobby left empty — and only the painted frames
show it.

## Locators are roles and accessible names

Gathered in `support/locators.ts` — never a `data-testid` — and shaped **by
screen**, which is how a spec reads. Two members of `hostConsole` have started
to diverge: `answer` and `verdictBoth` are the blind test's, not the room's. The
split, when it comes, follows the seam the domain already has —
`support/locators/room.ts` beside `support/locators/blindtest.ts`, so a spec
composes `hostConsole(page)` with `blindTestHost(page)`. **The trigger is the
third case**: the quiz bringing its own, or the first locator only the buzzer
can use. Not the second.

Everything Playwright owns lives here, config included, so `ls e2e` answers
"which journeys exist?" and nothing else.

## Two paths resolve from two different places

`webServer.cwd` defaults to the **config's** directory, so the stub is started as
`support/deezer-stub.ts`. `outputDir` defaults from the **process's** working
directory instead, so traces land in `test-results` at the repository root —
which is where CI collects them, and why moving the config did not move them.

**`pnpm build` does not type-check `e2e/`.** It is `pnpm -r build`, per package,
and the root `tsconfig.json` includes only `apps/**/*` and `packages/**/*` — so
the only thing that reads a locator file is the `tsc --noEmit -p e2e` bolted to
the front of `test:e2e`. That is accepted rather than overlooked: it runs before
Playwright starts and costs about a second.
