# Driving the app in a browser

`CLAUDE.md` says when: a **new screen** is verified by driving the real app,
muted; a retouch is Adrien's to look at. This page is how.

## Muted, before the first navigation

The host console plays music, `melee:volume` defaults to 80%, and it survives
in `localStorage` — so a page that merely _reaches_ a round makes noise on
whatever machine is running the dev server, which is somebody's flat. Write the
value before the page loads; dragging the slider afterwards is a fix arriving
after the clip.

```ts
await context.addInitScript(() => {
  localStorage.setItem('melee:volume', '0')
})
```

Raise it to 5% at most, and only when the audio itself is what is being tested —
the countdown landing on the first note, a buzz pausing the clip, a reload
seeking back into a round. Say so in the reply when you do.

## Local, never staging

Production and staging share one Cloudflare account, and its 100 000 Worker
requests a day: past them the game stops for real tables until 00:00 UTC. A
room's page, each API call and each socket spends one; the build's own files
are free. They were not on 23 December 2026, when a fresh context spent about
fifty a load: staging took 68 474 requests and production 3 881.

- **Drive a local copy** from the worktree, both halves on ports of their own,
  never 3100 and 5273, which other sessions use:

  ```bash
  # in apps/server
  pnpm exec wrangler d1 migrations apply OBSERVABILITY --local
  pnpm exec wrangler dev --port 3217 --var DURABLE_OBJECT_JURISDICTION:none \
    --var TRIAL_GAMES:true --var ALLOWED_ORIGINS:http://localhost:5397
  # in apps/game
  VITE_DEV_PORT=5397 VITE_SERVER_ORIGIN=http://localhost:3217 \
    pnpm exec vp dev --port 5397 --strictPort
  ```

- **Staging is opened only when Adrien asks for it in the session**: no last
  pass once the work has landed, no script that plays a table there, no
  `curl` in a loop. The landing already probes the deploy
  (`scripts/operations/probe.ts`), and that is the check. On 24 December 2026
  a session's checks were still going there with 20 % of the day's requests
  left to play on.
- **When several sessions run or the machine is struggling**, open fewer
  pages locally, one context reused across them, or wait: staging is not the
  spare machine.
- **What only a deployed Worker shows** is asked for, in one line with what
  it would tell and about how many page loads it takes.
- **After a production deploy**, nothing is opened: Adrien looks
  ([production.md](operations/production.md)).
- `pnpm usage --days 2` says how much of the day is spent.

## `addInitScript` is reachable, through one door

`browser_run_code_unsafe` is handed the `page` itself, so the whole Playwright
API is there — `page.addInitScript`, `page.route`, and
`page.context().newCDPSession(page)`. This page used to say the tool had no init
script at all, which cost a stage's worth of navigating to the home page first.

```ts
await page.addInitScript(() => {
  localStorage.setItem('melee:volume', '0')
})
```

Where only the ordinary MCP tools are loaded there is no init script, and the
muted state is reached by loading the home page first — it can play nothing —
writing `melee:volume` there, and navigating afterwards. An init script that
_clears_ storage on the way is worse than none either way: it wipes the key
under test on every real navigation and on every second tab of the same context.

More that cost time to learn:

- **A room fills up from one page, not from one browser context per player.**
  Nine seats in a single `browser_evaluate`: open nine `WebSocket`s to
  `ws://localhost:5273/ws/rooms/:code` from a page already on the app, and send
  each a `hello` carrying `role: 'player'`, the current `protocolVersion` (`packages/protocol/src/version.ts` — without it the refusal is a non-fatal `invalid_message`), its own `sessionId` and a
  **`nickname`**.

  The field is `nickname` and nothing else. `helloMessageSchema` is a plain
  `z.object`, so a frame spelling it `name` parses clean with the nickname
  simply absent, and the server answers a **non-fatal** `invalid_message` —
  _Choose a nickname to join_ — on a socket that stays open at `readyState: 1`
  forever after. Nothing on the console says so, `__socks` reads healthy, and
  the roster is the only witness: eight seats asked for, one player listed. A
  raw socket has no `onmessage` unless you give it one, which is what makes the
  refusal invisible; attach one before the `hello` when a seat does not arrive. A raw socket reads neither `melee:seats` nor `melee:nickname` —
  those are the client's stores — so the two traps above simply do not apply and
  nine distinct names cost nine lines. Keep the sockets on `window`; the page
  owns them, and a navigation closes all nine at once and turns the roster
  _away_. It is what makes a nine-player final board or a full lobby reachable
  at all.

- **A buzz and the verdict that pays it are one call.** The floor closes after
  `answerWindowMs` and a tool round trip spends a good part of it, so a buzz sent
  in one call and judged in the next arrives at a round that has already locked
  that player out and gone back to `playing` — with a _Remettre la tablée en jeu_
  button as the only trace. Send the press and click the verdict inside one
  `browser_run_code_unsafe`. And **poll for `playing` inside the page before
  pressing**: a press during the countdown is refused, and the next call reads an
  untouched board with nothing on it to say why.

- **Two players in one room need a hand.** `melee:seats` is a single
  `localStorage` array shared by every tab of the context, keyed by room _and
  role_ — so a second `/play/:code` reclaims the first player's seat instead of
  taking one of its own. Delete that room's `role: 'player'` entry before the
  second join; the first player's socket is open and never re-reads it. It is
  what lets a latecomer be driven against a round somebody else is already in.

- **Two players with different _names_ need a context each, and the seat trick
  is not enough.** `melee:nickname` is one key per origin and the page writes
  back the name the room **accepted**, so a tab that joins overwrites whatever
  the next tab was seeded with: three tabs seeded `Alice`, `Bertrand`,
  `Anne-Charlotte` all arrive asking for the first accepted name, and the last
  two are refused with _Ce pseudo est déjà pris_. `browser.newContext()` per
  player gives each its own `localStorage` and needs no seat surgery at all —
  and the mute `addInitScript` goes on **every** context, not just the first.

- **`globalThis` does not survive between `browser_run_code_unsafe` calls**, so
  page handles cannot be stashed across them. Re-enumerate instead:
  `page.context().browser().contexts()`, then `c.pages()`, and pick the players
  off the **room code** — `p.url().includes('/play/ABCD')`, never `/play/`
  alone.

  The browser outlives the session that opened it, and every context ever
  created is still in that list: five of them, on three rooms that died with a
  server restart hours earlier, sat in front of the one this pass had just
  opened. `find` takes the first, so the reading came back from a page showing
  _Aucune table sous ce code_ — which is exactly what a seat that failed to join
  looks like, and it cost a full launch-to-reveal cycle before the URL was
  printed and read.

