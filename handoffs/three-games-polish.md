# Lights, Think alike, Inner clock: what the table saw

Feedback of 30/11/2026, played with a wall beside the console. Three games,
five fixes, no shared design question. Paths under `apps/game/src`. Photo of
the Think alike field: `.handoff/retours-2026-11-30/4.jpg` (untracked).

## 1. A game's name twice on the wall's reveal

> Jeu "pense comme la table" : sur le wall, y a deux fois le titre d'écrit.
> Peut-être sur d'autres jeux aussi.

Every game, in a line-up of two or more: the wall's header mounts `RoundGame`
(`features/wall/wall-page.tsx:233`,
`presentation/components/round-game.tsx:43`), which prints the game's name,
and each reveal branch of `features/host/reveal-panel.tsx` (`:278`, `:300`,
`:368`, `:600`…) renders `ThisRoundHead`
(`presentation/components/this-round-heading.tsx:47-53`), which prints it
again. In a one-game room the heading reads _Cette manche_ instead. Found by
reading: put a wall up on a two-game line-up and confirm which two elements
he saw before removing one.

## 2. Think alike: the word sits at the top of its field

> sur le device "joueur", la valeur de l'input n'est pas centrée verticalement

`features/player/think-alike-answer.tsx:125-137` uses the shared `TextField`
with `isMultiline`: a `<TextArea rows={2}>`
(`presentation/components/text-field.tsx:73-81`) with
`min-block-size: 2.4em` at up to `--text-3xl`
(`think-alike-answer.sass:203-219`), and a smaller placeholder. A textarea
does not centre its text. The answer is one word of 40 characters: a
single-line input, or a field that starts one line tall and grows.

## 3. Lights: cells too small for a thumb

> les cases sont un petit peu trop petites […] Peut-être l'adapter à la
> largeur du smartphone ? Et mettre un max quand même ? […] la case à cliquer
> deviendrait plus grande de façon invisible (juste sa zone cliquable), ça
> pourrait prendre la place "libre" qu'il y a entre les différentes cases ? Je
> te laisse juge.

`features/player/lights-board.sass:358` caps the tray at
`min(100cqi, 17rem)`; the comment at `:312-314` says the cap is deliberate,
for a short thumb travel. Gap `clamp(0.4rem, 2.4cqmin, 0.9rem)` (`:381`),
cells `min-height: 2.75rem` (`:420`). A press is `onPressStart` on each
button (`lights-board.tsx:272-278`).

To weigh: a wider cap (the phone's width up to a maximum measured on a large
phone and a tablet, where a board too wide costs travel) against his second
idea, the lit cell's hit area reaching into the gaps (`::before` with a
negative inset on `[data-state='lit']`; `::after` and `.face` are taken).
The trap sits beside the lit cell: a hit area that grows must never cover a
trap's own face, and a press in the gap between a lit cell and a trap goes to
the lit one. Measure on a 360 px phone before and after.

## 4. Lights: `×0` on the ranking

> y a écrit "x0" des fois, je suppose que c'est le nombre d'erreurs ? Si y en
> a pas, autant ne rien mettre. Et si y en a, mettre plutôt "2 erreurs" en
> rouge ou orange.

It is the traps a seat pressed: `CrossIcon` and `count.traps`, always
rendered, at `features/host/lights-ranking.tsx:85-91`
(`features/host/lights-race.sass:167`). Nothing at zero; otherwise a counted
word in a warning token of both palettes (`lights.traps` exists for screen
readers at `dictionary-fr.ts:1733` — _piège_ is the game's word, _erreur_
his: pick one and use it everywhere the game speaks). Fixture:
`e2e/choice-fits.spec.ts:3919,4797-4846`.

## 5. Inner clock: half the wall is empty during the count

> y a un gros bloc à gauche alors qu'à droite on a juste un label "compte" en
> haut, c'est moche et déséquilibré, il faut repenser la UI.

`features/host/innerclock-stage.tsx`, mounted at
`features/host/room-stage.tsx:258-270`. Lying down,
`innerclock-stage.sass:21-36` lays `'prompt go' / 'prompt yours'`; `.yours`
is the seat's Stop button, which a wall and an unseated console do not have
(`:47`), so the right column holds _Compte._ alone. A screen with no seat
needs a layout of its own — the prompt centred, and what the room can watch
while it counts (who has pressed, never when). Load the `impeccable` skill
for this one. No wall entry for this stage in the fit spec
(`e2e/choice-fits.spec.ts:1893`, player and seated host at `:4172-4184`).

## Verify

Each in a real browser, muted (`melee:volume` at `'0'` before the first
navigation), on a wall, a console and a phone; the Inner clock stage filmed;
new screens added to `e2e/choice-fits.spec.ts`.

<!-- cspell:locale en,en-GB,fr -->
