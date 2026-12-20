<!-- cspell:words néo brutalisme passé récemment style rend quelques trucs moches Genre Nuancier exemple besoin cette ombre très épaisse décalée sous couleurs chaque joueur toute l'app élément quand petit déséquilibre Idem derrière rond réflexe horloge interne chouilla trop gros trouve passant gros buzzer jeux peu enlever phrases inutiles dessous boutons planète l'icone sont devenus rectangles carrés n'aime rectangles côtés c'est moche voyelles couleur jaune alors consonnes blanches suis différencier pourquoi utilité prononcé repenser discret laisse choisir mieux classement général joueur courant scroll passe dessus bouton prêt clique dessin grand écran l'onglet salle serait focus l'input taper code comprendre Evidemment comme toujours faut smooth padding centre Crois déjà voit seule pression penses être Rien bougera avant Appuie dès sais fois ensuite regardes change passes manche Prêt Salle -->

# 03 — Neo-brutalist polish: small pieces, buzzer hints, Atlas, tiles, Prêt, Salle

Photos: `C:/git/melee/.handoff/table-2026-12-20/` — `4.jpg` (Atlas),
`8.jpg` (Nuancier on a phone), `9.jpg` (Horloge interne), `7.jpg` (a phone's
reveal). Paths under `apps/game/src/`. `impeccable` first; nothing here needs
a mockup, so it lands straight on `main`.

## 1. The hard shadow scales with the piece

> « En parlant du néo-brutalisme […] dans le jeu Nuancier par exemple, y a
> pas besoin de cette ombre très épaisse et très décalée sous les couleurs de
> chaque joueur. En fait je pense que sur toute l'app, y a pas besoin de ça
> sur un élément quand il est petit, ça déséquilibre non ? Idem derrière le
> rond du buzzer de "réflexe" (ou de horloge interne […], vérifie les deux)
> c'est un chouilla trop gros cette ombre »

Agreed, and it is a rule, not two patches. `--edge` is set per mixin
(`presentation/styles/_piece.sass:31,56` a piece 0.25rem, `:105` a card
0.375rem, `_control.sass:101` a control); a smaller 0.1875rem already exists
ad hoc (`_strip.sass:118`, `_black-word.sass:9`, `sliding-board.sass:8`,
`letter-tile.sass:13`). DESIGN.md already says _information is flat, a press
is a piece_ (`DESIGN.md:964-970`).

- Make it a token (a small edge) and a written rule in `DESIGN.md` and
  `sass-architecture`: a small piece takes the small edge, and a chip that
  only informs takes none.
- Nuancier: `presentation/components/swatch-chip.sass:7` includes
  `piece.card` (6px edge) on a ~4.75rem chip; `swatch-guesses.sass:99`
  already reserves `var(--edge, 0.1875rem)`.
- The big buzzer (Réflexe, Horloge interne, the shared buzzer — one
  `.buzzer`, `features/player/player-round.sass:1171-1201`):
  `--buzzer-edge: calc(var(--buzzer-size) * 0.045)` (`:1174`), ~19px at the
  cap. Bring it down (about 0.025, or capped); the pressed and disabled
  translations follow it (`:1185`, `:1201`, `:1210`,
  `reflex-buzzer.sass:16`).
