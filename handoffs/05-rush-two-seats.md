# 05 — La ruée with two seats

## Adrien's words

> On a joué à deux à "la ruée": Candice a appuyé sur le bouton et ça a tout
> stoppé, je n'ai pas pu appuyer de mon côté. C'est normal ?

## Answer to give him: yes by the rule, and the rule is bad at two

`packages/core/src/rush/pot.ts` `lastSeatIn`: once every other seat the round
waits for has taken, the one still in gets nothing and the round ends on it.
`docs/plans/82-rush.md` l.34-37 and l.123 state it on purpose: _Two seats: the
second is out with nothing the moment the first takes_. The reason given —
_it stops a table waiting forever_ — does not hold: the pot climbs for
`RUSH_CLIMB_MS` (25 s) and the burst is drawn below the whole round, so the
round ends by itself in under half a minute. At two seats the rule removes the
second player's every decision: the game is who presses first.

Used by `apps/server/src/domain/round/rush-round.ts`; also in
`docs/realtime-protocol.md`. Ruée is a **trial game** (staging only).

## Options

1. **Drop the rule**: the survivor rides the pot alone to a take or the burst.
   Simple; loses the _nothing for the last one left_ pressure at 3+.
2. **Needs three seats** (`expected.length < 3`): at two, the survivor plays to
   the burst; at three and more, the pressure stays. One constant.
3. Keep it.

Recommendation: **2** — it keeps the game's identity where the table is big,
and gives a duel its tension. Decide it in the session (a game rule is yours to
decide), then: `pot.ts`, `pot.test.ts` (break the new test on purpose once),
`rush-round.ts`, the player's four states (in, taken, burst, last in) so a
survivor at two never sees _last in_, the plan and the docs above.

## Words a player reads — debate before any code

The rule is said in the dictionaries: `rush.*` near `dictionary-fr.ts:3036`
(_…et qui est encore dedans repart sans rien, comme le dernier à rester_) and
its English and Portuguese twins. If the rule changes, those lines change:
**put the new French wording to Adrien and settle it before touching a
dictionary.** The others follow from his.

## How to verify

A real two-seat room and a three-seat room in a browser, muted: at two, the
second seat can still press after the first; at three, the last seat still ends
on nothing. Check the reveal and the wall's table (`rush-table.tsx`,
`rush-reveal.tsx`) for the surviving seat.

Delete this file, and this folder's README with the last one, once landed.
