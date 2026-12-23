# Stage 17 — a round remembers who was in it

A screen that arrives mid-game keeps its seat and starts playing at the **next**
round. That is the wanted behaviour, and it is not the one the code has: joining
is unguarded in all seven phases, and every predicate that decides whether a
phase can close reads the **live roster**. So a latecomer does not join the
party — they hold it up.

## What is actually wrong

Three symptoms, one cause.

**A latecomer blocks every early close.** `everyoneIsDone` builds its expected
set from `[...room.players.values()]` filtered by `isStillExpected` alone. A player with no attempt makes `.every()` false, so a
round that would have closed the moment the last player answered now runs to its
full deadline. The table sits there. This is the one that is felt.

**A latecomer can act in the round in play.** Buzz, typed answer and pick are
each guarded on phase, round id and mode — never on whether the player was there
when the round opened. Someone who joined in the last second of a clip can score
in a round they never heard.

**A latecomer keeps a dead buzzer round alive.** `resumeOrReveal` passes
`candidates: [...room.players.values()]` to `hasEligibleBuzzer`, so a round where
everyone present is locked out does not reveal — it waits for the one person who
cannot answer it.

## The fix: the round stamps its roster when it opens

`Round` gains `openedWithPlayerIds`, filled when the phase flips to `playing` —
**not** when the round is created. The countdown is three seconds of a screen
saying "get ready", and a phone that lands inside it is in the round; the stamp
belongs at `startRoundClock`, not at `openRound`.

It is `ReadonlySet<PlayerId> | null` rather than a set that starts empty, and the
`null` is what keeps the countdown honest: an empty set says _nobody is in this
round_, where the truth is that the roster is not decided yet. Every reader gets
the right answer for free — during the countdown nobody has arrived late,
because there is nothing to be late for.

The rule goes in `packages/core/src/round/round-roster.ts`, as two exports
rather than the one this plan first drew:

```ts
hasJoinedAfterStart({ openedWithPlayerIds, playerId })
  === openedWithPlayerIds !== null && !openedWithPlayerIds.has(playerId)

isExpectedInRound({ now, openedWithPlayerIds, participant })
  === !hasJoinedAfterStart(…) && isStillExpected(participant, now)
```

The conjunction is what the two phase-closing predicates read. The bare
predicate is what the four guards and the projection read — and what
`resumeOrReveal` filters its candidates with, because `hasEligibleBuzzer` asks
for a live socket rather than for a seat the room is still waiting on. Feeding
it the grace window would keep a buzzer round open for a phone that cannot
answer it, which is the bug next to the one this stage fixes.

## Protocol

One new error code, `joined_mid_round`, and it earns its place by the rule
[`../realtime-protocol.md`](../realtime-protocol.md) now carries: something sends
it. It is the backstop, not the mechanism — the screen is what should stop a
latecomer acting, and a socket is whatever its owner makes it.

The player's round view gains `joinedAfterStart: boolean`. It is a _player_ field
and never a host one, in the shape `yourVerdict` and `yourCandidateId` already
established: the answer to "what is this round to **you**".

## Files

| File                                              | Change                                                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `apps/server/src/domain/room/room.ts`             | `openedWithPlayerIds` on `Round`                                                                                   |
| `apps/server/src/domain/round/round-service.ts`   | stamp in `startRoundClock`; `everyoneIsDone`, `resumeOrReveal` read it; refuse in `registerBuzz`, `registerAnswer` |
| `packages/core/src/round/round-roster.ts`         | the rule, with its test                                                                                            |
| `apps/server/src/__tests__/mid-game-join.test.ts` | the scenarios below, at socket level                                                                               |
| `packages/protocol/src/error-code.ts`             | `joined_mid_round`                                                                                                 |
| `packages/protocol/src/room.ts`                   | `joinedAfterStart` on the player round view                                                                        |
| `apps/server/src/domain/room/room-view.ts`        | project it                                                                                                         |
| `apps/game/src/features/player/player-round.tsx`  | the screen for the state                                                                                           |
| `presentation/i18n/dictionary-{en,fr}.ts`         | `error.joined_mid_round`, the screen's strings                                                                     |

## Decisions the session settled

- **The screen shows the round.** A seat that arrives too late to play sees what the
  room's own screen draws — the question, the clock, the board, everybody's
  name — with nothing to press, under one line: _Manche en cours. Tu joues à la
  prochaine._ (`watched-round.tsx`). It first carried a card and no scoreboard,
  on the argument that the big screen in the same room already showed both; a
  table playing at a distance has no such screen. The reveal and the final
  board stay the seat's own, as for everyone.
- **A question still open is answered.** A seat arriving on a quiz, a blind
  test, an atlas, an estimate, a higher or lower, a timeline, a think-alike or
  a most-likely round plays it with the time left (`takesLateAnswers`,
  `admitLateSeat`), at the same pay. The round never waits for it, so nobody at
  the table loses a second to it; a seat that stays silent is left out of the
  reveal and costs its team nothing. Under five seconds it watches: a form that
  leaves while the question is being read is worse than none. No line says so
  on its screen, since the question and the clock do. A race, a count, a board
  worked at from the start, a colour already hidden, a flash and a duel stay
  watched, and the refusal below stands for them.
- **The room around a duel watches on the same screen**, without the line: it
  is out of the round by the same stamp, and the badge says who plays. A pairs
  wave waiting its turn keeps the board of its own (`watchesTheRound`).
- **The host's roster does not mark them.** A 0-score latecomer ranks equal-last
  with somebody who played five rounds and scored nothing; the browser pass gave
  no reason to change that.

## How to tell it is done

- Four players in a typed round, a fifth joins mid-clip: the round still closes
  the moment the original four are done, and the fifth's screen says they are in
  from the next round rather than offering a field.
- A buzzer round where every seated player is locked out reveals, even with a
  phone that joined after the lockouts.
- The next round opens and the latecomer plays it like anybody else.
- A browser pass on a phone-width viewport, muted.

All five hold. The first four are `mid-game-join.test.ts`, which goes red on all
six tests when the stamp alone is removed; the last was driven at 320, 414 and
1920 in both locales and both palettes, on a quiz room so that nothing could
play a note.
