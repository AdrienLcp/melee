# 81 — Puzzles

**Done** — planned 02/12/2026, cut into four steps 04/12/2026.
Steps 1 to 3 done 04/12/2026: Casse-tête plays on staging. Step 4's pipes,
tiling, one stroke, links and sliding tiles done 05/12/2026: all six puzzles
are dealt, on trial.

_Casse-tête_: solo puzzles everyone solves on their own screen, the same for
all, the fastest paid most. Asked by Adrien on 02/12/2026 — sliding blocks
first, « des briques à décaler dans le sens de leur longueur pour laisser
passer une brique mise en valeur par une porte », and « les variants
pourraient être des casse-tête différents ». A trial game
([game-catalogue.md](../game-catalogue.md), _Games that act on each
other_, the trial switch).

## Rules, as proposed to Adrien and liked

- **One card, the puzzles ticked** like the quiz's rubrics; with several
  ticked, the rounds alternate.
- **Three boards a round**, easy to hard, the same for every seat. One board
  takes one seat fifteen seconds and another three minutes: with three, every
  seat clears one and the fast stay busy. The three share the round's
  hundred, and the clock settles two full clears as it does everywhere.
- **At the bell** the board in hand is paid by the way covered: the solver's
  distance to solved, at the deal and at the bell. Never shown while the
  round runs — a distance that moves with every try is a compass.
- **The wall** shows which board each seat is on and never a board, a board
  being the solution. A duel is the exception: both boards live, the room
  watching.
- **The reveal** replays the last board's shortest way, as _Le compte est
  bon_ writes its own.
- **Dealt and solved by the server**, with no bank: a generator and a solver
  in core for each puzzle, its difficulty the length of its shortest
  solution.

## The puzzles, in order

1. **Sliding blocks** — a block moves along its length only; bring the marked
   one to the door. A look of our own: bricks and a door.
2. **Pipes** — a press turns a tile, until every tile is joined to the
   source.
3. **Tiling** — drag the pieces until the shape is filled exactly.
4. **One stroke** — draw the figure without lifting or going over a line
   twice.
5. **Links** — join each pair of dots, no crossing, every cell used.
6. **Sliding tiles** — a flag cut in nine, never a silhouette: one cut in
   nine leaves blank pieces nobody can place.

Left out: sudoku and nonograms, which need a rule known before the round, and
crate pushing, where one wrong push kills the board.

## Open

- **Matchsticks would be one of the card's puzzles.** Proposed to Adrien and
  not answered: ask before folding it in.
- Each puzzle builds its board and its move in a directory of its own. What
  they share was named with pipes, the second one — see step 4.

## Steps

Sliding blocks first, played end to end, before any second puzzle: a card
with one puzzle on staging is what Adrien's evening tests, and the second
puzzle is what names the shape they share.

1. **Sliding blocks in core** — the board and the move in
   `@melee/protocol/sliding-blocks`, the rules in
   `core/puzzles/sliding-blocks/`: the legal slides, the solved board, the
   solver (every board's distance to solved over the deal's whole reach, and
   the shortest way), the generator dealing a board at each of the three
   difficulties, and the way covered at the bell. Pure, tested, seeded; no
   game yet. Measured: a deal at each difficulty within a Worker's budget.
   **Done 04/12/2026.** A board is its blocks, the first the marked one,
   the door cut into the third row's right edge; a move is a block and how
   far it slides, any distance one move. The solver packs a board into one
   number, three bits a block, and walks it in a typed-array hash table: a
   `Map` keyed by numbers past 31 bits boxed every key. `reachOf` walks
   every board the deal reaches, then back from every solved one, and gives
   up past `SLIDING_BLOCKS_MOST_REACHED` (5 000). A random draw is almost
   always a few moves from solved, so `dealSlidingBoard` **climbs**: one
   block added, removed or moved at a time, keeping any change that leaves
   the reach's farthest board no nearer, and deals a board of the reach at
   the difficulty's distance. Opening ranges 4–6, 8–12 and 14–22 moves.
   Measured over 80 hard deals: 130 ms at the median, 0.6 s at p90, 1.4 s at
   worst, against 4 s and 10 s before the cap and the climb; easy and
   medium stay under 0.4 s. **For step 2**: a hard deal can stall the room
   for a second, so the round opens on the easy board and deals the other
   two after its frame is sent, while every seat plays the first — the seat
   applying its own slides, the server checking them.
