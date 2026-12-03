# 80 — Territory

**To do** — four sessions, one handoff each. Planned 02/12/2026.

_Territoire_: one grid on every screen, each side spreading its colour a cell
at a time over free land and over its neighbours, the most cells at the bell.
The first game here where a press changes somebody else's round, and the first
of the games tried on staging before production
([game-catalogue.md](../game-catalogue.md), _Games that act on each other_).

Asked by Adrien on 02/12/2026: « des jeux "multi" temps réels pour jouer les
uns contre les autres », then « prépare le territoire ». He was shown the two
sentences above and nothing more: every rule and every number below is the
planning session's call, an opening guess kept in a constant and tuned after
the first evening with friends.

## Rules, as settled

- **Sides.** Eight at most on the board, revised 03/12/2026 when Adrien
  asked whether 24 seats would not be a mess: 24 seats alone on 216 cells is
  nine cells each, about a thousand claims in 45 seconds and twelve colours
  for 24 sides, which no phone reads. Up to eight seats, one side a seat.
  Past eight, the round is played in teams whatever the room's setting —
  four teams at 24, as even as the seats allow — every seat of a team
  spending its own ink on the team's one territory. Each side then owns a
  colour of its own.
- **Board.** Sized by the seats the round opened on: 8 × 12 up to 6 seats,
  10 × 15 up to 12, 12 × 18 up to 24, teams or not. Portrait, because twelve
  columns is what a 390-pixel screen holds at a finger's width. The same grid on every
  screen, never rotated: the wall draws it at full height, the race beside it.
- **Start.** One home cell a side, dealt from the round's seed as far apart
  as the board allows.
- **A claim.** A press on a cell that touches one of the side's cells by an
  edge. A free cell costs one drop, another side's cell two; the side's own
  cell is not a claim.
- **Ink.** A tank of five drops, full as the round opens, one drop back a
  second. It is the server's count, worked out from what the seat spent on
  the round's clock; no frame carries it in.
- **A cut.** A side's cells stay in one piece. When a claim leaves a side in
  several, it keeps the largest (a tie: the piece holding the lowest cell
  index) and every other piece goes to the side that cut. A lost piece always
  touches the claimed cell, so the cutter stays in one piece and nothing
  cascades.
- **Wiped out.** A side with no cell claims any free cell, or any cell at all
  when none is free, at the usual price.
- **The bell.** Forty-five seconds on the round's clock. A claim arriving
  after it is refused, and the count at the bell is the result.
- **The pay.** A side's cells over the best side's, of `MOST_A_ROUND_PAYS`:
  Lights' rule (`core/lights/hits-pay.ts`) and its `count` verdict, reused or
  renamed for both as step 1 finds cleaner. No clock share, the window being
  the round. In teams the side `answersAsOne` (`core/team/team-score.ts`), so
  a team is paid its share once whatever its size.
- **Who plays.** Nobody judges, so a seated console plays. A duel is two
  sides on the smallest board, watched from every other seat. A seat arriving
  mid-round waits for the next, as everywhere.

## The clock and the load — Lights' answers, kept

- **No timestamp from a client.** A claim is applied to the board as it
  stands when it arrives, and one that no longer holds — not adjacent, not
  enough ink, after the bell — is dropped without an error: the next snapshot
  is the answer. Two seats after one free cell: the first arrival has it, and
  the second takes it back for two drops if it has them.
- **The window sits on the round's clock** (`lights-round.ts:59-76`), so
  `host.pause` holds the bell and the ink together, and a claim under a pause
  is refused `room_paused` before dispatch (`socket-handler.ts:543`).
- **The board goes out whole, on Lights' tick.** A claim changes the state
  without a broadcast and arms the `publish` deadline (`registerLightsTap`,
  `publishDueAt`, `LIGHTS_PUBLISH_TICK_MS`, 250 ms). 216 cells travel as one
  short string, a character a cell. Never a delta: `game-catalogue.md`, _One
  snapshot per change_, keeps that for the drawing game alone.
- **A press answers on its own screen at once.** The cell is drawn as pending
  and the drop spent locally; the next snapshot confirms it or takes it back.
  `lights-board.tsx:118-155` is the pattern (`ahead`, `RESYNC_MS`).

## The shape, as decided

- Kind `territory`, strings under `territory.*` in the three locales.
- A mode of its own, `claim`, the only one it offers, and a frame of its own,
  `territory.claim { roundId, cell }`, in the player union and in
  `FLOOR_MESSAGE_TYPES` beside `lights.tap` (`client-message.ts:444`).
- Settings arm `{ kind: 'territory' }`, no option. The bell, the tank, the
  refill and the two prices are constants in `packages/core/src/territory/`.
