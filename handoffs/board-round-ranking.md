# Handoff — the round ranking on a board: ties, and a seat already home

<!-- cspell:words ndeguerremondiale ereguerremondiale premiereguerremondiale Tamagotchi Candoo -->

_Saved 2026-12-17 · from the wall night of 2026-12-16_

Photos: `C:/git/melee/.handoff/wall-night-photos/5.jpg` and `6.jpg` (a phone's
reveal, board scoring in cases).

## 1. Eight seats ranked 1 (`5.jpg`, blind test)

Adrien: "c'est bizarre d'avoir plein de « 1 » en position, non ? Même si on
avance tous du même nombre de cases, y en a quand même qui ont répondu plus
vite."

On screen: eight seats with _Call Me — Blondie_ and **+2 cases**, answer times
3,3 s to 10,8 s, all ranked **1**. Then Candoo and R at +1 case ranked 9, and
**Dave at +2 cases ranked 9 too**, below two +1s (Dave typed "Call me" alone,
card icon).

So the rank is neither the cases (Dave would tie the eight) nor the clocked
points (the clock tenth separates players by the millisecond, see
`MOST_THE_CLOCK_PAYS` / `clockedPay` in core). Find what the phone's round
ranking sorts and numbers by — start from `round-podium.tsx` and the
player's reveal list in `apps/game/src/features/player/`, and `pointsFor` /
the cases conversion in `packages/core/src/scoring/`.

Decided: the rank follows the round's points **with the clock**, so two seats
are tied only when their points are equal; the cases shown stay what the board
paid. Dave's row must sit where his points put it, and the rank must never
contradict the cases column without a reason the screen shows.

## 2. "+0 case" for a seat already at the finish (`6.jpg`, La ruée)

Adrien: "j'étais déjà arrivé à la fin, on a continué la partie, et j'ai eu un
« +0 case » c'est bizarre non ?"

On screen: Adrien already on case 100 of 100 ("Case 100 sur 100", ARRIVÉE)
cashed a good pot (74, would have burst at 79) and reads a big **+0 case**
disc and "+0 case" on his row, ranked 2 — while Dave, who arrived on this
round, reads **Arrivée**. Same state (home), two different words.

To find: why the game went on after a seat reached the finish (is the board
meant to end the game on arrival, or does an evening with a round count play
on? read `docs/game-catalogue.md` and the board's plan in `docs/plans/` and
git history before deciding), and how a seat already home is paid and shown.

Decided: a seat already home never reads "+0" as if it had failed — it reads
the same as an arrived seat (or its round result), on the disc and on its
row. Whether arrival ends the game is to put to Adrien **with what the code
and plans say today**, before changing it.

## Verify

Core tests for the ranking rule (tagged, broken once). Real browser, muted, at
phone width with a full room: a blind-test reveal with several equal answers
at different times, and a seat on the last case playing another round.