2. **The card served** — `puzzles` in `gameKinds` and `trialGames`, the
   puzzles ticked on its arm of `settings.game` (sliding blocks alone for
   now), three boards dealt a round, the slide as a player frame the server
   checks and applies, the next board dealt on a clear, the bell paying the
   board in hand by its way covered, the round's hundred shared 20/30/50 and
   the clock settling full clears. The player frame carries the seat's own
   boards and never the shortest way; the wall's carries which board each
   seat is on and never a board. Playable by a settings frame.
   **Done 04/12/2026**, committed on branch `puzzles-served` and pushed with
   step 3. Its own answer mode, `solve`, and the slide its own frame,
   `puzzles.slide` (`board`, `move`), refused `illegal_move` — with a
   snapshot, so the seat's screen drops the slide — when the board does not
   allow it or the seat is on another board. A slide is stored and never
   broadcast; a clear publishes, and ends the round once every seat it waits
   for has cleared all three (`hasEverySeatCleared`). The easy board is dealt
   in `puzzlesContent`, the two others by `dealRemainingBoards` right after
   the opening frame is sent, inside the countdown, each falling back on the
   board before it when no deal is found. A seat absent from `seats` stands
   on the easy board as dealt; `PuzzleRace.board` is `null` while the board
   in hand is as dealt. The verdict is `boards` (`cleared`, `covered`),
   priced by `core/puzzles/boards-pay.ts`; the bell walks each dealt board's
   reach once, for the boards some seat holds. `replay`, the last board and
   its shortest way, is worked out as the round closes. Five rounds of three
   minutes by default (60–300 s), a 500 ms grace for slides in flight.
   **For step 3**: the player frame's `you.board` is the board after every
   slide the server took; the screen applies a slide at once and sends it
   with `you.cleared` as `board`.
3. **The screens** — `/impeccable` first, the mock-ups (`puzzles-*`) as the
   direction: the seat's board, bricks dragged along their length and the
   door; the wall's row of seats and the board each is on; the duel's two
   live boards; the reveal replaying the last board's shortest way; the
   console. Filmed, checked full at phone width. Pushed, so _Banc d'essai_
   plays it on staging.
   **Done 04/12/2026.** One `SlidingBoard` in `presentation/components`
   draws every board — the seat's, the duel's, the replay — and plays the
   seat's: a brick dragged follows the finger inside the range
   `slideRangeOf` gives it and lands on the nearest cell, and each brick is
   also a toggle button slid a cell at a time by the arrows along its
   length. The seat applies a slide at once and keeps every board it stood
   on since taking this one: a server board among them is a frame behind
   its slides in flight and is ignored, any other is a refusal and taken
   back. _Recommencer_ sends every slide undone, last first. A clear plays
   the marked brick out through the door under a card for 1.8 s, then the
   next board deals in brick by brick. The wall and a seatless console list
   a row a seat with its three steps, ranked by boards cleared, a seat done
   with all three printed as a card; a duel shows both live boards. The
   reveal replays the last board by its shortest way, a move every 0.9 s,
   beside each seat's three boards scaled to what the round paid before the
   clock (`boardPaysOf`), so they add up to the figure printed beside them;
   past eight seats the list goes to two columns and its steps lose their
   figures. The seat's reveal lists its three boards the same way. Checked
   at 8 and 24 seats with long names, the phone dragging every move for
   real; the clear, the deal and the reveal filmed. **Not driven**: a duel
   and a seated console's own boards, which reuse the same pieces.
