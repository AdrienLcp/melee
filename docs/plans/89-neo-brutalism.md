# 89 — Neo-brutalism

The whole app moves from the die-cut game box to a neo-brutalist card table:
the **house palette** (_maison_) — a pale felt green by day, aubergine by
evening, an aubergine ink — every piece with a thick ink contour and a hard ink
shadow offset down and right, square corners, dense inks under dark lettering,
control labels stamped in condensed capitals, and the hand-drawn doodles
(_gribouillis_) over the felt.

Chosen by Adrien on 17/12/2026 from the comparison at `/design/` (palette
_maison_ over _douce_, background _gribouillis_ over the three others).

**The mockups are a direction, not a spec.** They were drawn on 02–04/12/2026,
and the app moved since: the composer and kept evenings, ready seats, the duo
stake, logic figures, Pairs, the rush, Casse-tête, À l'échelle. A screen takes
the system — contour, hard shadow, palette, stamped labels — and keeps its own
layout; a mockup decides only what it shows (`apps/game/public/design/`,
`apps/game/.impeccable/directions/neo-brutalisme/`).

One branch, `neo-brutalism`, committed step by step, one validate and one push
at the end (the full e2e is CI's). Every step checks both schemes, a phone and
a 1440 × 900 console, full tables (`MAX_PLAYERS_PER_ROOM` long names), muted.

## Steps

| Step | Status | Scope |
| ---- | ------ | ----- |
| 1 — Foundation | **done** 17/12/2026 | Tokens: the felt and its ink in both schemes, the tiles, the primary (dark lettering), every game's spine as a dense fill under dark lettering with an aubergine edge, the ready-made lids, radii to 0, no soft shadow (`--shadow-ink: transparent`), recesses as hard inset shadows, the clock's groove inked. `piece` and `card`: an ink contour, a hard shadow of `--chipboard` (the ink of the ground under it) offset on both axes, no sprue nubs; a card's own shadow in `--table-ink`. Every hand-written chipboard shadow and press travel moved to the diagonal by script. `typography.stamp` for every control label. The doodles on `html`. |
| 2 — Shared components | **done** 17/12/2026 | Seat chips inked and sockets dashed, the box lid's inner keyline gone, text fields, the select and the quantity slot inked with a hard inset that lifts when focused or open, the switch a square inked track turning leaf, the strips' tray inked and its chosen stamp ringed, the host panel's overlay shadow, every leaflet (menu, select, action menu) inked with a hard shadow and a sheet ruled along its top, the corner Menu and the panel door stamped pieces pressed on the diagonal, a filled press on paper shadowed in the paper's ink (`--primary-edge` in `paper-inks`). The question and paused cards needed nothing past `card`. The `inset 0 0 0 var(--stroke-bold)` rings left are each game's _yours_ marks, taken with steps 3–5. |
| 3 — Front door | **done** 17/12/2026 | A ticked spine pulled forward without its inner keyline, the rest sitting back dashed; each rules end a paper face stamped in condensed capitals; the compose lid a piece inked round with an inked plus and dashed sockets; every lid's _Ouvrir_ plate and the played tickets square; the composer's cards and its table row inked, the card shown pulled forward rather than ringed, its shelf's picks inked pieces with the minus held above them. The game pages needed nothing past `card`. |
| 4 — Console and wall | **done** 17/12/2026 | Every game played at a full table on the console, both schemes, and the wall paired. A _yours_ or won piece pulled forward (`piece.card-pulled`) rather than ringed, an unpaid or empty one dashed (the round's podium, black square, Petit Bac's grid, Reflex's false starts); the round's podium places in the tiles' colours; every good-edge shadow on the diagonal; the reveal's tally, Reflex's rows, Plus ou moins' sides, Paires' backs and faces, the puzzle boards, the world map and Rush's jar and lid inked. Challenge's placing list scrolls in its own box at a full table, which had pushed the line out of its card. |
| 5 — Phone | **done** 17/12/2026 | Every game played on a phone beside 23 seats, both schemes, waiting room to final board. Inked: the letters and keys of Mot mystère, the tiles of Mot le plus long, the number tiles, the puzzle bricks and pipe tiles, À l'échelle's handle and the buzzer (an ink ring, its edge on the diagonal). A seat paid nothing on Paires' reveal and the voter's own seat on Qui de nous drawn dashed, the latter on its edge so a two-line name keeps its height; Plus ou moins' tick stamped on the side's corner so the name keeps the width; Nuancier's send label wraps beside the swatch. |
| 6 — Close | **done** 17/12/2026 | `apps/game/DESIGN.md` rewritten for this world, `sass-architecture` (chipboard, sprue), the comparison folders deleted (`public/design/`, its `_headers` lines, the mockup directory), one `pnpm validate`, push. |
