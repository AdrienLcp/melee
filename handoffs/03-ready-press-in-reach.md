# 03 — The Ready press stays in reach

> « Le bouton "prêt", quand il est là, devrait tout le temps être visible. On
> le met en fixed ou sticky ou autre ? »

## Where it is

- Player: `BackAtTheTable` (`apps/game/src/features/player/back-at-the-table.tsx:38`,
  styles `back-at-the-table.sass:7`), a `ToggleButton size='large'` with its
  hold fill, inside a `fold.opens-in-column` box that `inert` closes. Placed in
  the lobby (`player-round.tsx:231`), the reveal (`player-round-stage.tsx:385`,
  podium and standings after it at `:394-402`) and the final board
  (`player-round-stage.tsx:447`).
- Seated console: `ConsoleReady` (`apps/game/src/features/host/console-ready.tsx:25`),
  in `lobby-actions.tsx:117`, `reveal-actions.tsx:159`, `finished-actions.tsx:99`.
- The player page scrolls with the document (`player-page.sass:10`); only
  answering rounds are held to `--shown-height` (`:32-41`).

## Decided

**Sticky, not fixed.** Sticky keeps the press in the flow where it is placed
today and pins it to the bottom edge only once it would scroll away; fixed
would cover the last rows for good and needs a spacer. Reuse the pattern
`.host-door` already proves (`apps/game/src/features/home/host-door.sass:10-42`):
`position: sticky; inset-block-end: 0`, bled to the gutters on a background
band, rule and shadow only while stuck through `container-type: scroll-state`

- `@container scroll-state(stuck: bottom)`, with its `@supports` fallback.

* Trap: `fold.opens-in-column` sets `overflow: clip` on the fold's child
  (`_fold.sass:66-69`), which kills sticky inside it — the sticky goes on
  `.back-at-the-table` itself, and check every ancestor up to the page for
  `overflow`.
* Same treatment on the seated console where its page scrolls (the console's
  `.launch`, `host-console-page.sass:315-330`, is already sticky on `--field`:
  align with it rather than invent a third).
* Amend `.claude/rules/screen-roles.md` (the paragraph "A player's reveal
  scrolls…", "never positioned over a row"): the press stays in the first
  viewport in the flow, and pins to the foot when the page scrolls past it.

## Check

Phone width, `MAX_PLAYERS_PER_ROOM` seats with long names, muted: lobby,
reveal, final board — scroll to the last standing row, the press stays, its
hold fill still runs, and the last row is not hidden under it at the end of
the scroll. Film the stuck state appearing.