4. **Pipes**, then each puzzle after it, a step each: its board, move,
   generator and solver in a directory of its own, then its screen. Pipes
   names what the puzzles share, and only then.
   **Pipes done 05/12/2026.** A board is a square of tiles, each the sum of
   its openings (one bit a side, clockwise from the top), and a source; a
   move a tile turned a quarter clockwise (`@melee/protocol/pipes`, rules in
   `core/puzzles/pipes/`). Solved once every opening meets its neighbour's
   and every tile is joined to the source. A deal grows a tree from the
   source in the middle, never past three pipes a tile, keeps it only when
   the solver finds it the one solution — a board's way is measured to its
   solution, and a second would pay a way never taken — and turns each tile
   at random until the presses reach nine tenths of the tiles. Sides of 4, 5
   and 6; measured under a millisecond a deal, every network of 600 drawn
   unique. **What they share**: `PuzzleRules` (`core/puzzles/puzzle-rules.ts`
   — deal, moved, solved, a measure built from the dealt board, the shortest
   way), one set a puzzle in `core/puzzles/rules.ts`; the server's round is
   `PuzzlesRound<puzzle, board, move>` and its code generic over the rules,
   dispatched on `puzzle` once. On the wire the round content is a union on
   `puzzle`, and each puzzle keeps its own frame: `puzzles.turn` beside
   `puzzles.slide` (protocol 88). On screen a `PuzzleKit` per puzzle
   (`helpers/puzzle-kits.ts`) — moved, solved, two boards told apart, the
   moves back to the deal (a tile pressed once is sent round with three
   more) — feeds one seat, and `PipesBoard` draws in the bricks' tray: card
   tiles, the pipe turning on the card, the tiles the water reaches filled
   red. The reveal replays a tile a beat, however many presses it took. The
   console ticks the puzzles and sets the boards' time. Filmed: a press, a
   clear, the replay; checked at 8 seats at phone width.
   **Tiling done 05/12/2026.** A board is a frame, the cells of it the
   shape fills, and pieces of three to five cells, each as dealt and where
   it lies — `null` in the tray (`@melee/protocol/tiling`, rules in
   `core/puzzles/tiling/`). A move lays a piece at a turn and a cell, or
   sends it to the tray; a piece laid over others sends them back to the
   tray, so a move never fails for want of room and a board's way is
   exactly its pieces out of place, measured to the nearest of its
   solutions. A deal grows the pieces one after another in a square, each
   seeded on the most hemmed-in free cell so the shape stays a block, deals
   each at a random turn in a shuffled tray, refuses two pieces of one shape,
   and keeps the cutting the solver — the shape filled from its first empty
   cell, each turn of each piece tried at one place — finds one solution
   for. Three, four and six pieces (`TILING_LAYOUTS`); measured over 60
   deals each, every one unique, the hard one 5 ms at the median and 50 ms
   at worst. The move is `puzzles.place` (protocol 89), and the kit's
   `undoing` now takes the board it starts from: a piece bumped by another
   is laid back where it was. On screen `TilingBoard` draws the shape and a
   tray in one layer of cells, so a piece crosses the board rather than
   remounting; a press turns a piece in the tray or takes one out of the
   shape, a drag lays it, the cells it would land on lit as it goes; the
   pieces are printed in six inks of their own (`--tiling-piece-*`, both
   palettes). Played end to end at phone width with a real pointer (turn,
   drag, clear, the next board dealt); the wall checked at 24 seats, the
   reveal's replay in both palettes. **Not driven**: the keyboard (Enter,
   the arrows, R) and a duel, which reuse the same pieces.
   **One stroke done 05/12/2026.** A board is a lattice of 3 to 5 dots a
   side, the figure's lines between neighbouring dots (diagonals included)
   sorted so their order is not the way, and the stroke drawn so far as the
   dots it went through (`@melee/protocol/one-stroke`, rules in
   `core/puzzles/one-stroke/`). A move takes the pen to a dot — set down on
   an empty board, drawn along an unused line otherwise — or, `null`, rubs
   the last line out. The way is measured honestly over every solution, so
   no deal needs to be unique: the longest start of the stroke from which
   the rest still draws in one go (Euler's rule on the lines left) is kept,
   and the distance is the lines rubbed back to it plus the dots after it;
   the pen counts, so an empty board is one more than its lines. A deal is a
   random walk that never reuses a line nor crosses a diagonal between dots
   — the walk is its solution — kept when it ends away from its start (two
   odd dots, so the start is the first choice that matters) and holds 2, 4
   or 7 crossroads; 9, 15 and 24 lines on lattices of 3, 4 and 5, every deal
   under 2 ms. The move is `puzzles.draw` (protocol 90). On screen
   `OneStrokeBoard` draws the figure on the tray's socket: grey grooves, red
   ink run along a line from the dot it was drawn from and run back out when
   rubbed; a press sets the pen, a drag draws dot to dot with a band pulled
   from the pen, going back along the last line rubs it, a press elsewhere
   moves a pen that has drawn nothing (the seat's kit now takes several
   moves at once, `onMoves`). Played at phone width with a real pointer
   (wrong start, moved pen, drag, rub, clear, the next board dealt); the
   reveal's replay in both palettes. The console's puzzle picker, four
   labels now, folds to two by two (`.puzzle-kinds`). **Not driven**: a duel
   and the wall, which reuse the same pieces.
   **Links done 05/12/2026.** A board is a square of 5 to 7 cells a side,
   the pairs' dots numbered in reading order of their first, and each
   pair's path so far from one of its dots (`@melee/protocol/links`, rules
   in `core/puzzles/links/`). A move is a pair's whole path, one drag: it
   steps between neighbouring cells, never through another dot, stops on its
   own; a path it crosses is cut short of the first shared cell, and an
   empty path rubs the pair out. The way is the pairs not drawn as the
   nearest solution has them — a pair's solution path never crosses
   another's, so each is one move. A deal walks rows back and forth through
   every cell, bends the walk at random by backbites, cuts it into the pairs'
   paths (3 cells at least) and keeps a cutting the solver finds one
   solution for; the solver grows each path from its first dot, the head
   with fewest ways first, and cuts a branch when a head can no longer reach
   its dot, a free cell has fewer than two ways, or a free region borders no
   pair. 4, 6 and 8 pairs on 5, 6 and 7 cells, after 500 cuttings at most;
   measured over 30 deals each, every one unique, the hard one 37 ms at the
   median and 160 ms at worst. The move is `puzzles.link` (protocol 91). On
   screen `LinksBoard` draws the square in the tray: each cell four arms
   from its centre, grown out when a path runs through and drawn back in
   when rubbed, each keeping its last ink so it fades in its own colour; the
   cells washed in the path's ink, the dots in eight inks of their own
   (`--links-ink-*`) and numbered, so no pair hangs on colour alone. A drag
   walks a quick finger cell by cell; Enter on a dot takes its pair, the
   arrows draw it, Enter or Escape lets it go. A watched board — the replay,
   a duel — draws a path from its first dot on. The console's picker, five
   labels, folds three by three then two by two. Played at phone width with
   a real pointer (draw, cut, rub, clear, the next board dealt) and from the
   keyboard; the wall at 8 seats, the reveal's replay filmed, the dark
   palette checked. **Not driven**: a duel.
   **Sliding tiles done 05/12/2026**, as Adrien approved it on the mock-up.
   A board is the flag cut into it and the piece on each cell, the
   bottom-right ninth the hole; a move the cell whose piece slides into the
   hole (`@melee/protocol/sliding-tiles`, rules in
   `core/puzzles/sliding-tiles/`). The solver deepens a search bounded by
   the pieces' distance from home (IDA*), the farthest board's 31 slides in
   milliseconds, so the way covered is exact on any board. A deal walks the
   solved flag at random, never undoing the slide before, and keeps a board
   the solver measures at 6–8, 11–14 or 17–20 slides. The flags are those
   whose nine pieces all differ, drawn in a real browser and compared piece
   by piece by `scripts/measure-tile-flags.ts` (`pnpm tiles:measure`), which
   writes `tile-flags.ts`: 35 of the bank's 229, Brazil's mirrored corners
   kept, Japan's white ones and every plain stripe left out. Each difficulty
   deals from its own third of them, so a round never cuts one flag twice.
   The move is `puzzles.shift` (protocol 92). On screen
   `SlidingTilesBoard` draws the model as a thumbnail above the tray, the
   pieces cut from the flag with a number in their corner, those beside the
   hole lifted with an arrow on a chip towards it; a press or a drag slides
   one in, and the arrows push the piece on their far side. Solved, the
   ninth drops in, the seams close and the numbers go, and the seat's card
   waits for it before covering the flag. Played at phone width with a real
   pointer (press, drag) and from the keyboard, the clear and the next deal
   captured frame by frame, the reveal's replay watched on the console.
   **Not driven**: a duel, the wall full.

## How to tell it is done

- On staging, _Banc d'essai_ plays Casse-tête with sliding blocks, pipes,
  tiling, one stroke, links and sliding tiles; on production a frame naming `puzzles` is refused.
- Three boards a round, the same for every seat; a seat clearing one gets the
  next, and the bell pays the board in hand by its way covered.
- No player frame of a live round holds a shortest way, and no wall frame a
  board, a duel's excepted.

<!-- cspell:locale en,en-GB,fr -->
<!-- cspell:words nonograms -->
