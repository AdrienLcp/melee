<!-- cspell:words néo brutalisme suis certain d'aimer lumières refais propositions -->

# 04 — Lumières: new directions, in mockups

> « Et pour rester sur le néo-brutalisme, je suis pas certain d'aimer la UI
> du jeu "lumières", refais moi des propositions. »

The deliverable is **mockups behind one index**, then the build of the one
Adrien picks.

## Today

- Phone: `apps/game/src/features/player/lights-board.tsx`, `lights-board.sass`.
  A head row (a monument-font hit counter beside a `RoundProgress` bar), a
  muted instruction (`lights.instruction`), a 3×3 tray on `--chipboard` with a
  4px hard shadow; each cell a recessed `--socket` with a dashed keyline; a lit
  cell a coral face with a 5px `--primary-edge` shadow, a white dot and a
  keyline; a trap hatched card with an ink X; a frozen board hatched by an
  `::after` stripe; optional key caps in the corners.
- Console and wall: `features/host/lights-race.tsx` / `.sass` (one bar a
  seat), `features/host/lights-ranking.tsx`. Grown to a 412px phone's width in
  ec23f8ce.

Every piece carries a contour and a shadow, so the lit cell — the only thing
that matters in a twenty-second chase — does not stand out from the board.

## How

1. `impeccable` first; `apps/game/DESIGN.md`, `docs/plans/89-neo-brutalism.md`,
   the earlier indexes in `C:/git/melee/.impeccable/directions/` (main
   checkout, git-excluded) and the 17/12 audit there
   (`neo-brutalism-audit/audit.html`) for what was already said.
2. At least three directions for the phone's board, each with how the wall's
   race looks beside it, in both palettes, at phone width and lying down,
   the lit / trap / frozen / pressed states and their motion (a cell
   lighting, a hit, a trap freezing the board) — premium motion welcome
   (`propose-premium-motion`).
3. One index page linking each mockup with a plain `<a href>`, a name and one
   line, served on `http://127.0.0.1:<port>/` and checked (it answers, a link
   opens its mockup full page) before it is given, in
   `C:/git/melee/.impeccable/directions/lights-redesign/`. Never an artifact,
   never in `public/`. The reply gives the link twice: in a code block, then
   as a Markdown link.
4. Adrien picks; the session (or the next) builds it in a worktree, filmed,
   and pushes.
