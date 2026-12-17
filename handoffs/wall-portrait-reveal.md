# Handoff — the wall's reveal breaks on a tall portrait screen

<!-- cspell:words ndeguerremondiale ereguerremondiale premiereguerremondiale Tamagotchi Candoo -->

_Saved 2026-12-17 · from the wall night of 2026-12-16_

## Goal

The table played with the wall on a large **portrait touch screen**
(roughly 1080×1920, board around the edge). Several reveals came out broken.
Adrien's words and photos (`C:/git/melee/.handoff/wall-night-photos/`):

- `1.jpg` — Case noire reveal: "entre « consoles de jeux vidéo » et
  « classement général » il y a des blocs écrasés." The gauge bars under the
  title are flattened, and the black-word note ("Mot noir … Tamagotchi …
  Personne n'est tombé dessus") is squeezed into the top right and drawn over
  the heading line.
- `4.jpg` — another Case noire reveal, same breakage: the black-word note
  overlaps the title "Les films réalisés par Tim Burton".
- `3.jpg` — Casse-tête reveal: "les joueurs passent sur les résultats du haut".
  The round's per-seat rows ("Cette manche", one line a seat with its three
  boards' dots) are shrunk to a few pixels and drawn over the podium; the
  rules line ("30 et 50 points au plus…") overlaps the game label.
- `7.jpg` — Réflexe reveal, "comme la 3": the "Cette manche" list is tiny and
  the podium overlaps its last rows.

Also on every photo: the podium sits at the top and the rest of the seats
cluster in the lower middle, leaving a big empty band in between — the stage
does not use the height it has.

## What it looks like

One cause, probably: the wall's reveal stage is laid out for landscape and,
on a tall screen, the round's own block (gauge, black-word note, Casse-tête's
rows, Réflexe's list) is given a fixed or shrinking track while the podium
keeps its size, so the block is compressed and the next one draws over it.
`2.jpg` (Quiz) lays out fine, so compare its round block with the broken
ones. Start from the wall's stage stylesheets in `apps/game/src/features/wall/`
and the host-side reveal blocks they reuse
(`features/host/black-square-gauge.tsx`, the Casse-tête and reflex reveal
tables), and `screen-roles` — the wall never scrolls, so what gives way first
must be decided there, not overflow.

## Decided

- Fix the layout, not each game: one portrait rule for the wall's reveal
  (round block, then standings, then the rest of the seats, using the height).
- Nothing overlaps and nothing is scaled to unreadable; the wall never scrolls.

## To weigh (with Adrien before code if it changes what a player reads)

- Where the black-word note goes on a portrait wall (under the gauge rather
  than beside the title?).

## Verify

Real browser, muted (`melee:volume` = `'0'` before the first navigation), wall
at 1080×1920 **and** a landscape wall, full room (`MAX_PLAYERS_PER_ROOM` seats,
long names), reveal of Case noire, Casse-tête, Réflexe and Quiz. Screenshot
each; film the reveal entering (rule 0). Run only the e2e specs the change
touches.
