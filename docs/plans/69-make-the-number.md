# 69 — Make the number

Six number tiles and a target are dealt to every screen. Each seat builds a
calculation from the tiles, one operation at a time, and the server checks it.
The nearest to the target wins, an exact hit is the only perfect answer and the
clock settles exact ties. The reveal shows every seat's calculation beside the
shortest one the draw allowed — _it was there_ — which is the moment the table
argues.

The nineteenth game, **everyone at once**, the numbers twin of
[67](67-longest-word.md): a draw dealt to every screen, many submissions a seat
with the best kept, every seat's result public and its working hidden until
the reveal. Kind `makenumber`, translation prefix `makenumber.*`, answer mode
`calculation`. _Le compte est bon_ in French, _Make the number_ in English.
Not `countdown`: that word is a room phase here.

## Rules, as settled

- **The tiles**: six drawn without replacement from a bag of twenty-four — 1 to
  10 twice each, then 25, 50, 75 and 100 once. They are not the answer and
  travel to every screen.
- **The target**: 101 to 999, uniform. 100 is left out because a 100 tile
  would make it a round with nothing to do.
- **The draw keeps only targets the tiles reach exactly**, and only targets
  that need at least three tiles. A draw with no exact solution would turn the
  reveal's _it was there_ into _nobody could_, which is the duller round; and a
  target one operation away is over before the table has read it. Redrawn until
  both hold, giving up after 500 draws as `no_content_available`.
- **A calculation** is one to five steps, each `{ left, operator, right }`
  over `+ − × ÷`. An operand is an index into the values so far: 0–5 are the
  tiles, 6 onward the results of the steps before, in order. Each value is used
  at most once, every result is a whole number above zero — a subtraction that
  reaches zero or below, or a division that leaves a remainder, is refused. The
  calculation's **value** is its last step's result. A refusal costs nothing.
- **Built by tapping, never typed**: tap a tile, an operator, a tile, and the
  two tiles merge into their result, which is a tile like the others. It is how
  the game is played on television, it reads on every device, and it makes an
  invalid step unreachable on a screen: the server's refusal only meets a
  forged frame.
- **The seat's calculation** is its nearest to the target; a later one at the
  same distance does not replace it.
- **The pay**: an exact hit is perfect and races for the clock's tenth, timed
  when it was sent. A miss of `d` keeps `(10 − d) / 10` of the answer's nine
  tenths — 1 away pays 81 printed points, 3 away 63, 9 away 9 — and 10 or more
  away pays nothing. Six tiles reach within ten of almost any target, so the
  spread lives in the last few units, where being close is the skill.
- **No level**: the content is a draw, as on the swatch and the longest word.
- **`roundDurationMs`** 30–120 s, **60 s by default**: building on a phone takes
  longer than typing a word. The round closes on the clock or when every
  stamped seat holds an exact hit.
- **During the round** every view carries the tiles, the target and each seat's
  best **value** — never its calculation. _812_ on the wall is the pressure the
  game wants; the steps would be a copy.
- **The reveal** carries every seat's calculation and one shortest exact
  solution, fewest steps first.
- **Duels**: yes.

## The solver

Dynamic programming over the 63 non-empty subsets of the six tiles: each subset
maps every value it reaches to one way of reaching it, built by combining the
maps of two disjoint subsets that partition it. Subsets are walked by size, so
the first subset holding the target gives a fewest-tiles solution. It answers
both questions the draw asks — is the target exact, and does it need three
tiles — and the reveal's solution, in one pass.

## Steps