- `round.content` is the same for every role, nothing being hidden:
  `{ kind, columns, rows, cells, sides, opensAt, closesAt }` — `cells` one
  owner a cell (a side's index, or free), `sides` each side's seats or team
  with its count. The player's view adds its own tank, `{ drops, at }`, read
  forward on the synced clock.
- Core, `packages/core/src/territory/`: the deal (board size, homes), the
  claim's outcome (adjacency, price, the cut), the ink, the pay. Its
  capabilities (`room/game-capabilities.ts`): no judge, `playsDuels`, a
  clocked window (`clockRaces`, `room/spaced-cycle.ts`).
- Server, `apps/server/src/domain/round/territory-round.ts` on the model of
  `lights-round.ts`, with its entries in `round-conductor.ts`,
  `round-service.ts`, `room-deadlines.ts`, `room-view.ts` and
  `socket-handler.ts`.
- **A cell is drawn as its side's pawn: colour and head.** Eight sides at
  most never share one of the twelve colours (`PAWN_COLOUR_COUNT`,
  `protocol/src/team.ts:15`); the head keeps colour from being the only
  signal. The colour
  reaches a cell as `--pawn` or `--team`, the way `pawn.tsx:131` sets it. No
  new colour token.

## Step 0 — mock-ups first (one session)

Adrien, 03/12/2026: « Avant d'implémenter, je veux des maquettes et des
exemples d'à quoi ressemblera le jeu. » `/impeccable`, the proposals on a
served index page (`ui-proposals-index`): a seat at 390 pixels mid-round, a
cut as it happens, the wall at 8 sides and at 4 teams of 6, the reveal. A
short played example (a few frames of one round) beside them. Nothing is
implemented until he has picked.

## Step 1 — the trial switch, the rules and the server (one session)

1. **The trial switch**, reused by every later game of the catalogue's list.
   - `trialGames` beside `shelvedGames` (`packages/protocol/src/game.ts:87`):
     kinds that are served and drawn, with no card, no front door and no
     place in any other ready-made line-up.
   - A Worker variable, `TRIAL_GAMES`, `"true"` on staging alone
     (`apps/server/wrangler.jsonc:105`, `apps/server/src/env.ts`), as
     `INDEXABLE` is. Both Workers are built by one config, so the switch is
     read at run time and never at build time.
   - With the switch off the server refuses a trial kind wherever one can
     arrive: the create-room request (`http.ts:41-48`, today the only guard)
     and `host.updateSettings`, in `settings.game` and in `lineUp` (today any
     kind passes, `room.ts:328`).
   - The browser learns it from the server: one boolean on the health
     response (`http.ts:161-167`), which the app already reads.
   - One ready-made line-up, `trial` — _Banc d'essai_ — holding every trial
     game and nothing else (`core/room/ready-made-line-ups.ts`), listed on
     the home page and in the console only when the server says so.
   - **Promoting a game is one commit**: out of `trialGames`, into
     `shelvedGames` and `shelfCards`, with its card, its front door, its
     place in the ready-made evenings, `CLAUDE.md` and the glossary. **A game
     that did not work is deleted** — code, strings, tests and docs. When
     `trialGames` is empty the line-up, the variable and the list go too.
2. Protocol: the kind, the mode, the frame, the content arm,
   `PROTOCOL_VERSION`.
3. Core rules and their tests: the deal at 2, 6, 12 and 24 seats and in
   teams; a claim's price and each refusal; the ink across a pause; a cut, a
   tie between two pieces, a side wiped out and back; the pay.
4. Server: dealt by a settings frame, claims applied on arrival, the board on
   the tick, the bell on the round's deadline, paid at the close.
   `territory-game.test.ts` on the socket harness, every guard seen red once.

— cut here: the game is served on staging and drawn nowhere —

## Step 2 — the screens (one session)

Starts with `/impeccable`, the proposals on an index page
(`ui-proposals-index`).

- **A seat**: the board, the tank of five drops, its own count and place, the
  bell. An answering screen, so it never scrolls. Its own cells read first; a
  pending claim, a claim taken back and a refused press each show. One Tab
  stop, the arrows walk the cells, Enter or Space claims, every cell named
  for a screen reader.
- **The wall and an unseated console**: the board at full height, one bar a
  side racing beside it. The wall never scrolls, and 24 sides fold as
  `screen-roles` says.
- **A seated console**: the seat's board under the console's header
  (`features/host/room-stage.tsx:232-253`).
- **The reveal**: the board as the bell left it, the sides counted largest
  first, each share paid.
- Every move filmed, in and out (`docs/browser-driving.md`, _Filming a
  motion_): a cell taken, a piece cut off turning over from the cut outward,
  the tank refilling, the count at the reveal.
- Seen muted, in both palettes, at 390 pixels and on a wall, at 2 seats and
  at 24 with long names, in the three locales. `choice-fits.spec.ts` and
  `strip-rows.spec.ts` take the new screen.
- _Banc d'essai_ lists the game: it is playable on staging from the home
  page.

— cut here: Adrien can play it with friends on staging —

## Step 3 — the duel, teams and the docs (one session)

- The duel watched from every other seat (`WatchedDuel`,
  `player-round-stage.tsx:917`); teams seen at 24 seats, in two and in six.
- `docs/realtime-protocol.md` (the frame's row, the board on a tick, the ink
  as the server's), the glossary, the catalogue row, this file's _as built_.
- Not on the shelf and not in `CLAUDE.md`'s list of games: that is the
  promotion, and it waits for Adrien's word after the evening.

## What the evening should settle

The numbers — 45 seconds, five drops, a drop a second, two for a neighbour's
cell — whether a cut reads at a glance or needs saying, and whether four teams
of six on 216 cells is a game or only a brawl, and whether eight is the
right cap on sides. Each is a constant or
one rule. None becomes a setting until an evening asks for the choice.

## How to tell it is done

On staging, _Banc d'essai_ opens a room from the home page; eight phones and
a wall play three rounds of Territory with no cell differing between two
screens after the bell; a paused round resumes with its ink where it was; and
production's home page shows neither the line-up nor the game.

<!-- cspell:locale en,en-GB,fr -->
