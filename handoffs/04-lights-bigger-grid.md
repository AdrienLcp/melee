# 04 — Lumières: a bigger grid

## Adrien's words

> Les cases du jeu "lumières" ne sont pas assez grosses, je t'avais déjà demandé
> de grossir ça stp. On peut prendre la largeur de mon S25 ultra en max par exemple

## What the code says

`features/player/lights-board.sass:52`: `--tray-inline: min(100cqi, 19.5rem)` —
312px, the cap set on 01/12/2026 for a 360px phone (`docs/plans/74-lights.md`,
the _Widened_ note, ~l.285). The tray's height is `min(--tray-inline, 100cqb -
--instruction-room)` (`:77`), so a short screen can still bind it, and
`min-height: 2.75rem` is the cell's floor.

A Galaxy S25 Ultra is about **412 CSS px** wide. His "max": the board grows
with the screen up to that width and stays there on anything wider. Replace the
rem cap with the width the container has at 412px (less the gutters), keep the
`min(100cqi, …)` so a 320px phone still fits, and check which of the two
bounds — width or height — decides at 9:16 phone heights: if height decides,
say so and tell him what the real cell size is before and after.

## How to verify

At 320, 360 and 412 wide, 9:16, with the instruction line and without; lying
down; the lit cell's extended hit area (`::before`, `--tray-gap / -2`) still
reaching no trap's face; the duel's wall lanes untouched. Measure the cell in
px in the browser and give him the numbers. Update plan 74's note and
`DESIGN.md` if a measurement lives there. Muted.

He has asked for this before: say in the commit what the cap was and is.
Delete this file once landed.