1. **Served.** `@melee/core/makenumber/` — the draw, the solver, the
   calculation check and the pay, with tests; protocol arms, the round builder
   and grader, the views, `GAME_NOTES`, the socket suite (no seat's
   calculation on another's frame before the reveal, a tile used twice
   refused, a nearer calculation replacing a farther one and an equal one not,
   the early close timed at the exact hit). `makenumber` in `gameKinds`, not
   `shelvedGames`.

   **Done** 13/11/2026. `makenumber` is in `gameKinds`, not `shelvedGames`:
   `roundDurationMs` 30–120 s (60), eight rounds by default, the reveal held
   for the host. The answer mode is `calculation`; `player.answer` carries
   `{ kind: 'calculation', steps }`, one to five `{ left, operator, right }`,
   `operator` one of `add`, `subtract`, `multiply`, `divide`, an operand
   0–9 (`protocol/make-number.ts`). **Core** `@melee/core/makenumber/`:
   `tile-draw` (`TILE_BAG`, `drawNumbers`), `shortest-solution` (the subset
   DP, each subset a `Map` of value to its first way, merged from the
   partitions that hold the subset's lowest tile so each pair is met once,
   the larger operand first for `−` and `÷`; a tile that is the target is a
   solution of no step), `playable-draw` (`drawPlayableNumbers`, injectable
   drawer, `FEWEST_TILES_A_SOLUTION_USES` 3, `MOST_DRAW_ATTEMPTS` 500),
   `calculation-check` (`combined`, `calculationValue`) and
   `calculation-pay` (`pointsForCalculation`, `isExactHit`,
   `MISS_THAT_PAYS_NOTHING` 10), each with a test. **Timing** on Node, this
   machine, over 300 draws: a solve 1.6 ms on average (it stops at the first
   subset holding the target), 24 ms at worst — a target no subset reaches,
   which walks all 63; 93 % of raw draws are exact; a playable draw 1.8 ms
   on average, 1.07 attempts, 14 ms at worst. The shortest solution took 3
   tiles 15 times, 4 tiles 75, 5 tiles 146 and 6 tiles 64. **The refusal**
   is one code, `invalid_calculation` (an operand out of reach or used twice,
   a subtraction to zero, a remainder), free. **The verdict** `calculation`
   is `{ value, distance }`, and — unlike 67's — it is sent to its own seat
   during the round, since the value and the target are on every screen
   already. `raisesVerdict` takes a nearer distance, ten away or more
   included, and `bank` re-stamps `scoredAfterMs` on it as on 67
   (`isPaidOnItsBest`, letters or calculation), so the clock reads the
   seat's nearest; an equal distance replaces nothing. `calculation` joins
   the retry gate, `isFinal` holds on an exact hit — a further calculation
   is `already_buzzed`, and the round closes once every stamped seat holds
   one. **Views**: every screen reads `tiles`, `target` and `values` (each
   seat's nearest value), the reader its own `yourCalculations` in the order
   sent, the reveal `revealedCalculations` and `solution`; the console reads
   `currentContent.solution` while it holds no seat, `null` seated; the
   wall's arm is bare. The server keeps each seat's accepted calculations
   with their values on the round (`calculations`,
   `domain/round/make-number-round.ts`), and `said` writes the kept one out
   as `75 + 25 = 100, 100 × 7 = 700` for the console's list. The conductor
   calls core's `drawPlayableNumbers` directly — no bank, nothing to
   `playedContentIds`. The game app compiles with the dictionary keys
   (`makenumber.name`, `play`, `tagline`, `scoring`, `home.description`,
   `host.answerMode.calculation`, `error.invalid_calculation`, both
   locales), `CLOCK_PAID_SCORING`, the line-up entry name (seconds), the
   `Calculator` icon and a provisional spine `oklch(43% 0.11 88)`, in the
   gap between the reflex's hue (75) and the timeline's (100) — step 2 may
   move it. No `PROTOCOL_VERSION` bump: every change is a new arm.
   `make-number-game.test.ts` (six tests, each mutation seen red) deals
   `75 25 7 3 10 10` → 703 through the real solver and covers the leak over
   a seated console, four refusals at no cost, a nearer calculation
   replacing a farther one and an equal one not, the pay order, and the
   early close timed at the exact hit. **Settled after**: `makenumber` joins
   `estimate` and `higherlower` in the `numbers` family of `spaced-cycle.ts`,
   because two rounds of figures back to back read as one game played twice;
   and **the calculation left on a seat's screen counts at the close**, as
   67's row does (`ddfdf70a`) — a seat that merged its way to 703 and ran out
   of clock before the send press would otherwise lose a round it won. That lean
   arm is step 2's, built with the seat.

2. **On the shelf.** `/impeccable` first, an example page per direction behind
   one link: the tiles, the operators and the merge on a seat, the wall's
   target with every seat's value, the reveal with the solution. Then screens,
   setup, spine, dictionaries, `shelvedGames`, catalogue and `CLAUDE.md` rows;
   seen muted at full seats, the draw's entry and a merge filmed.

   **First half done** 13/11/2026 — the seat, its reveal, the lean and the
   shelf. **The
   lean**: `player.lean` takes `{ kind: 'calculation', steps }`
   (`calculationAnswerSchema`, shared with `player.answer`); `leanCalculation`
   in `round-service.ts` keeps it while the seat holds no exact hit, refuses a
   calculation the tiles cannot make `invalid_calculation`, and
   `takeUnsentLeans` banks it at the close when nearer than what was sent —
   `isUnsent`, no speed; an equal one replaces nothing. **Core**
   `makenumber/rack.ts` is the rack the seat builds (`openedRack`,
   `mergedRack` — `null` where the rule refuses, which is what dims a tile —
   `undoneRack`, `rackPlaces`, `rackLines`, `calculationAt`, renumbering the
   merges behind one made tile for the wire, `nearestMadePlace`);
   `calculation-check.ts` gained `OPERATOR_SIGNS` (the server's writer reads
   it now) and `calculationLines`. **The seat**
   `features/player/make-number-answer.tsx`: A's look reordered as Adrien
   asked — the target card (the sends listed by value, the kept one marked
   _à 3_ / _Le compte est bon !_), then the calculation so far and the figure
   it reaches, then the rack and the operators together, then undo, start
   over and the send press. A merge auto-lifts its result; the first tile's
   `.ghost` slides onto the second (`--ghost-from` read off the places'
   columns and rows) and the result's face fuses (`number-tile-fuses`); a
   face is keyed by its source, so an undo sets the tiles back on
   `page-enter`. `presentation/components/number-tile.{tsx,sass}` is the
   tile face for the wall to reuse (`NumberTile`, `.number-tile`, `[data-made]`
   with its printed `.made-mark`, `[data-empty]` the socket,
   `--tile-font-size`). **The reveal** `make-number-revealed.tsx`: B's sheets,
   the seat's kept calculation and _Le plus court, pour 703_, a line a step,
   one column under 30rem. **Shelf**: `shelvedGames`, 45/60/90 s in the setup,
   the document head, the spine `oklch(36% 0.085 200)` with
   `--spine-edge-makenumber` `oklch(23% 0.06 200)`, Grand mix bare.
   **Browser**, muted, a console at 1280×800 and seats at 390×844, 360×640
   and 1280×800 (`.playwright-mcp/make-number-run.mjs`): a merge, its undo,
   the dimmed tiles, a far send then a nearer one replacing it on the
   console's values and an as-near one not; the clock run out with an exact
   count unsent on one seat (paid 90, `isUnsent`, no speed), a 1-off unsent
   on another (81) and a far one on the third (0); no answering screen
   scrolls or overflows at the three sizes nor at 844×390; the merge filmed
   (`mn-merge-film.png`): the ghost slides 60–200 ms, the result fuses.
   **Settled**: Grand mix at 60 entries owed the blind test's 20 a gap of 3,
   a third of the evening exactly, and an exhaustive search found no order
   spacing every game. The blind test on every decade at once left (59
   entries, 19 blind tests), and `spacedCycle` now backs out of a dead end
   instead of dealing nearest-first, which the nearest-first deal never
   found at 59.

   **Done** 13/11/2026 — the wall, the unseated console and their reveal.
   **During the round** the card deals the six tiles (`NumberTile`, one
   after the other) and `make-number-ladder.tsx` stands B's ruler under it:
   the target on the spine at the head, a rung per unit off with the seats
   under it on the left and over it on the right, ten away or more at the
   far end, the exact ones stamped beside the target, and the seats that
   sent nothing waiting under the ruler; a rung's share of the height grows
   with its crowd (`--ladder-rows`, eased), and an empty band too short for
   the floor drops its figure. Each side of a rung is a group measured by
   `useGroupBoxes` and fitted by `chipFit` (`helpers/make-number-ladder.ts`):
   one line or stacked, then a name cut to its first whole words, then
   initials, then the pawn, never under `--text-xs`. The ruler stays the
   ladder B drew — the distance running down on every shape, under on the
   left and over on the right — so a portrait wall needs nothing of its
   own: it has the height to stack. `usePiecesTravel` slides a pin to its
   new rung as a value comes nearer. Beside a wall the host's card grows to
   46rem and shows the draw's shortest calculation under the ruler
   (`MakeNumberShortest`, from `currentContent.solution`, only where
   `isRosterBeside`). **The reveal** writes that calculation out a line a
   step, then `make-number-ranking.tsx` ranks every seat's kept
   calculation, nearest first and the clock settling a tie, with its value,
   distance and pay, an unsent one marked as left unsent. `rankingFold`
   (`helpers/ranking-fold.ts`) packs the rows into the height the panel
   hands it: the nearest keep their calculation on a line or two under the
   name, the furthest fold to one line, two columns filled top to bottom
   where that keeps more (never at 9:16), a name cut to whole words or
   initials by the room left (`nameWithin`), the distance dropped first in
   a narrow column. The wall hands the ranking a share of the height rather
   than its content's (`wall-page.sass`, beside swatch's). On the console
   beside a wall it scrolls in its card, every row full.
   **Seen** muted (`.playwright-mcp/mn-wall-run.mjs`, `mn-probe.mjs`) on a
   build served by `vite preview` — the dev server kept reloading under
   another session's edits — 22 raw seats with long names and two phones, a
   wall paired by host token beside the unseated console at 1440×900: the
   wall at 1440×900, 1280×720, 1366×600, 768×1024, 1080×1920 and 844×390
   never scrolls, no chip falls outside its rung, no word is cut, and no
   calculation is in the wall's text before the reveal; the reveal at the
   same six shapes never scrolls, no row leaves its box and no name or
   calculation is cut — 15 calculations kept at 1440×900, 9 at 1280×720, 6
   at 1366×600, 4 at 768×1024, 10 at 1080×1920, none at 844×390 (two
   columns of names and values). Filmed: the tiles dealing in
   (`mn2-wall-film-deal.png`), a pin travelling from eight under to one over
   (`…-pin-moves.png`), the reveal entering and leaving
   (`…-reveal-enters.png`, `…-reveal-leaves.png`). The seated console at
   1280×800 plays a merge and a send from the seat's rack with no scroll.
   **Revised** 15/11/2026, after Adrien read an empty ruler through a round
   and took it for a results screen shown early: a seat that merged and never
   pressed _Send_ stayed _Nothing sent yet_ until the reveal, because
   `values` read the sent calculations alone while the close paid the lean.
   `values` now holds the nearer of the two (`heldValueOf`), and a lean that
   moves it is broadcast, so a pin lands on the first merge and follows the
   rack. Until the first pin, a line under the ruler says what it waits for
   (`makenumber.ladder.empty`, folding away as the first pin lands), the
   waiting row lends the empty rows its height to keep every name, the ticks
   fade away from the ruler so the empty rungs read as a scale rather than a
   table's rows, and the target's plate is wider. Seen muted at 1920×1080
   and 1024×768, both palettes, 24 seats: empty, half and full, no scroll,
   no chip outside its rung, the first pin filmed entering.
   **Revised** 23/11/2026, after a seat ran out of clock and lost its rack.
   A lean the socket could not write was dropped and never sent again:
   `useLean` (every game that leans, think-alike moved onto it) now holds
   the latest lean in `createLeanSender` until a write takes it, and sends
   the last one again on every socket that reopens (`openings` on the
   connection, counting the reconnections a blink hides from `status`).
   **A grace past the clock**: the tiles stay open
   `MAKE_NUMBER_IN_FLIGHT_GRACE_MS` (500 ms) on the server's own clock after
   every screen reads zero, as petit bac's sheets do, so a merge in the last
   moments lands rather than meeting `wrong_phase`; the arrival stamp
   decides, and the clock's tenth has already run out inside it. Two games
   now carry the same 500 ms; the other leaning games may take it the day a
   loss is seen there. **A bare dealt tile is not leaned**: the rules make a
   calculation one to five steps and a bare tile cannot be sent either, and
   the only bare tile that could ever pay is a 100 against a target of 101
   to 109 the draw did not already exclude. The trophy badge prints on
   `--card-socket` with `--card-ink` (paper in both palettes); it read
   `--track-b`, 1.16:1 in the dark.
   **Redrawn** 23/11/2026, after a table could not tell what was lifted or
   when a sign applied, and called the wall's ladder empty lines. Three
   directions were built as example pages and the one where _the signs come
   out of the tile_ shipped. **The rack**: at rest only the tiles; lifting
   one turns it coral and opens a tray of the four signs between the two
   rows, its notch pointing at the lifted tile; the chosen sign is stamped
   on that tile's corner and the tiles that cannot follow it lie flat, so
   the three states — nothing lifted, signs armed, second tile invited —
   never look alike. **The wall**: the ladder is gone for one row a seat,
   nearest first, the value large and its gap written out (_à 292_ stays
   apart from _à 50_), in one to four columns sized to the screen so 24
   seats fill it without a scroll; seats with no number wait last, and rows
   slide to their new place as values change.

## How to tell it is done

A round in each language: a division with a remainder is refused, a nearer
calculation replaces a farther one and an equal one does not, the wall shows
values and no calculation, and the reveal shows the draw's shortest solution
beside every seat's calculation.
