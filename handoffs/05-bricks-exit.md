<!-- cspell:words réussi casse tête briques brique rouge restait bloquée devant porte sortie pouvait faire rentrer dedans -->

# 05 — Briques: the red brick stuck in front of the door

> « Marina a réussi un casse tête "briques", mais la brique rouge restait
> bloquée devant la porte de sortie, elle ne pouvait pas la faire rentrer
> dedans. »

Read from the code, not reproduced yet: reproduce first.

## What the code does

- Rules: `packages/core/src/puzzles/sliding-blocks/board.ts`, a 6×6 board,
  the door on row 2 of the right edge (`packages/protocol/src/sliding-blocks.ts:4,7`).
  `movesOf` (`:93-125`) stops every block at the edge, and `isSolvedAt`
  (`:137-148`) calls the board solved when the red block reaches it. The
  brick never goes _through_ the door: its exit is drawn
  (`apps/game/src/presentation/components/sliding-board.tsx` ~`:165`, `isOut`,
  `--column: SIZE+1`, the fade at `sliding-board.sass:226-229`).
- The drag clamps at the edge too (`sliding-board.tsx:118-121`,
  `helpers/sliding-play.ts:24-38`).
- Server: `apps/server/src/domain/round/puzzles-round.ts:302-341` checks the
  solve and advances `cleared`.
- Suspect: `apps/game/src/features/player/puzzles-seat.tsx` `moveAll`
  ignores what `onMove` returns (`:300`) and refuses every move once the
  local board is solved (`:285`). If the server did not count the last slide
  (refused, lost, raced), the cleared card holds 1.8 s, the seat falls back to
  `play` with a solved board in its history, and the resync (`:236-246`)
  never fires because the served board is still in `play.boards`. Result:
  the brick parked against the door, every move refused, the board never
  advancing — what Marina saw.

## To do

1. Reproduce: drive a puzzles round (Briques) muted, drop or delay the last
   move frame, and see the stuck state. Read the round's report and the
   ledger on staging/production for that evening (`pnpm reports`, `/admin`,
   `docs/observability.md`) — a refused move would be logged; delete the
   report once the fix is on `main`.
2. Fix at the root: the seat trusts the server — when the local board is
   solved and `you.cleared` has not moved after the hold, go back to the
   served board; handle `onMove` returning `false`.
3. Make the exit read as one: on the door row, the red brick's drag runs
   past the edge into the door (a rubber band past the last case), and a
   release there is the winning move, animated out through the door.
4. A test in `packages/core` / the server for the solve-and-advance, a test
   for the seat's resync; check the other kinds (pipes, tiling, sliding
   tiles) share the same `moveAll` path.
