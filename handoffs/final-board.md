# The final board, on three screens

Feedback of 30/11/2026. A redesign with proposals first: load the
`impeccable` skill before anything, and show the proposals through one index
page served locally (Adrien's `ui-proposals-index` rule). Photos of what he
saw: `.handoff/retours-2026-11-30/1.jpg` (console), `2.jpg` (player),
`5.jpg` (wall) — untracked, on his machine.

## Check first: two of the photos are older than the code

`40818543` (28/11, 20:48) replaced the dense `Par jeu` grid
(`best-per-game.*`, deleted) with `PerGameSheet` (a press opening a sheet),
`GameTitles` on each standings row and `GamesLegend`. Photos 1 and 2 show the
old grid; photo 5 shows the new legend. Production runs it. So before
designing, put the three screens up as they are now — two tied seats, then
`MAX_PLAYERS_PER_ROOM` seats with long names — and tell Adrien which of his
remarks the new board already answers.

`e2e/choice-fits.spec.ts:1018,1807` still name `.best-per-game`, which no
longer matches anything.

## What Adrien said

> c'est quoi les nombres comme "100 par manche" ? C'est un pourcentage ? Je ne
> suis pas fan. Il faut repenser ce qu'on dit ici. Faudra me faire des
> propositions.

> sur le wall, on était que deux, et les pions étaient côte à côte, et les
> pseudos aussi, mais en dessous, ça faisait un peu décalé, c'était étrange.

> sur le device joueur, y avait égalité entre nous, mais une case (à cause de
> la border je pense) paraît pas de la même taille, et la couleur est cheloue.
> Et on a du mal à voir quel joueur est meilleur dans quel jeu, il faut
> séparer ou autre.

> pas mal de UI qui saute, qui se chevauche, il y a trop de choses sur
> certains écrans (surtout celui des résultats finaux qui affiche tout). Je
> pense qu'on peut repenser tout ça, et surtout que ça s'adapte en fonction de
> la taille de l'écran. Fais-moi des propositions si besoin.

## Where each remark lives (paths under `apps/game/src`)

- **`N par manche`** — `round.bestPerGame.average` (`dictionary-fr.ts:2571`),
  printed by `presentation/components/per-game-sheet.tsx:107-109,145-147`,
  computed in `packages/core/src/scoring/best-per-game.ts:45-58`: the seat's
  points on that game divided by the rounds played on it, clock share
  included, out of 100. Not a percentage, not squares — and a table on a
  track prints points nowhere else (`docs/realtime-protocol.md` says no
  screen shows a figure there). Proposals to draw, at least: no figure at all
  (the title is the prize); rounds won (`3 manches sur 4`); squares walked on
  that game on a track, points on a points board.
- **Wall and console** share `features/host/final-board.tsx:59` and
  `final-board.sass`. The names are one `h1.winners` joined by `' · '`
  (`:90`) and the pawns a separate `.pawns` row (`:123`): a name cannot sit
  under its pawn. Each winner wants to be one unit.
- **Console overlap** (photo 1, about 1366×600 once the browser bar is
  counted): `final-board.sass:79-84,93-98` take the podium and the legend out
  of flow under `height < 26rem` / `< 34rem`; the buttons come from
  `features/host/finished-actions.tsx:78` and
  `host-console-page.sass:339,663,679`.
- **Player** — `features/player/player-round-stage.tsx:406`: `SeatPodium`
  (`presentation/components/seat-podium.tsx`, `.sass:23,128`), then
  `PerGameSheet`, then `FinalRows` (`:1100`, `player-round.sass:958,1023`).
  The viewer's own block is marked by a border that changes its size.
- Standings rows: `features/host/standings.tsx` on
  `presentation/components/scoreboard.tsx` (`GameTitles` at `:209`).

## Constraints

- `.claude/rules/screen-roles.md`: the wall never scrolls; the console and
  the player may, with the head of the standings in the first viewport.
- Checked full and filmed (rule 0 of `CLAUDE.md`): 2 tied seats, 24 seats
  with long names, teams, a phone, a 1366×600 console, a television wall.
- The fit specs live in `e2e/choice-fits.spec.ts:1232-1266,1797,1831`.

## Where it stands (01/12)

Steps 1 and 2 are done and wait on Adrien's pick. The mock-ups live in
`apps/game/.impeccable/directions/final-board/` (git-ignored): `node
serve.mjs` serves the index on `http://127.0.0.1:5392/` (`maquette-final-board`
in `.claude/launch.json`), `today.html` holds today's captures, and
`dir.html?d=a|b|c` the three directions — A one podium with titles named and no
figure per game, B standings then a palmarès of _N manches sur 4_, C a screen
per reader with each game's points. Today's captures come from
`.playwright-mcp/fb-today.mjs` (`SEATS`, `GAMES`, `TIE`, `SHEET`).

## Picked (01/12): direction A

Adrien took A — one podium, the pawn standing on a card carrying rank, name
and score; titles named in words where they are won; no figure per game, so
`round.bestPerGame.average` and _N par manche_ go. Two constraints he added:

- **The wall is never touched.** No press, no hover, no scroll on it: whatever
  it shows is driven from the console or decided by the wall itself. A has
  nothing to press there; keep it that way (no tab, no "voir plus").
- **The per-game list may hold every game on the shelf** (22 today, more
  later). Mock-ups stopped at 9. Decided for the build: the phone's _Par jeu_
  list and the console's leaflet list every game played, one line each, and
  scroll; on the wall a seat names its titles while they fit its slot, then
  its marks alone with the names read once at the foot for those marks only —
  measured at 22 games with one seat topping most of them, 24 seats, 1920×1080
  and 960×540, never a scroll and never a cut name.

## Order

1. Screens as they are today, at the sizes above; list what still breaks.
2. Proposals (two or three directions, each on the three screens and both
   table sizes) on the index page; stop there for Adrien's pick — the wording
   of `par manche` and the layout are his to choose.
3. Build the pick, film it, update the fit specs, `apps/game/DESIGN.md` and
   `CHANGELOG.md`.

Runs before `handoffs/player-result-rows.md`, which edits the same
`scoreboard` component.

<!-- cspell:locale en,en-GB,fr -->