- **A room outlives a dev server reload.** `pnpm dev` runs the Worker under
  `wrangler dev`, and each room is a Durable Object whose state is kept in
  `apps/server/.wrangler/state`: an edit in `apps/server`, a second session's
  edit, or your own `pnpm build` reloads the Worker, every socket drops and
  reconnects, and the room, its seats and its scores come back. Verified on a
  lobby with a seated player across a reload (October 2026). What a reload
  still costs is a blink: a reading taken during it sees a reconnecting
  screen, so wait for the room's view before blaming the page. Two sessions in
  one working tree is still the ordinary case — check `git status` for files
  this pass did not touch, and the ports: a second `pnpm dev` finds 3100 and
  5273 taken and a Vite on someone else's server answers instead of yours.

- **Cutting the socket takes Vite down with it.** `pnpm dev` runs the two
  servers under one `--parallel`, so stopping `wrangler dev`'s process tree to
  watch a screen reconnect ends Vite too, and the page then waits on a
  server that is not coming back. Restart each alone —
  `pnpm --filter @melee/server dev`, `pnpm --filter @melee/game dev` — and
  stop each by its own tree afterwards.
- **An init script outlives the session that added it.** `page.addInitScript`
  stays on the MCP's default page for as long as the browser lives, so a
  script an earlier session left there keeps rewriting storage on every
  navigation: `melee:nickname` written `Adrien` came back `"Adrien"` after each
  load, with no `setItem` from the page at all, and the roster showed the name
  in quotes. Drive a check in a fresh `browser.newContext()` — the mute script
  added to it — and a stray value has only this pass to come from.

- **Hold the seats' sockets on a page Vite never reloads.** An edit to a
  module the app imports — a dictionary, a hook — full-reloads every tab on
  the app, the one holding the nine sockets included, and the whole table
  turns _away_ at once. Open them from a page under `/api/` (any path, a 404
  is fine): it carries no Vite client, and the sockets outlive every edit.

- **A wall is opened without pairing.** Write the room's `melee:host-tokens`
  entry in an init script and navigate to `/wall/:code`: the wall's `hello`
  carries the token, which is all the pairing hands it. A context per
  viewport gives one wall per shape on the same room.

- **A room can be opened without walking the front door.** `POST /api/rooms`
  from a page already on the app's origin answers `{ code, hostToken }`; write
  `melee:host-tokens` with it — `[{ at: Date.now(), hostToken, roomCode }]` —
  and navigate to `/host/:code`. It saves three clicks and picks the game in the
  request body.

- **Screenshots and any other file the tool writes must land under the
  repository root** — `C:/git/melee/.playwright-mcp/` is the one directory to
  use, and a path in the session scratchpad is refused outright.

- **Two consoles in one room need the same hand, one store further.** A second
  tab shares `melee:host-tokens` as well as `melee:seats`, so it is already
  the room's owner and displaces nothing. Delete that room's `role: 'host'`
  **seat** and leave the token to drive the deliberate handover; delete both to
  drive a screen that only has the code. Deleting both and then driving the
  takeover is what makes the two tabs indistinguishable from one machine, which
  is exactly the case a browser cannot reproduce.

- A react-aria segment does not take a click on its `<input>`; the `<label>`
  intercepts the pointer. Click `label.segment`, and scope the query — the
  console carries two `English` at once, the menu's and the fold's.
- The menu's popover intercepts clicks meant for its own buttons. `Escape`
  first.
- Playwright MCP writes its screenshots and `.playwright-mcp/` at the
  **repository root**. Delete them before committing.
- **On Vite's port, a page loaded cold paints in the fallback faces first.**
  Vite serves no prerendered document and injects its stylesheets from
  JavaScript, so the faces are asked for late and swap in a moment after the
  first paint. The fallbacks are scaled to keep that swap from moving a line;
  judge type once `document.fonts` lists the web faces `loaded`.
- **The launch is disabled with an empty room**, so nothing that needs a round
  can be driven from the console alone. A second page at `/play/:code` is what
  unblocks it, and with `melee:nickname` set it needs no interaction at all —
  open it, wait, and the roster has somebody on it.

- A `/play/:code` on a device with a stored `melee:nickname` **joins on
  arrival** — there is no form to fill. The console's _Take a seat_ does the
  same: it seats that screen under the stored name and draws no form at all, so
  a console that looks like it was never asked is already playing. Clear the key
  to reach either form. `melee:seats` holds the seat only once the room has
  answered with a view: a refused arrival leaves none behind.
- `melee:theme` and `melee:locale` hold **plain strings**, not JSON. Writing
  `'"light"'` stores a quoted string the reader rejects, and the page comes back
  on the system theme with nothing to say it refused.
- **A press that fires on `onPressStart` needs a real `pointerdown`.**
  `element.click()` drives an ordinary button fine and does nothing at all to a
  buzzer, a reflex press or anything else react-aria arms on the press rather
  than the release. Dispatch `PointerEvent('pointerdown')` and `('pointerup')`
  with `pointerId`, `pointerType` and `isPrimary` set.

- **One invalid entry costs the device the whole store.** `melee:seats` and
  `melee:host-tokens` are re-parsed as a single Zod array, and a failure
  returns `[]` rather than the entries that were fine — so a hand-written token
  containing `O`, `S`, `I` or `Z` (the room alphabet excludes all four) silently
  deletes every _real_ token from the reading, and the screen under test draws
  as though the device had never played. Nothing warns, and the store on disk is
  untouched, which is what makes it read as a bug in the page. Seed with values
  that would pass the schema, or seed nothing.

- **An init script runs before `document.documentElement` exists**, so a
  `MutationObserver` pointed at it throws and observes nothing. The trap is that
  an observer which was never installed reports the same empty log as a page
  where nothing happened, so it reads as proof. Observe `document`, which is
  there.

- **The first paint is the page with its bundles aborted.**
  `page.route('**/assets/*.js', (route) => route.abort())` leaves exactly what
  the served document can draw on its own, and it can be screenshotted and
  queried like any other page. It is the only way to see what a player sees for
  the first second, and `typeof window.React === 'undefined'` is how the shot
  proves it ran no script.

- **Throttling goes through CDP, and `page.route` cannot stand in for it.**
  `Network.emulateNetworkConditions`, `Network.setCacheDisabled` and
  `Emulation.setCPUThrottlingRate` on a session from
  `page.context().newCDPSession(page)`, applied **before** the navigation. Check
  it took: `performance.getEntriesByType('paint')` reporting a first paint under
  100 ms means the conditions were not applied, or the assets came from cache.

