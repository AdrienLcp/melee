# Architecture

## The shape

```
        ┌──────────────── apps/game (one Vite SPA) ────────────────┐
        │   /            /host/:code            /play/:code        │
        │   join         host console  (lazy)   player   (lazy)    │
        └───────┬──────────────────────────────────────┬───────────┘
                │  HTTP /api  (create room, catalogue)  │  WS /ws/rooms/:code
                ▼                                       ▼
        ┌──────────────────── apps/server (Hono) ──────────────────┐
        │  http/routes.ts        messaging/socket-handler.ts       │
        │  domain/room/{store,service,view}    music/deezer-client │
        └──────────────────────────────────────────────────────────┘
                │                                       │
                ▼                                       ▼
          packages/core                          packages/protocol
        (scoring, clock, codes)              (the contract, in Zod)
```

`packages/protocol` is the spine. Both sides import it; neither imports the
other. A change to the game's vocabulary starts there and the compiler walks you
through the rest.

## Why there is a server at all

The question a blind test has to answer is _who was first_, and only a machine
that sees both frames arrive can answer it. A client timestamp is wrong twice
over: clocks drift by seconds between devices, and the number is one console
line away from being edited. So `player.buzz` carries no timestamp, and the
server stamps arrival.

The server also holds the answer. Sending the title to a player and asking them
not to look would make the game unplayable for anyone curious enough to open
DevTools.

## Why a raw WebSocket rather than Socket.IO

Socket.IO buys reconnection, rooms, fallbacks and an event API. This project
needed the first two and already has them in twenty lines apiece — the
reconnect loop in `use-room-socket.ts`, each room's own
sockets in `room-connections.ts`. What it did not want was the event API: a stringly
typed `emit('buzz', payload)` on both ends, with the payload's shape agreed by
convention.

The raw socket forces the opposite. Every frame is parsed by a Zod schema that
is also the TypeScript type, on both ends, and the discriminated union makes
`switch (message.type)` exhaustive. The long-polling fallback Socket.IO is
famous for protects against a 2015 corporate proxy, which is not where this game
is played.

## Why one app rather than two

The QR code decides it. It encodes `location.origin`, so the phone that scans it
reaches the same origin the host is served from — no second domain, no CORS
preflight, no environment variable pointing one deployment at another, and
nothing to reconfigure when the game runs off a laptop on someone's Wi-Fi.

The usual argument for splitting is bundle size, and lazy routes settle it: a
player never downloads the host console. The routes are lazy for that reason —
keep them that way.

**Weight is paid once, on arrival, and the arrival that matters is a player
scanning the QR code**: a mid-range phone on a venue's Wi-Fi, while the table
waits. No budget holds it: the CI `lighthouse` job gates accessibility, best
practices and SEO only, since a script cap had to be raised by hand with every
feature and simulated scores swing between two runs of one build. What keeps
the arrival quick is what loads first — the name form, then each part behind a
loader of its own.

The arrival is the name form and nothing else. What a seat draws comes in two
chunks behind it, each through `lazyModule` (`infrastructure/lazy-module.ts`),
which renders a landed module in the same frame rather than suspending one
the way `React.lazy` does: `seated-screen.tsx` — the lobby, the board, the
invitation — fetched on the first keystroke in the name field or at once
from a stored name, behind the same _seating_ wait the socket already shows;
then `player-round-stage.tsx` — every game's answer and reveal screens, with
drag and drop, the colour area and the number field — fetched as the lobby
mounts, long before a countdown ends, while the countdown itself stays in the
lobby's chunk. On 13/11/2026 that took the arrival from 432 kB over the wire
to 289 kB, under the front doors' 273–305 kB, and its cap to 300 000.

The menu is the one chunk every screen may want at any moment, and a phone
has no hover to fetch it ahead of the press. It is fetched as the shell
mounts, on every page, about 30 kB: waiting for the first press, key or wheel
anywhere on the page kept it out of Lighthouse's count, and made the press on
the menu — often the page's first — wait 1.4s on a desktop and 1.8s on a
phone for the download (18/11/2026). A press that still lands before it shows
the trigger pending and opens once it is in hand, rather than suspending,
which React holds 300ms (`.claude/rules/react-components.md`).

The base every page loads is about 253 kB of it: React DOM 72, the i18n
chunk 65 — nearly half of it the English dictionary and the country names —
the router 35, react-aria's collections and overlays 30, the protocol's
schemas 27. French
is already a chunk of its own; English cannot be, because `@adrienlcp/i18n`
holds the default locale's dictionary as the reference every key is typed
from and what shows while another locale loads — sparing it to a French
reader is a change to the library, worth about 26 kB to that reader alone.

## One engine per room

Each room is a `RoomEngine` (`infrastructure/messaging/room-engine.ts`): the
room, its own sockets, a clock, one wake and a `persist` hook, with nothing
process-wide underneath. On Node, `infrastructure/node/in-process-rooms.ts`
keeps the engines in a `Map` and `persist` does nothing, so a restart still
drops every room — the limitation production avoids by giving each room a
Durable Object whose storage `persist` writes to.

Nothing a room waits for is a closure. The countdown, the round running out,
the floor's window, the reveal's hold, a seat nobody came back to and the room
itself expiring are all **read off the room** by `roomDeadlines`, and the one
wake is aimed at the earliest after every change. A room restored from a
snapshot therefore knows what it is waiting for with nothing else surviving,
and no round deadline falls due while no console is attached — that is the
whole of the freeze when the host walks away.

