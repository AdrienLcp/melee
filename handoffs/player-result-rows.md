# A seat's row may say more on a player's screen

Feedback of 30/11/2026. The final board's redesign it waited on landed on
01/12: a row of the standings now carries two title marks at most
(`ROW_SHOWN_TITLES` in `game-titles.tsx`), which a richer player row may
revisit.

## What Adrien said

> Sur l'écran de résultat d'un device joueur (peu importe le jeu), on peut
> scroller. Donc pas besoin de limiter le contenu d'une row de joueur à une
> seule ligne, on peut mettre des détails, ou alors un collapsible pour voir
> des détails. Que ce soit pour les résultats de la manche ou pour le
> classement général de la partie.

## Where it lives (paths under `apps/game/src`)

- The player's reveal: `RevealedRound` at
  `features/player/player-round-stage.tsx:302` — outcome, `YourRound`, the
  hold, `BackAtTheTable`, `RoundPodium`, `TableColours`, `OverallStandings`
  (`:185`).
- One line per seat is forced by `white-space: nowrap` and an ellipsis in
  `presentation/components/round-podium.sass:59-100` and
  `scoreboard.sass:82-83`.
- Lying down, the standings take a side column
  (`features/player/player-round.sass:16-48,581,609-641`).
- `.claude/rules/screen-roles.md:31-43`: a player's reveal scrolls, and its
  first viewport owes the answer, the round's podium and the head of the
  standings.

## To decide in the session

What a row gains, game by game: what the seat answered (a typed word, the
pick, the pin's distance, the press's gap), how its points split (`90 +7` as
the console prints it), how far its pawn walked. One shape for every game —
a row that opens (`react-aria` `Disclosure`) or a second line always shown —
decided by drawing both at 24 seats on a phone, where 24 open rows is a long
page and 24 closed ones hide what he asked for. A name cut by an ellipsis can
simply wrap.

The same rows are drawn on the console and the wall, which do not scroll the
same way: the change is the player's alone unless the console gains from it.

Never a leak: a row shows another seat's answer only once the round is
revealed, and the player's frame is encoded through its schema
(`.claude/rules/realtime-protocol.md`).

## Verify

Phone width, 24 seats with long names, upright and lying down, each of the
games with an answer of its own shape; `e2e/choice-fits.spec.ts:1055-1072`
and `:1797` are the fit specs to extend; the row's opening is filmed.

<!-- cspell:locale en,en-GB,fr -->
