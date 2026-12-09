# 03 — Seats: my own first, and pieces that are not buttons

Session 2 is on `main` (`2c72c66c`): the seat chip's `.nickname` grid in `_seat-grid.sass` now has the ready check in column 3, `away` in 4 and the own row's chevron in 5, the gaps being margins on the pawn and the name; a name's width reserve (`$-chip-trim`) holds the check's room.

## Adrien's words

> Quand il y a beaucoup de joueurs, il faut mettre le joueur du device en
> premier dans la liste des joueurs. Mon device = moi en premier dans cette liste.
>
> Les trucs des joueurs ressemblent trop à des boutons (ou inversement), des
> gens pensent qu'on peut cliquer dessus.

## Self first — challenge it where it breaks a reading

Do it in every list whose order means nothing: the lobby's seats, the ready
list, a list of seats to pick (Most likely), the menu's seat rows
(`presentation/components/menu-seat-rows.tsx`), `_seat-grid.sass` grids. The
seat is the one `seatedAs` names on that device — a seated console included.
The wall has no seat: untouched.

**A ranked list is different**: the standings and a round's podium
(`features/host/standings.tsx` `standingsRowsOf`, `seat-podium.tsx`) read as
ranks, and moving the own row first would lie about its place. There keep the
order and make the own row **findable**: marked, and held in view (pinned at the
edge of its box once it scrolls out) with the player's reveal order untouched
(`screen-roles.md`: the first viewport owes the answer, _This round_, the
hold and Ready). Say this to him in a line, with the reason, and build it.

## Pieces that look like buttons

He did not say which pieces. First step: list every **non-interactive** element
that wears the raised piece look (`--edge`, `--shadow-piece`, the pressed
travel, a pointer cursor) beside `Button`'s `_control.sass` — seat tiles
(`seat-tile.sass`), `seat-standing.sass`, `host-seat.sass`, answered pawns, chips
and stamps. Then pick the cleaner side of the line and keep it everywhere:
information is flat (no lift, no edge, `cursor: default`), only a press is
raised. A real button that was flattened by mistake (the pawn picker) stays a
button. Take the line to `apps/game/DESIGN.md` so the next piece knows which side
it is on. If the list is ambiguous, ask him one question with a screenshot of
two candidates.

## How to verify

Lobby and a reveal at `MAX_PLAYERS_PER_ROOM` seats with long names, both
palettes, phone width; the own seat first and the order stable when someone
joins or leaves (no row jumping — `useLeavingRows`, `row-opens`). Film the
reorder. Muted.

Delete this file once landed.
