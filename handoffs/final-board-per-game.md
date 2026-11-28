# Final board: who played each game best — titles on the podium, detail behind a press

Adrien, 2026-11-28, on the evening's final board: « C'est dégueulasse »
(two seats, a tile per round played, the tiles running over the podium on the
wall), and « pas avec chaque mode hein, juste un seul "quiz" ». He chose
**A + D** from four mock-ups, « si tout rentre », and: « s'il reste de la
place sur certains écrans, n'hésite pas à mettre des choses ».

The mock-ups are throwaway HTML, not in the repo; what they decided is below.

## Decided

1. **One game counts once.** `bestPerGame`
   (`packages/core/src/scoring/best-per-game.ts`) folds every `PlayedGame` of
   one `kind` — every rubric, mode, variant and replay — into one: totals
   summed per seat, `roundCount` summed, the average over that sum. Ties keep
   crowning every seat. The tile per line-up entry, and `playedRoundName` for
   it, go.
2. **A — titles on the seats.** The `BestPerGame` section
   (`presentation/components/best-per-game.tsx`, used by
   `features/host/final-board.tsx` and `features/player/player-round-stage.tsx`)
   is removed. Each game a seat topped becomes its spine mark (the game's
   `GameIcon` on `--spine-<kind>`, as the tile drew it) beside that seat's name:
   under the name on the `SeatPodium` steps, and at the end of the seat's row
   in the final standings (console and wall `Standings isFinal`, the player's
   `FinalRows`). A row with more marks than its width holds ends on `+n`. A
   seat that topped nothing shows nothing. Every mark carries the game's name
   as hidden text for a screen reader. Team evenings: on the seat rows that
   exist, nothing on the team podium.
3. **D — the detail behind a press.** On a player's final board and on the
   console's (with or without a wall), a press _Par jeu_ opens a sheet (a
   react-aria dialog; `leaflet.tsx` / the menu's leaflet are the closest
   existing shape — check before writing a new one): one row per game played,
   its mark and name, its best three seats with their points a round, and the
   viewer's own place on that game when seated. The sheet scrolls inside its
   own box; the board under it never does. The wall has no press and no sheet.
   The press says the viewer's own marks next to its label when it has any.
4. **Room left over** (his words above): where a screen still has room once A
   is laid — a console with no wall at 16:9, a 1080p wall — a one-line legend
   of the games played (mark + name) under the podium, so the room can tell
   the marks apart. It is the first thing to give way (`screen-roles`,
   _When the wall runs out of room_); never at the cost of a standings row.

## Checks owed

- Full room: `MAX_PLAYERS_PER_ROOM` seats, long names, eight or more games
  played, French, both palettes; wall at 16:9, 9:16 and the TV's 960×540;
  player at phone width; and two seats. Nothing overlaps, the wall never
  scrolls.
- Film the sheet opening and closing, and the marks arriving with the podium
  (rule 0 of `.claude/CLAUDE.md`).
- Strings in all three dictionaries (`round.bestPerGame.*` is the existing
  prefix; drop the keys nothing reads). Changelog entry, `docs/` where the
  final board is described. One `pnpm validate` at the end, then push.

## Not done here

Nothing of the above is started. Already shipped: the own podium step's
outline (`4694065d`).
