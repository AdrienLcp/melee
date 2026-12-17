# 02 — Reveals that show why: À l'échelle's answer, Timeline's swaps

> « Dans le jeu "à l'échelle", il faudrait afficher la réponse sur l'écran des
> résultats. »
>
> « Quand on a des paires inversées dans "frise chronologique" sur l'écran des
> résultats, ce serait mieux de voir lesquelles ont été inversées […] par
> exemple les mettre en rouge ou autre ? Je suis ouvert aux idées et
> meilleures pratiques. »

Start with `impeccable`; both are reveal screens on the console, the wall and
the player's phone.

## À l'échelle

- The answer already travels: `scaleRoundContentSchema`
  (`packages/protocol/src/scale.ts:77-93`) carries `revealedRatio`,
  `revealedMetres: { reference, target }` and `revealedSizes`, `null` until
  the reveal. No protocol change.
- Console/wall: `ScaleReveal` (`apps/game/src/features/host/scale-reveal.tsx`,
  mounted at `reveal-panel.tsx:430`). Player: `ScaleOutcome`
  (`apps/game/src/features/player/scale-outcome.tsx`, mounted at
  `player-round-stage.tsx:1496`).
- Today the answer is a small caption on the dashed truth line (`scale.truth`,
  placed in `scale-figures.tsx:110-116`, styled `scale-figures.sass:109-121`),
  and the player card says "Ta taille : …, la vraie : …"
  (`scale-outcome.tsx:83-88`). `revealedMetres.reference` is never printed.
- Direction: the answer becomes the reveal's headline, like every other game's
  _La réponse était_ — both real sizes, e.g. _Girafe 5,5 m · Humain 1,8 m_ —
  and the truth line reads at a glance. Words a player reads: put the
  wording to Adrien before writing it.

## Timeline

- Pay counts swaps: `swappedPairsOf`, `packages/core/src/timeline/order-pay.ts:37-70`,
  returns a number only (the verdict's `swappedPairs`).
- Each seat's order is on the reveal: `round.revealedAnswers[].said`, turned
  back into dated events by `sentOrderOf`
  (`apps/game/src/helpers/round-content.ts:329-348`).
- Player reveal: `TimelineRevealed` (`player-round-stage.tsx:1849-1877`) draws
  the seat's order through `TimelineStrip`
  (`apps/game/src/presentation/components/timeline-strip.tsx`) with plain
  `TimelineCard`s and a count (`orderWords(swappedPairs)`, `:1867`). Console:
  `reveal-panel.tsx:537-560`, the true order and the outcome list only.

### Recommended (my pick, to mock up beside the plain one)

A swap is a relation between two cards, so colouring single cards red lies
about half of it (in `B A C D E` only A and B are wrong, but in `E A B C D` E
alone is misplaced yet makes four swaps). The reading that is exact and
obvious: **the seat's order on top, the true order below, a line from each
card to its place** — every crossing is one swapped pair, a clean order has
no crossing, and the count already printed is the number of crossings. Cards
that kept their place stay neutral; the lines of cards involved in a swap
take the "wrong" token. Mock it next to the cheaper option (a mark on each
card whose year is out of order with its neighbour) and let Adrien pick.

A core helper beside `swappedPairsOf` returns the pairs (or each card's true
index), tested; the count keeps coming from the same code so the two can never
disagree. Five cards at phone width, both palettes, motion in (the lines draw
after the cards land).

## Check

Muted browser, a two-seat timeline with one swap and one with four; à
l'échelle at phone width and on the wall. Film the reveal's entrance.
