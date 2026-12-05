# 85 — Pairs brawl

**Done** 05/12/2026, on trial. The last of the five trial games
kept after the mock-ups (Adrien, 03/12/2026).

_Paires en mêlée_: one board of face-down cards every screen shows, every
seat turning cards at once; two alike are the pair of whoever turned them.
The rule on screen: « Retourne deux cartes : si elles sont pareilles, la
paire est à toi. Tout le monde joue en même temps. »

The direction is the mock-ups in `C:/git/wt-territory/.mockups/`,
`pairs-*`, `pairs.css`, `pairs.js` (git-excluded; served by
`python -m http.server 4780 --bind 127.0.0.1` from that folder).

## What it owes the shell: the cap's warning

The catalogue (_Games that act on each other_) holds that a game capped
below `MAX_PLAYERS_PER_ROOM` says so where it is chosen and again when the
room has outgrown it, before a round opens and never during one, and that
the first capped game builds it. Pairs is that game, and Trails, built just
before it, already plays in waves of eight with no warning: the second case
is there, so the shape is measured against two.

- **`seatCap` on the game's capabilities**, `null` for every game that seats
  the room, eight for `pairsbrawl` and `trails`. Built as `seatCapOf(kind)` beside the
  waves rather than on the capabilities: the waves are what it counts. What it means is one rule for
  both: a board holds `seatCap` seats, and a room of more plays in **waves**
  (`boardWavesOf`, `core/room/board-waves.ts`, hoisted from Trails), a round
  each in turn, the others watching on their own screen.
- **Where it is said**: a tag on the game's row of the running order and of
  the line-up rows the console lists (« 8 au plus »), and, once the room
  holds more seats than the cap, a line on the card naming the next round
  and on the lobby's start — « 8 au plus par manche : 3 tablées, chacun son
  tour ». Never inside a round: the board names its wave there.

## The round

- **Its own kind while on trial**, `pairsbrawl` in `gameKinds` and
  `trialGames` (`pairs` is Plus ou moins's answer mode), translation prefix
  `pairsbrawl.*`, answer mode `flip`, a frame of its own,
  `pairsbrawl.flip`, carrying the round and a card index and nothing else.
- **A card shown is one seat's.** A press on a card face down and free
  shows it to every screen, held by that seat. A card held by another seat,
  or already won, takes no press: an outcome, never an error — the seat's
  screen reads who holds it from the next snapshot.
- **A first card turns back after three seconds** (`PAIRS_HOLD_MS`) unless
  its seat turns a second; nobody keeps a card to block the others.
- **Two alike** are the seat's pair at once; two unlike stay shown
  `PAIRS_MISS_MS` (900 ms) for the table to see, the seat taking no press
  meanwhile, then turn back.
- **Time is the server's.** Every shown card carries the server time it
  turns back, so a screen turns it on its own clock estimate and no frame is
  sent when one does. The server reads it lazily on the next press.
- **The faces are the answer.** A face-down card travels with no picture:
  only cards shown at the snapshot's time, and pairs won, carry theirs.
  Nothing stops a screen remembering every face it was shown, which is the
  game.
- **The board grows with the seats**: ten pairs for one or two, twelve for
  three or four, fourteen for five or six, sixteen from seven — four rows on
  the wall, four columns on a phone.
- **The end**: the last pair, or `PAIRS_MAX_MS` (two minutes) with pairs
  left. The last pair holds the board `PAIRS_END_HOLD_MS` before the reveal.
- **Paid as Lights pays**: the `count` verdict, a seat's pairs over the
  round's best. The clock pays nothing; the race for a card already is.
- **A duel** puts two seats on the board and nobody else; **waves past
  eight**, six rounds by default, which two and three waves both divide.
- **Published on a short tick** after a press (`PAIRS_PUBLISH_TICK_MS`,
  40 ms), as Lights and Trails publish, so eight hands are one snapshot.

## Steps

1. **The engine** — `core/pairs/`: the deal, the board size, a press on a
   board at a time (shown, pair, miss, refused), the faces a view may carry;
   the waves hoisted to `core/room/board-waves.ts`, `seatCap` on the
   capabilities. With tests.
2. **Served** — the kind, settings arm, content and views, the `flip` mode,
   `pairs.flip`, the publish tick, the round's end at its last pair, the
   pay. A socket test plays a round to its reveal and checks no face-down
   picture reaches a seat. Playable by a settings frame.
3. **The screens** — `/impeccable` first, the mock-ups as the direction: one
   board every screen shares, the seat's cards to press and its line of what
   happened, the hold bar, the wall's roster of pairs, the reveal; the cap's
   warning on the running order, the next-round card and the lobby. Filmed,
   checked at 2, 8 and 24 seats with long names at phone width. Pushed, so
   _Banc d'essai_ plays it on staging.

## What landed

All three steps, in one push. The board is one component every screen draws
(`presentation/components/pairs-board.tsx`), sixteen pictures drawn as SVG
(`pairs-picture.tsx`); a seat's cards are square so sixteen pairs fit a
phone in four columns. A card turning back keeps the last face the screen
saw through the turn, because the snapshot saying it is down no longer
carries it — filmed, it went blank half-way before. Checked at 2, 8 and 24
seats (the wall naming « Tablée 1 sur 3 », a seat off the board watching);
the console's board keeps `clamp(12rem, 40dvh, 26rem)` of height beside a
wall. The socket test mocks the hold at 400 ms and the miss at 150, above the
40 ms publish tick.

Then it waits for Adrien's evening with friends; promotion to production is
his word alone (`game-catalogue.md`, how a game is promoted or deleted).

## How to tell it is done

- On staging, _Banc d'essai_ deals it; a frame naming `pairsbrawl` is refused on
  production.
- Two seats pressing the same card: the first to arrive shows it, the other
  is told who holds it.
- A seat's view never carries the picture of a card face down.
- A room of twelve is told before the round that eight play at a time.

<!-- cspell:locale en,en-GB,fr -->