- **A background tab is not a hidden document, under Playwright**, which
  emulates focus on every page it opens. Selecting another tab with
  `browser_tabs` leaves the first page reporting `visibilityState: 'visible'`,
  so nothing that depends on the document going away can be driven that way —
  a wake lock the browser would have released stays held, and the return path
  never runs. Reach that branch by hand instead: drop whatever the user agent
  would have dropped, then `document.dispatchEvent(new Event('visibilitychange'))`.
  What the browser itself does to a hidden page — skipping a view transition —
  no event stands in for: start Playwright's Chromium with `--headless=new
  --remote-debugging-port`, speak CDP to it over a bare `WebSocket`, open two
  tabs with `Target.createTarget` and `Target.activateTarget` the other one.
  Its `visibilityState` is then `hidden` for real.

- **The test browser lets a page play unasked**, so the wall arms its sound on
  arrival and _Mettre le son_ never shows. To see the offer, refuse the gesture
  in an init script on that page alone before it loads: `HTMLMediaElement.prototype.play`
  returning a rejected `NotAllowedError`, and an `AudioContext` subclass whose
  `resume` rejects the same way. Compare two games, one that makes a sound and
  one that does not, or the absence proves nothing.

## Sweeping a responsive control without resizing the window

Setting `element.style.width` on the element that carries `container-type:
inline-size` drives its container queries exactly as a resize would, and the
whole sweep fits in **one** `browser_evaluate` — where eighty `setViewportSize`
calls are eighty round trips. Walk up from the control to the nearest ancestor
whose computed `containerType` is `inline-size`, or use the control itself when
there is none; the playlist picker's two grids take their column count from the
picker rather than from themselves, and sweeping the strip would have moved
nothing.

Two things it cannot tell you on its own. **The widths a layout can actually
produce** are not every width — read them at a 320px viewport first, which is
the floor, or the sweep reports bands no screen reaches. And **a wrap point is
at least one segment wide**, sixty-odd pixels, so a 4px step is three times finer
than it needs to be; a 1px sweep buys nothing but seconds.

## Reaching a state that closes before a tool call returns

**Batch the whole timed sequence into one `browser_evaluate`.** A round trip is
a few hundred milliseconds and several states here are shorter than the tools
are: a reflex press window is 3 s from the flip, the flip itself lands 2–6 s
after the countdown, and a 60 s clip reveals while a stepped-through check is
still walking. Poll inside the page, act inside the page, and return the
reading.

**A press on the frame the field flips is a false start, every time.** Polling
`data-flipped` and dispatching `pointerdown` on the next line reproduces the
one refusal the game has, not the reaction it was meant to measure — the
server floors a press at `FALSE_START_FLOOR_MS` after `flipsAt`, which no hand
ever beats and a script always does. Wait past the floor before the press, and
read the player's screen straight after it: the heat has `PRESS_WINDOW_MS` left
at most, and less than that once the other seats are out.

Two states cannot be reached at all with a single seat in the room, because the
round settles the instant that seat acts and the screen is already the reveal
when the next call lands:

- a reflex heat after the console's own press, or after its false start;
- anything a heat shows _while_ waiting for somebody else.

Both need a second screen in the room, by the `melee:seats` deletion above.

## A room with no console, driven by raw sockets

The cheapest way to reach a phase is to skip the console entirely. `POST
/api/rooms` from a page already on the origin answers `{ code, hostToken }`,
and **a bare `WebSocket` in `role: 'host'` carrying that token is a host** —
enough for `isHostConnected`, and enough to send `host.updateSettings`,
`host.startRound`, `host.reveal`, `host.judge` and `host.nextRound`. Seats are
the same socket with `nickname` instead, and the `hello` wants
`protocolVersion: 16`. One page can hold the host and every seat at once, so
the only real browser in the pass is the screen actually under test.

**Never navigate the page carrying the sockets.** A navigation closes all of
them and the room loses its host mid-measurement, which reads as a refusal
rather than as a page that moved.

Seven things that cost time before they were written down:

- **The server frame is `{ type: 'room.updated', view }`**, and `view.phase`
  sits beside `view.round` at the top level. Filter the log by type: an
  `error` pushed into the same array makes `.at(-1).view` throw.
- **Poll the frame log, never a fixed sleep.** A lockout from the previous
  round, a window that expired while a viewport sweep ran, a `wrong_phase`
  answered silently — all of them leave the next step acting on a phase that
  is not there. Wait for `view().phase === 'buzzed'`, and try the next seat
  when the first is refused.
- **`host.startRound` on a room already at `revealed` is refused**
  (`wrong_phase`); that one is `host.nextRound`.
- **`host.judge` takes `verdict: { isCorrect, kind: 'single' }`**, not
  `correct`.
- **A quiz round closes on its own `roundDurationMs`** — 120 s at most — even
  with `answerWindowMs: null`.
- **`settings.game` for the quiz wants `difficulty: 'easy' | 'mixed' |
  'hard'`**, not a boolean. A wrong field is a non-fatal `error` frame and
  nothing on the page says so.
- **The tool's JS sandbox does not survive between calls.** A page handle
  stored on `globalThis` is gone next call; the browser's contexts are not.
  Re-find what you need with
  `page.context().browser().contexts().flatMap((c) => c.pages())` and match on
  the URL.

## Measuring the chrome a budget has to subtract

Every stage here divides `100dvh` minus a constant, and the constant is the
chrome around the thing being sized. **It cannot be read off the rendered
page**, because the page is a flex column that fills the viewport: the object
takes exactly what the budget allows and `scrollHeight` comes back as the
viewport height whatever the real chrome is. Measuring the page with the object
removed answers the same number for the same reason.

Take the reading from the other side — let the object grow until it overflows,
and subtract:

```ts
area.style.setProperty('--the-budget', '9999px')   // the budget's own property
const unbounded = object.offsetWidth
const over = Math.max(0, document.documentElement.scrollHeight - innerHeight)
area.style.removeProperty('--the-budget')
const largestThatFits = unbounded - over           // height == width here
const chromeRem = (viewportHeight - largestThatFits) / 16
```

It works because the object is `aspect-ratio: 1` sized on its width, so a pixel
off the width is a pixel off the page. Read it at both ends of the band the
budget spans and take the widest, the way every other one here is taken.

**And the reading moves with the content**, which is what makes the band worth
sweeping: a question is a different question every round and the type around it
is fluid, so the same composition measured 28.25rem of chrome at 360×640 and
37.31rem at 430×932. Force the worst case rather than waiting for it — write
the bank's longest string into the node **and** the length the component
publishes beside it (`--prompt-length`, `--answer-length`), or the fitting
formula sizes the long string as though it were the short one and the overflow
you measure is one nobody will ever see.

## Measuring a face, not guessing at it

Several sizes here are `Kcqi` divided by a character count, and `K` is `100`
divided by how wide a character of that face actually is. Measure it off the
rendered node with a `Range` per character rather than a probe:

```ts
const range = document.createRange()
range.setStart(node, i); range.setEnd(node, i + 1)
widths.push(range.getBoundingClientRect().width / fontSize)
```

A hidden `<span>` carrying the computed `font` shorthand **under-reports**, and
silently: `monument` measured 0.743 that way against 0.898 from the range, and
the whole point of the constant is that it is right. The shorthand resets the
variable font's width axis, and re-applying `font-stretch` after it does not put
it back. `range.getClientRects().length` is the same tool answering how many
lines a wrap actually produced, which `height / lineHeight` rounds wrong.

**A `cloneNode` of the real element fails the same way, for a different
reason.** The rules that style it are descendant selectors —
`.reveal-panel .identity .title` — so a clone appended to `<body>` to be handed
a width of its own matches none of them, and comes back at 0.724 against the
same 0.898. It looks like the careful version of the measurement, which is what
makes it expensive. **Measure the rendered node itself**: write the sample into
its `textContent`, read the range, and restore `getAttribute('style')` after.

And **force one line while you do it**, with `white-space: nowrap` and
`overflow-wrap: normal` set inline. Summing the rects of a word that wrapped
does not give its unwrapped width back — `WONDERWALL` read 0.983 broken in two
and 0.927 whole, on one node at one size — so a sample taken in a column narrow
enough to break it describes a face that does not exist.

## A file written by the shell can reach the page stale

A file created with `cat > x.sass <<EOF` is truncated before it is written, and
Vite's watcher can read it in between: the page gets an empty `<style>` for it,
a reload keeps serving the empty module, and the change reads as a selector
that matches nothing. Read `style[data-vite-dev-id*="name"]`'s text before
debugging the rule; append a byte and take it back off to force a recompile, or
write the file with the editor's tools in the first place. A module appended
with `cat >>` fails the same way: Vite kept serving `connection-provider.tsx`
without the export just appended, and every page importing it died on
_does not provide an export named …_ until an edit through the editor.
A Python `open(path, 'w')` rewrite does it too, and only in part: the page
took one rule of a stylesheet rewritten in a single write and kept the old
text of the rule beside it. `touch` the file a second later and Vite
recompiles it whole.

## Two things a browser can be asked that no test can

- **What the answer is, mid-round.** The console does not render a blind test's
  title or a quiz's answer while the clip runs, and the reveal comes too late to
  type against. Walk the host page's React fiber from
  `#root[__reactContainer…].current`, following `child` and `sibling`, for a
  `memoizedProps.view.round.content` — it carries the answer the screens are
  withholding.

  The round's own id is `memoizedProps.view.round.id` on the same walk, and it
  is `id` rather than `roundId`: the field is named for the object it is on, and
  only the _client_ frames that reference a round spell it `roundId`. Guessing
  the second name finds nothing and reads exactly like a fiber walk that failed.

