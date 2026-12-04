# 83 — To scale

**Done** 04/12/2026 — three steps, all landed the same day, on trial. The third of the trial games
kept after the mock-ups (Adrien, 03/12/2026).

_À l'échelle_: two silhouettes stand side by side, the reference at its own
size and the other at the wrong one; every seat resizes the second until it
is to scale with the first, paid by how close its ratio lands. The rule on
screen: « Redonne au dessin sa vraie taille à côté de l'autre : plus tu es
près, plus tu gagnes. » A giraffe beside a person, the Eiffel tower beside
the Statue of Liberty: one sentence a child and a grandparent both read.

The direction is the mock-ups in `C:/git/wt-territory/.mockups/`, `scale-*`,
`scale.css`, `scale.js` (git-excluded; served by
`python -m http.server 4780 --bind 127.0.0.1` from that folder).

## Shape

- **Its own kind while on trial**, `scale` in `gameKinds` and `trialGames`,
  translation prefix `scale.*`. The catalogue files it as a format of the
  estimate; it becomes one (`cardOf`, as _Plus ou moins_ did in stage 75)
  only when promoted, because a format shows on the estimate's front door,
  which is production's.
- **Shades is the template**, not the estimate: one answer a seat, sent once,
  leaned while it moves, graded on arrival, the round closing early once
  every seat has sent. The answer mode is `size`, the answer
  `{ kind: 'size', ratio }`, the verdict `{ kind: 'size', ratio }`.
- **What a seat sends is a ratio, never metres.** The screen draws both
  figures cropped to their drawn box and sends the target's drawn height over
  the reference's. The server holds the true ratio, computed from each
  figure's real size and box; nothing on a player frame states either before
  the reveal (rule 1). Every round opens with both figures the same height,
  and no pair is dealt closer to 1 than `MIN_SCALE_PAIR_RATIO`, so standing
  still pays nothing and the start says nothing.
- **The figures** are the 71 hand-drawn silhouettes the quiz already serves
  (`apps/server/scripts/silhouette-drawings/`) minus the characters, which
  have no size, plus a handful of references drawn for this game — a person,
  a bus, a door, a car. Each carries its real size, whether that size is a
  height or a length, and its drawn box, measured once by a script in a real
  browser (`getBBox`) and stored in a bank beside the drawings. A pair is two
  figures whose drawn heights are within `MAX_SCALE_PAIR_RATIO` of each
  other, so neither is ever a few pixels tall.

## Rules

Opening guesses, every number a named constant in `core/scale/`.

- **The pay**: `MOST_A_ROUND_PAYS` on the truth, falling with the logarithm
  of the miss to nothing at `ZERO_PAY_SIZE_RATIO` (2) either way; within
  `SPOT_ON_SIZE_RATIO` (1.03) the answer is perfect and the clock settles
  near-ties as everywhere (`clockedPay`). Unlike the estimate, the clock
  pays: resizing by eye is a skill, not a guess.
- **The control**: a handle on the figure's top, a pinch on a touch screen,
  the arrow keys elsewhere — a react-aria slider on a logarithmic scale from
  `1 / MAX_SCALE_ANSWER_RATIO` to `MAX_SCALE_ANSWER_RATIO`. The view zooms
  so the taller of the two always fits the stage.
- **The clock**: twenty seconds by default, the round closing early once
  every seat has sent; a seat that never sent is paid on its lean.
- **Duels** work unchanged. **The pause** holds the clock.

## Steps

1. **The bank** — the reference drawings, the measuring script, the bank of
   figures with real sizes and boxes, the pair deal and the pay in
   `core/scale/` with tests.
   **Done 04/12/2026.** 48 figures in
   `apps/server/src/infrastructure/scale/scale-figures.json`: 44 of the
   quiz's drawings (the characters and the drawings with a ground or a
   second figure taller than the first left out) and four references in
   `apps/server/scripts/scale-drawings/`, copied beside the silhouettes by
   `scale-references.ts`, which the silhouettes' build calls too. The box is
   measured by `scripts/measure-scale-figures.ts` (`pnpm scale:measure`,
   root, because Playwright is the root's). A figure measured by its length
   is carried to a height through its box (`servedScaleFigures`).
2. **Served** — `scale` in `gameKinds` and `trialGames`, its settings arm
   (`roundDurationMs`), its content (the pair, the true ratio, the sizes
   sent), the `size` mode, answer, lean and verdict, the player frame holding
   the pair and never the ratio until the reveal (a socket test reads it).
   Playable by a settings frame.
   **Done 04/12/2026.** Shades' path end to end: `size` answer and lean
   through `player.answer` / `player.lean`, graded on arrival by
   `gradeSize` (`domain/round/scale-round.ts`), paid by the shell's clocked
   simultaneous pay. The seatless console reads the true ratio; the wall
   and every seat read both figures and nothing else until the reveal,
   which adds the truth, both real sizes and every seat's ratio. A target
   is marked `scale:<id>` in the room's played list and comes round again
   only once every other has. Protocol 85. `scale-game.test.ts` pins the
   pair (person, giraffe); the reveal guard seen red under mutation.
3. **The screens** — `/impeccable` first, the mock-ups as the direction: the
   seat's stage with its handle, the sent card and the reveal card; the
   wall's stage with the target shown not to scale and the seats who sent;
   the reveal, every seat's figure ghosted at the size it gave and its pawn
   on a ruler; the console. Filmed, checked full at phone width. Pushed, so
   _Banc d'essai_ plays it on staging.
   **Done 04/12/2026.** `ScaleFigures` draws a pair on one ground, the
   reference's drawn height the unit (`--ref-h`), fit so the tallest figure
   or the widest pair binds first; `ScaleHandle` is a vertical react-aria
   slider over the log of the ratio. The seat (`ScaleSeat`) opens at ratio
   1, leans every move and crossfades its press into a _Validé_ card with
   the count; a seated console plays the same. The wall and a seatless
   console show both figures each on a card, not to scale
   (`ScaleFigureCard`, fit by whichever side runs out first — a crab is
   wide), beside the seats who sent (`ScaleTable`). The reveal
   (`ScaleReveal`) ghosts every seat's size in its pawn's colour behind the
   true figure and its dashed height, the pay list beside it; past twelve
   seats the list takes two columns of one line each, so 24 stand on the
   wall. A seat's own outcome (`ScaleOutcome`) shows its ghost, the miss in
   words and both sizes. Checked at 2, 8 and 24 seats with long names at
   phone width and on the console; the send and the reveal filmed.
   **Found on the first reveal**: a figure measured by its length is
   carried to a height through its box, and a cartoon pose breaks that —
   the T-rex came out 10.8 m tall, the whale 17.5 m. The T-rex, whale,
   shark and squirrel are now banked by height.

Then it waits for Adrien's evening with friends; promotion to production is
his word alone (`game-catalogue.md`, how a game is promoted or deleted).

## How to tell it is done

- On staging, _Banc d'essai_ deals it; a frame naming `scale` is refused on
  production.
- A live round's player frames hold both drawings and no ratio; the reveal
  holds the truth and every seat's ratio.
- A seat that leaves the figure as dealt is paid nothing.

<!-- cspell:locale en,en-GB,fr -->
