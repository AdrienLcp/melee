<!-- cspell:words Nuancier dispo Cette manche néo brutalisme -->

# 4 — Nuancier's rows on a phone, the console's ranking cut at three

`impeccable` first.

## Nuancier: the colour is too small in the players' rows

> « Le design "neo brutalisme" rend la couleur trop petite. Je t'en avais déjà
> parlé. Il faut régler ça. Fais-moi des propositions. »

Screenshot `7.jpg`: a chip of some 20 px whose colour is a third of it.

- **Cause**: `useWordsOf` (`presentation/components/round-podium.tsx`) draws
  the guess with `SwatchChip`, made for a large card. At `1.85em`
  (`round-podium.sass`, `.words > .swatch-chip`) its contour, its shadow and its
  paper margin (`.field`, `inset: 6% 7% 20%`) eat most of the box.
- The same page lists every seat a second time under it, chips split with the
  colour shown (`TableColours`, `player-round-stage.tsx`, near 280). One list
  holding the comparison may replace both.
- **Mockups, behind one index page**, at real size, seven seats and then
  `MAX_PLAYERS_PER_ROOM`, both palettes, near and far guesses. Directions to
  draw, to be bettered:
  - the row's whole end is the guessed colour, edge to edge, the points on it;
  - a wide band under the name, half the colour shown and half the guess;
  - the row itself is filled with the guess, its text on a paper label.
- Text over a colour nobody chose needs its contrast settled: the points and
  the name stay on paper, or the ink is picked from the colour.
- **Adrien picks**, then it is built. This is his second time asking: read
  `.impeccable/directions/neo-brutalism-audit/` for what was tried.

## The console's ranking stops at three

> « Des fois y a de la place, mais on n'affiche quand même que les 3 premiers.
> On était 7 à jouer. On pourrait pas adapter à la taille dispo ? »

Screenshot `3.jpg`: three rows, and half the panel empty under them.

- **Cause**: `reveal-panel.sass`, 276: under a 50rem stage the fourth row on is
  hidden whatever is free, and `PODIUM_MOST_ROWS`
  (`helpers/round-scorers.ts`) stops at five on any screen.
  A second rule beside it, under 28rem of panel, does the same on a phone's
  console, where five rows ran under the presses: both go together.
- **Proposed**: as many whole rows as the space left under the answer holds, up
  to every seat the round opened on. The answer chips (`.tally`) keep the
  priority the comment above that rule gives them, and _7 sur 7 ont trouvé_
  stays. `useFittedGrid` and `useWholeChips` already measure a box: reuse one.
- Applies to the wall, the console, and every reveal that draws `RoundPodium`.
  The wall never scrolls: no half row, ever. Then correct `screen-roles.md`,
  which says _the best five_.
- A row that comes or goes on a resize moves; none jumps.

## Done when

Measured with 3, 7 and `MAX_PLAYERS_PER_ROOM` seats with long names, a long
question and a picture, at 960×540, 1280×720 and 1920×1080, on a local copy.