- **What an autoplay refusal looks like.** Replace
  `HTMLMediaElement.prototype.play` with one returning a promise that rejects
  with a chosen `DOMException` name. That is how all three refusal messages on
  the console were verified without an Android phone in the room.

## A microtask hides a phase a timer catches

`WaitingStatus` mounts its live region empty and fills it 250 ms later. A
`MutationObserver` cannot prove that empty phase: its callback is a microtask,
so it sees the filled node and reports the region was never empty. Read the DOM
on a timer instead.

## A silent round looks exactly like one that plays

Nothing on the console distinguishes them: _À l'écoute…_ renders unconditionally,
the clip's progress bar comes from the server's `roundElapsedMs`, buzzes work and
the reveal lands. So a screenshot is no evidence at all here, and neither is
watching it — the browser is muted.

What answers it is the console saying so itself: `isClipUnheard` puts _Le son ne
sort pas d'ici._ and a press on screen whenever no gesture has blessed an audio
element on this screen, once the browser has answered: a try still waiting
(up to two seconds on an iPhone) says nothing. **Reload the console mid-round
and look for that block**;
its absence during a round the console opened is the other half of the check.

## A cue that cannot be heard can still be counted

A muted browser is the rule, so a synthesised sound has to be read rather than
listened to. **Patch the Web Audio prototypes in the init script** and the whole
of what a cue did comes back as data:

```ts
await page.addInitScript(() => {
  const w = globalThis
  w.__tones = []
  w.__ramps = []
  const start = OscillatorNode.prototype.start
  OscillatorNode.prototype.start = function (when) {
    w.__tones.push({ hz: this.frequency.value, type: this.type, when })
    return start.call(this, when)
  }
  const ramp = AudioParam.prototype.linearRampToValueAtTime
  AudioParam.prototype.linearRampToValueAtTime = function (value, when) {
    w.__ramps.push(value)
    return ramp.call(this, value, when)
  }
})
```

`start` rather than `createOscillator`: frequency and type are set _after_ the
node exists, so a patch on the factory reports a bare oscillator every time. The
ramp is what proves the volume was honoured — `buzz-cue.ts` peaks at the
machine's volume times 0.3, so a console at 5% must report `0.015` and one at 0
must report nothing at all.

It answers three questions a screenshot cannot. **Whether a cue fired**, by the
tone count. **Whether it fired once**, which is the whole risk with a snapshot
the server re-delivers on every roster change: nudge the volume mid-buzz and
reload a player mid-buzz, then read the count again. And **whether silence is
real** — a game that must stay silent, like the reflex race, is proved by a
complete heat leaving the count where it was.

**A press that arms audio has to be trusted.** `AudioContext` is created inside
the gesture that opens a round, so `element.click()` from `evaluate` arms
nothing and every later cue is silent with no error. Drive it with Playwright's
own `click`, and check it took by patching `AudioContext.prototype.resume` the
same way — it reports `running` when the context was born inside a real gesture.

## A clip nobody hears can be timed

The blind test's clip is an `<audio>` element, never attached to the page, so
its events reach no listener on `document`. **Patch `HTMLMediaElement`'s
prototype in the init script** — `play`, `pause` and the `currentTime`
setter — and log `currentTime` with each, keeping only an `http` source (the
blessing silence is a `data:` URL). The log answers where a clip started,
where it stopped and whether it ever played again: a flash read
`play 10.000 → pause 11.013`, a reload past its window read nothing at all,
and a reveal read `play 11.013`. Read `this.paused` before logging a pause,
or every deck the hook silences on each run reports one.

