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
| 2 — Shared components | **in progress** — done 17/12/2026: seat chips inked and sockets dashed, the box lid's inner keyline gone, text fields inked with a hard inset and lifted when focused, the switch a square inked track turning leaf, the strips' tray inked and its chosen stamp ringed, the host panel's overlay shadow; left: popovers, sheets, the menu, the paused card, the question card, and the remaining `inset 0 0 0 var(--stroke-bold)` keylines | Seat chips, the question card and box lid, strips and segmented controls, text fields, popovers, sheets, the menu, the host panel and its tabs, the paused card — against `controles.html`. |
| 3 — Front door | todo | The shelf of spines, the lids' illustrations, the composer, kept evenings, the game pages — against `accueil.html`. |
| 4 — Console and wall | todo | Lobby, a round, the reveal, the final board, every game's wall — against `console.html`, `console-manche.html`, `final.html`. |
| 5 — Phone | todo | Waiting room, question, result, and every game's own board — against `telephone-*.html`. Split by game family if long. |
| 6 — Close | todo | `apps/game/DESIGN.md` rewritten for this world, `sass-architecture` (chipboard, sprue), the comparison folders deleted (`public/design/`, its `_headers` lines, the mockup directory), one `pnpm validate`, push. |
