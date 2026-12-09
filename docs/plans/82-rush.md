# 82 — The rush

**Done** — planned 04/12/2026, three sessions, all three done 04/12/2026.
The first of the trial games to be built, so it builds the trial switch too.
It now waits on staging for Adrien's evening.

_La ruée_: a pot climbs on every screen and each seat takes it with one
press; whoever is still in when it bursts gets nothing, and from three seats
up so does the last seat left in once every other has taken. Chosen first of the five games kept
after the mock-ups (Adrien, 03/12/2026) for the simplest rule and the one he
liked first. The rule on screen: « La cagnotte monte : appuie pour la prendre
avant qu'elle éclate. » (the last-one rule left it on 09/12/2026: the
_Plus que deux dedans_ alert carries it, from three seats)

The direction is the mock-ups in `C:/git/wt-territory/.mockups/`, `rush-*`,
`rush.css`, `rush.js` (git-excluded; served by
`python -m http.server 4780 --bind 127.0.0.1` from that folder).

## Rules

Opening guesses, every number a named constant in `core/rush/`.

- **The pot** climbs from 0 to `MOST_A_ROUND_PAYS` over `RUSH_CLIMB_MS`
  (25 s), slow then faster, on a curve published with the round: like the
  reflex race's `flipsAt`, every screen draws it on its own clock estimate,
  so the room's Wi-Fi never shows as a stutter.
- **The burst** is drawn by the server as the round opens, uniform between
  `RUSH_BURST_FLOOR` (10) and 100 printed points, and never leaves it before
  the reveal: it is the round's answer (rule 1 of `CLAUDE.md`).
- **A take is one press**, stamped on arrival (rule 2). It is paid the pot's
  value at the stamp, in `POINT`s, so two takes a few milliseconds apart are
  paid apart and the clock needs no tenth of its own. A take stamped after
  the burst is a seat still in: the screen's pot was ahead of the server's,
  and the server owns time.
- **The last seat in** gets nothing the moment every other stamped seat has
  taken, and the round ends there, without waiting for the burst. It is what
  stops a table waiting forever. It needs three seats
  (`RUSH_MIN_SEATS_FOR_LAST_IN`): at two it left the second no decision, the
  game being who presses first, and the pot already bursts inside 25 s. A
  room of one or two plays against the burst.
- **A press before the pot moves** is refused with a code of its own and
  costs nothing: the pot is worth nothing then, so there is nothing to
  defend.
- **No judge**: the game offers `buzzer` alone, as the reflex race does, and
  `isJudgedByHost` is false for it, so a seated host plays every round. It
  never passes through `buzzed`: `playing`, then the reveal.
- **A duel** works unchanged: two seats, the first to take wins what it took.
- **The pause** holds the pot as it holds every clocked round.

## Steps

1. **The trial switch** — exactly as `game-catalogue.md`, _Games that act on
   each other_, specifies it: `trialGames`, `TRIAL_GAMES` on staging alone,
   the refusals at room creation and in `host.updateSettings` (`game` and
   `lineUp`), the boolean on the health response, and the _Banc d'essai_
   ready-made line-up shown only when the server says so. Tested with the
   switch on and off. Lands on its own, with `trialGames` still empty and
   the line-up hidden while it is.
   **Done 04/12/2026.** `trialGames` and `openableGames` beside
   `shelvedGames`; the guard is `refusesTrialGames` in
   `core/room/trial-games.ts`, asked by the create-room route (400
   `invalid_input`) and `reconfigure` (`invalid_message`). `pnpm dev` turns
   the switch on (`--var TRIAL_GAMES:true`), the end-to-end Worker leaves it
   off. Both suites put `lights` on trial with a `vi.mock` of
   `@melee/protocol/game`, since the list is empty between two games. The
   browser asks the health once a tab, and only while a game is on trial
   (`use-offered-ready-made-line-ups.ts`). The lid is lime with a flask
   (`--party-trial`). Step 2 adds `rush` to `trialGames` and nothing else
   of the switch.
2. **The rush served** — `rush` in `gameKinds` and `trialGames`, its arm of
   `settings.game` and `round.content`, the curve and the pay in
   `core/rush/` with tests, the take and its refusals in the server, the
   player frame carrying the curve and never the burst (a socket test reads
   the frame). Playable by a settings frame.
   **Done 04/12/2026.** `core/rush/pot.ts` holds the curve (`potAt`, the
   share of the climb squared), `burstsAfterMs` — the first millisecond the
   pot holds the burst, stepped so it and `potAt` agree to the millisecond —
   `drawBurst` and `lastSeatIn`. The server's arm keeps `burst`, `climbMs`,
   `lastInId` and `takes`, each take carrying what it was paid, so a screen
   reads the pay rather than redrawing it. The player arm publishes
   `climbsFrom` (`round.startsAt`) and `climbMs`, the takes live, `burst`
   and `lastInId` at the reveal; host and wall arms are the kind alone.
   `pot_not_climbing` is a new error code, translated. A take stamped at the
   burst ends the round with no error: its own deadline may trail it by a
   few milliseconds, and the socket cannot provoke that window, so
   `rush-round.test.ts` pins it at the domain level. `rush-game.test.ts`
   climbs in one second with the burst pinned (`vi.mock` of
   `core/rush/pot`). Duels allowed, ten rounds, the `clockRaces` family.
   `hasGamesOnTrial` in `core/room/trial-games.ts` replaces the two
   `trialGames.length === 0` tests, which TypeScript folds away once the
   list holds one game. The app compiles with the game and draws nothing of
   it: a seat's screen shows no button until step 3.
3. **The screens** — `/impeccable` first, the mock-ups as the direction: the
   seat's one button and its four states (in, taken, burst, last in), the
   wall's jar with a pawn per seat leaving it as they take (eight and
   twenty-four seats), the reveal, the console. Every state moves; the take,
   the burst and the reveal are filmed (`docs/browser-driving.md`). Checked
   full, `MAX_PLAYERS_PER_ROOM` seats with long names at phone width.
   Pushed, so _Banc d'essai_ plays it on staging.
   **Done 04/12/2026.** `RushSeat` (the seat, and a seated console),
   `RushTable` (the wall and a seatless console), `RushReveal` (the
   console's and the wall's reveal) and `RushOutcome` (a seat's reveal),
   around one `RushPot` drawn in `em`. `useRushPot` reads the curve on
   animation frames and redraws once a printed point. The burst and the
   last-in screens are the reveal's, because the round ends on them on
   every screen at once: the outcome mounts the jar whole and bursts it a
   frame later so the crack runs. The wall is one grid holding both sides,
   so a seat crosses over by `useRowsTravel` rather than leaving one list
   for another. The ruler stands takes on levels (`rushMarkLevelsOf`), and
   past eight takes a crowd stands by its pawns alone on at most four
   levels, which is what held twenty-four seats within ten points. Past
   sixteen seats the pay list takes three columns of one line. The console
   offers no reveal mid-climb: the round ends itself within 25 seconds, and
   an early reveal would catch every seat still in.

Then it waits for Adrien's evening with friends; promotion to production is
his word alone (`game-catalogue.md`, how a game is promoted or deleted).

## How to tell it is done

- On staging, _Banc d'essai_ is offered on the home page and in the console,
  and plays the rush; on production neither shows, and a frame naming `rush`
  is refused.
- A round's reveal shows the burst, each seat's take and the seats left in;
  the player frames of a live round hold no burst.
- Two seats: the second still presses after the first, to a take or the burst
  (09/12/2026; it was out with nothing the moment the first took).

<!-- cspell:locale en,en-GB,fr -->