A wall paired by its token is **not armed**: it offers _Mettre le son_, and
until a Playwright click presses it the wall never calls `play()` — a log
that reads empty on a wall is that, not a broken clip. A console that
reloaded offers _Lancer le son_ the same way.

## A vibration nobody can feel can be counted the same way

Desktop Chromium answers `navigator.vibrate` and does nothing with it, so the
haptic half of a buzz is invisible on the machine a pass runs on. Replace it in
the init script and every pattern the page asked for comes back as data:

```ts
await page.addInitScript(() => {
  const w = globalThis
  w.__vibes = []
  Object.defineProperty(Navigator.prototype, 'vibrate', {
    configurable: true,
    writable: true,
    value: function (pattern) {
      w.__vibes.push(pattern)

      return true
    }
  })
})
```

The prototype rather than `navigator.vibrate = …`: the property is inherited, so
an own assignment works on Chromium and silently loses to a user agent that
defines it as a getter. What comes back is a readable sentence — `[30, 100]` is
a press that took the floor, `[30, [45, 65, 45]]` a press that lost it, and `[]`
a screen that was told nothing. **A screen that never pressed must read `[]`**,
and that assertion is the one the code cannot make about itself.

**Three seats, in three contexts.** A losing press only exists if both presses
land before either snapshot does, which no sequence of `click` calls can
guarantee at a 20–80 ms round trip: issue the two `evaluate`s through one
`Promise.all` and let the server decide who won. Whichever it picks, the other
is the one under test.

**Reset the log rather than reloading to clear it.** A reload re-runs the init
script _and_ rejoins the room, so an outcome already on the wire is delivered to
a page whose de-duplication ref is empty and fires again — which is a real
behaviour, not a test artifact, and reads as a leak if it is mistaken for one.
`page.evaluate(() => { globalThis.__vibes = [] })` between rounds keeps the two
apart.

**A reflex heat ends on its last press**, so the loser's own reaction arrives in
the same snapshot as the reveal. Anything hanging off the buzzer they pressed is
unmounted by then and observes nothing — which is how the outcome was found to
belong on the page. Read the slow player, never only the fast one: the fast one
passes either way.

## Seats driven from raw sockets

**A raw socket's snapshot arrives on the join and on each change, and never on
request.** A listener attached after the launch sees nothing until the room next
moves, and a `time.ping` buys a pong rather than a fresh view — so a script that
needs the round's id off a socket has to arm the listener _before_ the frame
that starts the round. Attaching afterwards and waiting reports an empty log,
which reads as a socket that was never seated rather than a room that simply did
not change.

**The player's phase is in neither the DOM nor the fiber.** `main.player-page`
carries a static `playing` class that is a variant rather than a phase — it
reads the same in a lobby — and a walk from `#root[__reactContainer…].current`
came back with no `child` to follow. What answers is the raw socket: every
`room.updated` frame carries `view.phase` and `view.round.id`, so the sockets
opened for the seats are also the phase clock for the whole pass.

**Clear a socket's log before sending the frame that advances the round.** A
frame carries a `roundId`, and a log scanned backwards for `phase === 'playing'`
answers with the _previous_ round's frame the instant it is asked — the new one
has not arrived yet — so everything sent on it is refused as stale.

**A long name is refused, not cut.** `nickname` stops at
`NICKNAME_MAX_LENGTH` (20); a longer one is a non-fatal `too_big` on a socket
that stays open, so a "full" room of long names comes up a few seats short.
A `/play/:code` page whose stored `melee:nickname` is too long draws the form
instead of joining. And the app's `/` redirects to `/fr`, dropping any query
string: a driver page opened as `/?driver=1` is found by `/fr`, not by its
query.

**An Atlas pawn is `{ latitude, longitude }`**, not `{ lat, lng }`. The wrong
keys are refused with a non-fatal `error` frame, the reveal then shows no
board at all — nobody answered — and reads as a layout that dropped it.

## Auditing the dark palette where tokens are applied

`tokens-contrast.test.ts` measures token _pairs_; it cannot see a board token
read on paper. The Printed Piece Rule makes that measurable on the rendered
page: everything on a `--card` ground keeps its lightness when the scheme
flips. Find every element whose background is `var(--card)`, read the colour,
background, border, fill and stroke of it and its descendants, set
`document.documentElement.style.colorScheme` to the other scheme, read them
again, and flag any OKLab lightness jump above 0.15 — the card's own dim is
0.095. Hover each control on paper and read again, because a hover token is
where the cream row leaked. Plant a `var(--track-a)` background on one paper
element once and watch it get flagged before trusting a clean result.

Axe-core, from `node_modules/.pnpm/axe-core@*/`, is the same engine as
Lighthouse's accessibility audit, and it reaches the in-room screens Lighthouse
cannot. Inject both through `page.context().addInitScript({ path })` so they
survive navigation. Traps:

- **Disable transitions around the flip, and flush every element's style
  before re-enabling them.** Otherwise the ground fades back from the other
  palette, and an axe run or a screenshot right after reads it mid-fade —
  `#d3ebf3` behind light ink, a washed-out reveal that is not real.
- **Run axe and take screenshots before the flip scan**, never after.
- react-aria's hidden native `input` inside a slider thumb takes the UA's
  `Field` colour and flips. It is clipped by its parent, so it is a false
  positive.

Hover contrast stays a script, not an e2e spec. A sweep that hovers every
control of the front door, the host's tabs, and the player and host screens of
quiz, atlas, timeline, most likely, Petit Bac and Shades mid-round, in both
schemes, came back clean after the dark hover fixes, and costs two minutes of
browser per run. Wait past the countdown before measuring a round: a sweep
that starts on the `3` hovers one control and reports nothing.

**A `wrangler dev` in a shared checkout reloads on another session's edit.**
It watches `apps/server`, and a reload drops the sockets in the pass: a
driver awaiting a socket's `open` waits forever. Read the server log for
_Local server updated_ before chasing a run that hung, and bound every wait.

## What a pass covers

At 414 px and 1920 px:

- both locales, switched **live**, with an error already on screen;
- all three theme paths, including no `data-theme` attribute at all;
- that a locale or theme switch leaves the socket alone — it is not in the
  hook's dependencies, and a remount there ends a round.

## An old browser, through the repository's Playwright