- Sweep every screen for other small pieces on a card edge (seat chips,
  case marks, badges, the podium's shape marks).

## 2. The sentences under the big buzzers go

> « En passant sur le gros buzzer dans les jeux, tu peu enlever les phrases
> inutiles qui est en dessous. »

At rest, under the press: `innerclock.hint`
(`features/player/innerclock-press.tsx:64-66`), `reflex.hold`
(`reflex-buzzer.tsx:139`), `rush.once` (`rush-seat.tsx:139`), `buzz.ready`
(`player-round-stage.tsx:1428-1433`, built by `statusLine` `:1992-2052`).
Remove them and their keys in all three dictionaries. Keep every line that
reports a state (`innerclock.pressed`, `reflex.landed`, `buzz.blocked.*`,
`buzz.won`, `buzz.theyBuzzed`, `buzz.sendFailed`, the five-clues locks): those
are news, not instructions. Free the space they reserved (the
`min-height` in `innerclock-press.sass:12-22`) without the buzzer jumping
when a state line appears — it fades in, reserved or overlaid.

## 3. Atlas: square zoom buttons, and France's frame

> « les boutons "+", "-" et celui avec l'icone de la planète sont devenus
> rectangles au lieu de carrés […]. Et y a des rectangles avec un ombre […]
> sur les deux côtés quand c'est un Atlas sur la France c'est moche. »

- `presentation/components/world-map.tsx:312-340`, three icon-only
  `Button size='small'`; `world-map.sass:149-152` sets a 44px minimum while
  the small box pads its sides (`_control.sass:20-23`) and rem grows on a big
  screen (`_tokens.sass:412`): ~88×80 on the 4K wall (`4.jpg`). An icon-only
  button is square everywhere: one shared rule in `_control.sass`
  (`aspect-ratio: 1`, no inline padding) used by every icon-only press.
- France (and Portugal): `infrastructure/map/world-geometry.ts:385-420`
  draws the frame as a rectangle filled by `.sea` and stroked by `.rim`
  (`world-map.sass:58-78`) inside the map's own ink outline
  (`world-map.sass:13-15`, 8136290a). Reproduce it first (no photo of it):
  play an Atlas on French cities at the wall's size, then drop the inner
  frame or fit the view so one contour remains.

## 4. Letter tiles: one colour

> « les voyelles ont une couleur jaune alors que le consonnes sont blanches.
> Je suis pas fan. […] ou alors on laisse tout de la même couleur et aucune
> proposition c'est ok, je te laisse choisir le mieux »

Decided: every tile the same colour. Telling vowels from consonants does
not help find a long word, and amber on half the rack is what reads first.
Drop `&[data-vowel]` (`presentation/components/letter-tile.sass:33-35`) and
the `data-vowel` flag if nothing else reads it (`letter-tile.tsx:10,32`,
`features/player/longest-word-answer.tsx:261,285`); check Mot mystère and Le
compte est bon use no such tint either.

## 5. The own standings row covers « Prêt »

> « Il y a un bug de z-index sur la row du joueur courant dans la liste du
> classement général sur le device joueur quand on scroll, il passe au dessus
> du bouton "prêt". »

`presentation/components/scoreboard.sass:174-178` (`li.you`, sticky,
`z-index: 2`) and `features/player/back-at-the-table.sass:9-27` (the band,
sticky, `z-index: 1`) share one stacking context. The band goes above
(`z-index: 3`; `li[data-moved='up']` uses 1, `scoreboard.sass:37-40`).
Check the row still docks above the band, at phone width and lying down.

## 6. « Salle »: pressing the big screen leads to its code field

> « Quand je clique sur le dessin de "grand écran" dans l'onglet "salle", ce
> serait pas mal de focus et de scroll vers l'input pour taper le code […].
> il faut que le scroll soit smooth et qu'il y ai du scroll padding (ou on le
> centre). Je crois que le focus est déjà là, mais on le voit pas quoi. »

There is no focus today: `features/host/room-scene.tsx:100-126` (the wall
`ToggleButton` only sets the pick; `disallowEmptySelection` means a second
press fires nothing), the field is `presentation/components/wall-pairing-form.tsx:78-96`
(`name='wallCode'`, no ref). On every press of the drawing: once the detail
has rendered (mind `useCrossFadeOnReshape`, `:90-93`), focus the field with
`preventScroll`, then scroll it to the centre smoothly (`auto` under reduced
motion), as `pawn-piece-picker.tsx:151` does. The focus ring must show
(`focus-visible` does not fire on a programmatic focus after a mouse press —
check, and style the field's focused state so it reads). Film it.