A room outlives a deploy, and storage hands it back exactly as it was written:
`kv.get<Room>` names a type and checks nothing. So what has a schema is read
through it on wake — the settings and the opened entries, in
`domain/room/stored-settings.ts` — and a setting a deploy adds needs only its
`.default`, or a preprocess for an arm it replaces. Every view goes out through
the same schemas, so a stored room was valid when it was written, and what
fails there is a deploy that tightened a rule: it falls back to the defaults and
is logged. The seats and the round have no schema of their own, and keep a
patch each for the field a deploy added (`stored-seats.ts`, `stored-round.ts`).

A room nobody is connected to is closed an hour after the last socket left —
long enough that a table breaking for dinner keeps its game. A seat is dropped
after half an hour, a break's length, because an empty seat is a name the
others watch.

## Time

Every socket runs a ping/pong handshake. The client keeps the sample with the
**shortest** round trip and derives the server's clock from it — Cristian's
algorithm, where the halving assumes symmetric legs and the fastest sample is
where that assumption is least wrong. Averaging would drag the estimate toward
whichever sample was congested.

With an offset in hand, the server can say "the track starts at T" and every
device counts down to the same instant. `millisecondsUntil` is the conversion.

## Music

Deezer, for three reasons: no OAuth, no account, and a 30-second preview MP3 per
track — which is exactly the length of a blind test round.

Two properties leak into the design and should not be hidden:

- `api.deezer.com` answers **without** `Access-Control-Allow-Origin`, so the
  browser cannot call it. Catalogue reads are proxied by the server. Playback is
  unaffected: an `<audio src>` is not a CORS request.
- Preview URLs are **signed with an expiry** of a quarter of an hour, measured
  31 December 2026. A pool keeps the addresses of a few tracks at most, each
  read against its expiry (`preview-expiry.ts`) before a round opens on it.

**Deezer refuses the server at times**: on 31 December 2026 it answered 403 for
minutes on end to some rooms and not to others. So a table draws ahead of its
rounds (`track-stock.ts`): from the lobby on, then after every round, it keeps
at least `READY_TRACKS` tracks that open a round with no request at all, and
tries again every fifteen seconds while refused. The lead is the room's own, in
its own storage, and ends with it — a store shared by the tables would be the
database Deezer's terms forbid (III.4), and asking from another address the
circumvention they forbid (III.10). What it cannot cover is a table opened
during a refusal, which has nothing in hand: its console says Deezer does not
answer, and a press starts it once one of its tries has gone through.

Everything above `deezer-client.ts` speaks `TrackSource`, `TrackSearchResult`
and `HostTrack`. Swapping catalogue means rewriting that one file, and its two
exported functions keep their signatures. Nothing thinner underneath would
reduce that work.

## The question banks

The quiz's port is the same shape and hides the opposite property.
`drawQuestion` is **synchronous**, because the bank is a bundled JSON asset
rather than a service — a game whose data weighs 780 KB has no business going
down because somebody else's web server did. `scripts/` is the only thing that
talks to either upstream, it runs by hand, and its output is committed, so a
deploy depends on nothing outside the repository.

The two upstreams are one module each — `openquizzdb-source.ts` and
`opentdb-source.ts`, both returning what `question-source.ts` declares — rather
than one script with a branch. OpenQuizzDB serves whole packs over HTTP; OpenTDB
has to be drained fifty rows at a time behind a session token and a five-second
rate limit, and refuses a page asking for more rows than remain. Neither is a
detail the other would want flattened into a common denominator.

## Strings and colours

The UI is internationalised — `en` and `fr` — and themed light/dark. Both are
lookups, not conditionals: a component asks for `player.roomSize` and for
`--ink-muted`, and the provider and the palette answer. The theme is resolved
in CSS rather than JavaScript, which is what keeps the first paint from flashing
the wrong ground; `data-theme` appears on `<html>` only for an explicit choice.

Server error codes are translated client-side. `ProtocolErrorMessage.message`
stays English and developer-facing, because a user-visible string arriving from
a server is a design smell — the code is already a closed enum, and mapping it
through a function means widening the enum fails to compile until every locale
has the string.

## This is the first game, not the product

The shell — a room with a readable code, a host screen, players that hold a seat
through a screen lock, an unforgeable arrival order, role-scoped views that make
hidden information a compile error — is not specific to a blind test. A second
game reuses all of it.

`docs/game-catalogue.md` maps the candidates and the seams: where room state and
game state are currently fused, which message names are blind-test verbs, and
the one shape of game (a drawing stream) that legitimately breaks the
whole-snapshot rule. Nothing there is scheduled, and nothing there should be
built in advance of a second game actually existing.

## Where the chrome lives

Everything that must exist on _every_ screen is the shell's, not a page's:
`presentation/app-shell.tsx` renders `AppMenu` — language, theme, the connection
and the way home — beside the `Outlet`. The connection it displays is owned by a
_page_, so `presentation/connection/` carries it upwards rather than the menu
being mounted three times.

One screen puts a second press in that corner: the console on a desk, whose
panel — the host's settings — stands behind a press of its own before the
menu's trigger. The panel offers it through `useOfferPanelDoor`
(`presentation/room-actions/`), handing the corner what it draws the press
from and what puts a panel hung over the stage away as the menu opens. The
menu itself is the same list on every screen, the game's exits and the table's
volume in it.

That direction matters for the second game: the menu, the room, the seats and
the clock are the shell, and a game supplies a surface inside it.

## What is deliberately absent

No database, no authentication, no analytics. Each is a real gap rather than an
oversight. CI is not among them any more —
[`.github/workflows/ci.yaml`](../.github/workflows/ci.yaml) lints, builds and
tests every push.