The floor (`docs/browser-support.md`) is checked on a real old
Chromium: a snapshot from
`storage.googleapis.com/chromium-browser-snapshots/Win_x64/<position>/chrome-win.zip`
(position 911519 is Chromium 94), unzipped outside the repository and
launched with `chromium.launch({ executablePath })` against the built app
under `wrangler dev`. Two traps:

- **Playwright's own selector engine calls `checkVisibility`**, which
  Chromium 94 lacks in the utility world where that engine runs — so every
  `getByRole`, `click` and `fill`, `force` or not, throws there whatever the
  page polyfills. Drive the page from the main world instead: a
  `page.waitForFunction` that finds the control by its accessible name and
  calls `element.click()`, and fills a field through the native `value`
  setter and an `input` event.
- **The bug to reproduce is a missing built-in**, so the error screen is
  forced on any browser by an init script that sets
  `Array.prototype.toSorted` to `undefined`: the polyfill defines only what is
  absent, and the first render throws as the TV did. `page.route(/\.css$/,
  (route) => route.abort())` on the old browser shows the screen's own
  unstyled fallback.

## A page without container queries, on today's browser

No snapshot is needed to see what a browser older than container queries
draws: serve it sheets in which the feature is unknown. A `context.route` on
every document and stylesheet renames `container-type`, `container-name` and
`@container` (an `x-` prefix) and the `cq*` units (`17cqi` to `17xqi`), in
the linked sheets and inside each `<style>` of the document — the prerendered
page carries its own sheets inline, so a route on `.css` alone changes
nothing, and the Vite dev server ships its sheets inside modules, so this
runs against the built app. The engine then does what an old one does: it
skips the at-rule, fails the `@supports`, and computes a `var()` beside an
unknown unit to the inherited value (`docs/browser-support.md`). Check
`getComputedStyle(element).containerType` reads `normal` before believing a
screenshot.

## WebKit and Firefox, from the builds already on the machine

`pnpm exec playwright install` is not needed for a look: the repository's
Playwright launches the WebKit build in the user profile's `ms-playwright` folder
when handed its path (`webkit.launch({ executablePath:
'…/webkit-<build>/Playwright.exe' })`), with `devices['iPhone 14']` for a
phone, and `firefox.launch()` its own. WebKit logs _Viewport argument key
"interactive-widget" not recognized_ on every page: the key is Chromium's,
and ignored there. **That WebKit is the Windows port, and it inks the
display face wrong**: it spaces a condensed word as the others do (the same
advance width, to the pixel) and draws each glyph at its full width, so the
letters of every title run into one another — on a bare span as on any
screen. Its boxes are worth comparing with Chromium's, box by box; its
letters are not Safari's.

Two more things are the port's own. It has no `AudioContext`, as an iPhone in
Lockdown Mode has none: a good check that a room runs without sound. And its
scrollbars take 15px of a phone's width: hide `::-webkit-scrollbar` before
measuring. To compare a layout with text in it, abort `**/fonts/**` and set
one system font in both engines.

**`scrollWidth` past `clientWidth` is not a spill in Firefox.** A flex
container whose content is wider than its content box and still inside its
padding reads wider there, Firefox counting the end padding after the
content where Chromium does not: the home's _Rejoindre_ at twice the text
size was reported cut with its word 42px from either edge. Compare the
children's boxes with the container's own instead: `contentsPast` in
`choice-fits.spec.ts` does, WebKit counting that padding too.

**`text-wrap: pretty` costs Safari a line.** It rewraps a whole paragraph to
fill the last one, and a question of five lines took six; Chromium only moves
a word or two and Firefox ignores it. In a box with no line to give, write
`text-wrap: wrap`.

**A hidden name with no positioned ancestor scrolls Safari's page.**
`VisuallyHidden` is `position: absolute`, laid from the page when nothing
above it is positioned, and WebKit counts it in the page's height although it
is clipped to nothing. The piece that holds one takes `position: relative`.

**Open the same room in each engine, not a room each**: the question drawn
changes the height of everything under it. The host token opens one console
after another on one reveal, which is how a title cut in Firefox and Safari
alone was told from a longer question.

**A wall in another engine is paired through the console's storage**: hand
its context `storageState: await consoleContext.storageState()` and open
`/wall/<code>`. **A motion is slowed there through the tokens**, CDP's
playback rate being Chromium's alone: `--transition-fast`, `-base` and
`-slow` set ten times longer on the root element are read by every
transition and by the hooks that animate from script. And **a press sent
with `locator.tap()` scrolls its target into view first**, which a finger
never does: where the scroll is what is measured, send
`page.touchscreen.tap(x, y)`.

**Safari before 27 has another module loader**, which can resolve an
`import()` before the module has run, its exports `undefined`
(`holdWhileReloading` waits it out). The current WebKit builds carry the new
loader and never show it; `webkit-2272` is a 26.6 and does, on three `import()`
at once of a module with a top-level await. Current Playwright refuses that
build on `PushAPIEnabled`: drive it from a scratch copy of `playwright-core`
1.63 with that `Page.overrideSetting` call taken out.

## A socket slow in Firefox alone may be the network's IPv6

A reload that waits some twenty seconds in Firefox, now and then, while
Chromium is instant: Firefox waited out an IPv6 connection that never answered
before it tried IPv4. The Wi-Fi this was measured on drops IPv6 for seconds at a
time, to Google as to staging. Before reading any code, run it again with the
preference `network.dns.disableIPv6` set to `true` in `firefoxUserPrefs`: if the
wait is gone, it was never the app.

## A host as long as the published one

`localhost:5273` is fourteen letters, `melee.adrienlcp.com` nineteen and
staging's twenty-seven, and the address is printed in one piece on every
invitation: a card measured on a development machine says nothing of the
published one. Chromium resolves any `*.localhost` name to the machine and
Vite serves it, so the same dev stack answers under a longer name with no
setup — `http://mele.localhost:5273` is production's length,
`http://staging.mele.localhost:5273` staging's. Its storage is that origin's
own: set the volume there too.

**Firefox breaks an address at its slashes**, where Chromium and WebKit fill
the line: the same address is a line taller there, and on a screen that
shares its height out the line comes off whatever stands under it. A count
of lines taken in one engine is checked in Firefox.

**A container with no box answers no query.** The invitation is a container
(`container-type: inline-size`), and where a stage lays its pieces on a grid
of its own (`display: contents`), a `@container` rule written for one of
those pieces finds that container first, which has no box, and never applies — while a
`cqi` inside the same piece skips it and reads the card's. A layout that
must switch such a piece sets a custom property on the card and the piece
reads it (`--table-code-caption`).

