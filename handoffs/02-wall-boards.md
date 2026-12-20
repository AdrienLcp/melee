<!-- cspell:words textes coupés lettres Il n'y petits carrés représenter pions cases plateau Pourtant télé pouces Tu pense c'est mieux comme Si oui avant arrivait bien mettre entier quand trop même endroit classement final cassée j'ai l'impression soit l'écran l'hôte parti vérifie tout Basilic Rasputi -->

# 02 — The wall's boards: final board, pawns on the track, clipped text

Photos: `C:/git/melee/.handoff/table-2026-12-20/` — `2.jpg` and `3.jpg`
(reveal and track on the wall), `5.jpg` (final board on the wall), `6.jpg`
(final board on the console once the wall left). A 100-case track, two seats,
a 65" 4K television.

## 1. The final board on a track is broken

> « La UI du classement final est cassée […], que ce soit sur le wall ou sur
> l'écran de l'hôte quand le wall est parti (ou même avant […], vérifie
> tout). »

Paths under `apps/game/src/`.

- **Console: the cards are cut off under a scrollbar** (`6.jpg`).
  `features/host/final-board.sass:200-208` (656a3cf9, 18/12) caps `.standings`
  at `calc(var(--standings-rows) * 3.75rem + 5.75rem)` — one ruled row a seat
  — but on a track it holds `TrackPodium`'s tall step cards
  (`features/host/track-podium.tsx`), and `.track-podium { overflow-y: auto }`
  (`track-podium.sass:13`) hides names and cases under a scrollbar.
- **Wall: the cards spill out and do not line up** (`5.jpg`).
  `features/wall/wall-page.sass:197-201` sets the podium `overflow: visible`,
  so the steps overflow the paper. First place has no top margin and a bigger
  pawn, the others `margin-block-start: var(--space-l)`, columns `1fr 1.15fr`
  (`track-podium.sass:15-81`): two cards of different sizes and tops.
- **The winner shows a flag, not where they stand**: `CaseMark`
  (`presentation/components/case-mark.tsx:46-60`) draws `FinishIcon` alone at
  `at === length`. The flag can stay; the case (or « Arrivée ») must read.
- Also on `6.jpg`: the console's winner card (« 1er Adrien Case 100 ») and
  the « Classement final » box beside it say the same thing twice — judge
  whether the console needs both, per `screen-roles`.

Fix the layout from the steps, not from a row count, and look at **every**
host case: console with a wall, console alone, a seated console, the wall,
a phone; two seats and a full table; points board and track.

## 2. Pawns on the track are tiny squares

> « Il n'y a que des petits carrés pour représenter les pions dans les cases
> du plateau. Pourtant on était sur une télé 65 pouces 4k. Tu pense que c'est
> mieux comme ça ? […] avant on arrivait bien à mettre les pions en entier
> quand y en avait pas trop au même endroit, non ? »

He is right, and it is a regression: `3.jpg`, two seats, a lone pawn per case
drawn as a coloured dot. b5ff44f5 (25/11, « Keep a case's number readable
under its pawns ») caps the pawn under the case's number:
`presentation/components/board-track.sass:238-251`
(`min(--wanted, --fits, max(--under-number, --beside-number))`), and under
`0.8125rem` the container query at `:281-291` hides the body and keeps the
head — the square. A 100-case loop (`packages/core/src/board/track-shape.ts:2`,
`MIN_CASE_SIDE_PX = 56`) gives ~50px cases at 1920×1080, and the number cap
does the rest.

Decided: one or two pawns on a case are drawn whole, beside or over the
number's corner rather than shrunk under it; the head-only mark is kept for a
crowd. Measure at 1920×1080, 3840×2160 and 960×540 (what a TV browser may
report) on a 100-case and a 40-case track, then a full table on one case.

## 3. Text cut at the bottom of letters on the wall

> « Il y a des textes coupés sur le wall, en bas des lettres (photos) »

- The reveal podium's rows (`2.jpg`, `3.jpg`):
  `presentation/components/round-podium.sass:29-30` gives each row a 1.05
  line height, and `.nickname` / `.words` (`:78-97`) are `overflow: hidden`,
  which clips the glyphs vertically. Same in `reveal-panel.sass:433-438`
  (`.words`) and `podium-roster.sass:75-89`. Clip across only
  (`overflow-x: clip`, or `overflow-clip-margin`).
- `2.jpg`: the winner's row reads « Rasputi… » while there is room — check
  why the first row truncates its answer.
- The revealed title (« Basilic », `3.jpg`, the monument face at a 0.9
  leading, `reveal-panel.sass:170-177`, `:549`): check on the wall whether a
  block paints over its foot; a leading near 1 if so.

Sweep every wall screen for the same `overflow: hidden` on a single line
(`rg "overflow: hidden" apps/game/src -g "*.sass"`), at the wall's sizes.