## A keyboard, which no desktop browser has

Chromium, DevTools' device mode and Playwright's emulation have no on-screen
keyboard and never pan the visual viewport, so a test that only shrinks the
window measures Chrome on Android and nothing else — it passed twice while
iPhones lost the field. `choice-fits.spec.ts` hands the page a
`visualViewport` that pans like Safari's (`mockOverlaidKeyboard`) and measures
each piece against `offsetTop … offsetTop + height`, never `innerHeight`.
`raiseOverlaidKeyboard(px, staleForMs)` also plays WebKit bug 237851, the pan
reading 0 inside the events and true 50ms later with no event: a shell that
believes the one reading on the event draws the page shrunk at the top while
the screen shows the band below it — the black square's whole round sat at
80–312 under a band at 328–656, a blank screen. Measure only once the stale
window is over, since inside it the band reads at the top too.

Two orderings to drive, because they disagree: a tap focuses first and the
keyboard takes its room after, and Safari pans to the field _before_ the page
hears of the resize, where Chromium resizes first and pans only if the field is
still covered. On the emulator, Chrome's own mode is reached by stripping
`interactive-widget=resizes-content` from the served HTML (a
`context.route` on the page's path), and Safari's ordering by an init script
that delays every `visualViewport` listener ~700ms: Chrome then pans first
(121px), the page moves, and Chrome pans again under the moved field (360px)
— an engine keeps panning after the event, which is why a single read on the
event is not enough.

For the real thing, the Android emulator (`Medium_Phone_API_36.1`, started
with `-no-audio`) has a keyboard. Turn it on over the emulator's hardware one
(`adb shell settings put secure show_ime_with_hard_keyboard 1`), serve the dev
stack through `adb reverse tcp:<port> tcp:<port>`, tap the field with
`adb shell input tap`, and read the page over CDP: `adb forward tcp:9333
localabstract:chrome_devtools_remote` for Chrome, which Playwright's
`connectOverCDP` drives, or `webview_devtools_remote_<pid>` for a WebView,
which takes raw CDP only. A WebView needs an app around it: a one-activity
shell calling `WebView.setWebContentsDebuggingEnabled(true)` builds from the
SDK alone (`aapt2 link`, `javac`, `d8`, `zipalign`, `apksigner` with the debug
keystore).

## A screen with no server, from Vite alone

A layout is checked without `wrangler`, a room or the shared dev ports
(3100, 5273, which other sessions hold): Vite alone in the worktree, on a free
port, pointed at a server that does not exist —

```sh
cd apps/game
VITE_DEV_PORT=5391 VITE_SERVER_ORIGIN=http://localhost:3999 pnpm exec vp dev --port 5391 --strictPort
```

— and the room's socket answered in the page, as `serveRoom` does in
`e2e/choice-fits.spec.ts`: `page.routeWebSocket(/\/ws\/rooms\//, …)` sends a
`welcome` carrying the view to the `hello` and a `time.pong` to each
`time.ping`, and a later `room.updated` carrying the next view plays the
change between them (the reveal giving way to the final board, filmed as
below). What made it work:

- **Build the view from the spec's own fixtures.** A scratch spec made of
  `choice-fits.spec.ts` with a test appended, run by a scratch config whose
  `baseURL` is the Vite port and which starts no `webServer`, reuses
  `finishedView`, `fullTable` and the measures as they are. Delete both files
  before a push: the pre-push hook lints untracked files too.
- **A view that does not parse is dropped**, and the screen sits on
  _Chargement…_ with nothing in the console: a board of `{ kind: 'off' }` is
  read as `points`, and a score past what the schema allows fails the whole
  view. The wall's view needs `wallNumber: 1` and `isSpeaker: false` on top
  of the host's, or it stays on _La table arrive…_.
- **Blocking the API**, block `^http://localhost:<port>/api/` only:
  `**/api/**` also matches `src/infrastructure/api/*.ts`, and the app never
  loads.
- **`/admin` opens with no key and no ledger.** Write any text under
  `melee:admin-key` in the init script and the console draws without asking
  the server; route `/\/api\/admin\//` and answer `/stats` with a body built
  from its `from` and `to` (the page reads two windows, the period and the
  one before). `{}` for the other routes leaves their views unreachable and
  keeps the key, which only a refusal drops.
- **`/admin` lays out on its panel's width, never the window's.** The rail
  takes 13.75rem of a window from 900px, so a 900px window leaves the panel
  616px and a 768px one leaves it 736px. Under `$roomy-panel` a table drops
  its optional columns, a pair of sheets stacks and the statement folds to
  two columns. A sheet scrolls sideways before the page does, so compare
  `scrollWidth` with `clientWidth` on every `.admin-sheet`, from 390 to
  1920, with five-digit counts and the longest game names: the 12 months
  show both. What the corner buttons cover in the top bar is asked of
  `elementFromPoint` at each part's right end.
- **A board that does not fit runs sideways, not down.** The standings rank
  in CSS columns, and a column too short for its rows opens another past the
  box's side: the page grows wider while nothing is drawn under the fold.
  `scrollWidth` is what tells, and a list hidden with `visibility` still
  lays it out — `content-visibility: hidden` is what takes it away.
- **The track's list for a screen reader** is clipped to one pixel and still
  reported past the bottom by `checkVisibility()`: a measure of the board
  reads the board's own pieces, not every element on the page.

## Filming a motion

Only when Adrien reports a jump, or asks for it.

A screenshot cannot say whether something arrived or cut in, and neither can
a green build: a motion is checked on a **filmstrip**. Inside one
`browser_run_code_unsafe`, open a CDP session, `Page.startScreencast` (JPEG,
480 wide, every frame, each one acknowledged), press what starts the change, stop
after two seconds, then lay the frames out on one contact sheet — a second page
`setContent` with a grid of `data:` images, each stamped with its time — and
`screenshot` it to the scratchpad. One image, eighteen to twenty-seven frames,
is the whole sequence. The tool has no `require` and no dynamic `import`, so
`page.screenshot({ path })` is the only way a file leaves it.

Write the helper once, to a file under `.playwright-mcp/` (git-ignored, and
the only place outside the sources `browser_run_code_unsafe` reads a
`filename` from), and have it hang the filming function on `page`: a property
of `page` survives from one call to the next, where `globalThis` does not, so
each film is then a call of a few lines. Film the tab in front: a tab another
one is driving from behind (`bringToFront` it first) draws two frames in two
seconds.

Put the frames on the page's clock: `f.metadata.timestamp * 1000 -
performance.timeOrigin` is a frame's time in `performance.now()`, so a wrapped
`document.startViewTransition` (log `ready`, its rejection's message, and
`finished`) and a `MutationObserver` on `#root` line up with what was drawn.

What this found, each invisible in any still:

- **A transition the browser skipped**: `ready` rejected with _Viewport size
  changed_ — the desk drops the scrollbar gutter, so the page went at once.
- **The new picture over the old**: the browser stacks
  `::view-transition-new` above `-old`, so a page fading out under an opaque
  new root is never seen.
- **A page mounted twice**: one child on the waiting desk against two on the
  room's, so the first view mounted the stage again, cut the transition short
  and laid the page down twice. A second insertion of the same class in the
  observer's log is the tell.
- **A screen swapped inside one page**: the seat form giving way to the
  lobby, a room's loader to the room, a console cut to the refusal answering
  its own close — no router navigation, so no view transition, and the screen
  left went at once. `replaceScreen` plays them as a page change.
- **A motion too short to read**: `--ease-out` lands nine tenths of a move in
  its first third, so a `fast` fade or a rem of travel reads as a cut.
- **A transition skipped by the next**: starting a view transition skips the
  one playing, so two in a row show as one cut short — a `vt:start` logged
  before the first's `vt:finished`. The console closing its table did it: the
  refusal answering it started one while the router was still loading home.
- **A fade the sheet sampled away**: two seconds kept one frame in four, and
  a 380ms view transition showed as a cut between a reveal and the countdown
  over it. Keep every frame of the first 900ms after the press when the
  change is a swap. Three screens filmed at once — a screencast on each of
  the console, the wall and a phone, the press made once — put one change on
  every role in one run (`.playwright-mcp/reveal-leaves-run.mjs`).
- **A delay that is the dev server's**: Vite compiles a module on its first
  request, so the first refusal filmed took 720ms from `vt:start` to the swap,
  and 82ms the second time. Film a slow moment twice before chasing it.
- **A glide a `ResizeObserver` starts reads late in a rAF probe**: the probe
  runs before the observer's callback in the same frame, so it logs one frame
  at the new height and the next back at the old one; the painted frames show
  no jump. Trust the filmstrip there, not the probe.
- **New content peeking past a copy**: a cross-fade's copy covered its box
  but not the margin the box's clip leaves for a focus ring, and the top eight
  pixels of an arriving switch showed for two frames. Only a sheet of every
  frame from 40 to 200ms, six to a row, made it readable. The side panel's
  harness keeps such a window (`keep: [from, to]`):
  `.playwright-mcp/panel-film.mjs <scenario> [width height]`, its scenarios in
  `panel-scenarios.mjs` beside it.
- **A transform ahead of a layout**: the console's panel slid in by
  `translate`, on the compositor, while the lobby it pushed aside was laid
  out again on the main thread each frame, and the panel crossed the lobby's
  presses for a few frames. Frames cropped to the seam between the two
  showed it; both now move by layout, `inset-inline-end` beside
  `padding-inline-end`, and the gap holds.
- **A glide started in a long frame**: the room's first view swaps the stage
  in over one frame of 170ms, and an ease-out started in it had run half its
  course before the next frame was drawn, so the panel popped in. A probe of
  its edge on every frame logged two positions; the glide now waits out the
  swap. The desk panel's harness, a slowed socket among its scenarios:
  `.playwright-mcp/desk-panel-film.mjs <scenario> [width height]`.
- **A hairline that snaps on the last frame**: a border eased toward `0` is
  drawn a whole pixel wide until it reaches it, so fifty folding rows each
  kept 1px and the list dropped 54px in the final frame. A per-frame probe of
  the list's height showed it; the closing state drops the border at once.
- **A fold the scroll leaves behind**: the running order closing fifty rows
  above its toggle kept the panel's scroll still, then clamped it, and the
  five kept rows ended above the panel's top edge. Film a fold with its
  toggle at the bottom of the viewport and at the top.
- **A height that will not ease to `auto`**: `interpolate-size` was on and the
  own lines' fold still flipped to its new height at once. A linear animation
  sampled at its half (`currentTime`) tells whether a box eases there.
- **A first arrival only a real network shows**: the dev server serves no
  prerendered page, and a local build starts the app while the page is still
  arriving. Film a cold load of the built page (`wrangler dev` on a port of
  your own, after the build) under CDP throttling — `Network.emulateNetworkConditions`
  and `Emulation.setCPUThrottlingRate` at 4. That, and a film on staging,
  showed the page blanking and arriving again when the app took over after the
  arrival had ended, the face landing after the page and re-laying it, and the
  entry's evaluation freezing `page-lay` so the page appeared three quarters
  laid. A `layout-shift` `PerformanceObserver` and a per-frame probe of
  `document.getAnimations()` name each one.
- **A drop that jumps a row and steps back**: the timeline's card, released
  between two places, leapt a whole row the wrong way and eased home, and
  the card it passed did the same. The drop settled the shift on the row
  while the timeline shifts the card _inside_ it, so the cancel missed the
  card's transition and the shift played back from the new slot. Touch it
  through CDP (`Input.dispatchTouchEvent` in a context with `hasTouch`,
  twenty-four moves of 16ms, a release off the slot) and probe the card's
  painted top on every frame from the `touchend`: 398 → 452 → 365px before,
  398 → 387 → 365px in a glide after.

- **A token centred in a box that is still moving**: the countdown sits in
  the middle of what the console's header and footer leave it, so it slid
  13px as it landed though nothing on it moved. A per-frame probe of the
  token's top beside the header's and footer's boxes named both pushes: the
  round's number re-keyed, its piece reopening from no height, and a folded
  refusal note still holding the reveal's badge height and folding it away
  under the next stage. `getBoundingClientRect` on the live elements reads
  the new view a view transition draws, so the probe is right even inside
  the swap. The first countdown slid too, 9px on a console and 13 to 15px on
  a wall and the console beside it: the lobby's header holds none of its
  pieces, and the round's number and the way in opened from no height under
  the swap. A piece arriving with a countdown now takes its height at once
  (`--piece-height-closed`) and opens only its width.

A change that happens at a moment the action cannot time — a round flipping to
its reveal, a countdown ending — is filmed by marking it: have the action wait
for it (a `MutationObserver` storing `performance.now()` on `window`), then set
`page.__mark` to that page time, and the sheet keeps only the frames from 250ms
before it. Where two things must move together, sample both boxes on every
`requestAnimationFrame` instead: a filmstrip's first frame can predate the
change by more than its caption says.
