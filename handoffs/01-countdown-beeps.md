<!-- cspell:words décalés UNE SEULE MANCHE où était entend même horrible véritables secondes compte zéro être réellement espacés vraie Répare -->

# 01 — Schedule the 3-2-1 beeps on the audio clock

> « Les bips sonores du timer "3, 2, 1" sont ENCORE décalés. […] y avait pas
> UNE SEULE MANCHE où c'était bon. Des fois y en a deux trop rapprochés, des
> fois y en a un qu'on entend même pas […]. Il faut que ce soit 3 véritables
> secondes (4 si on compte le zéro peut être ?), et que les bips sonores
> soient réellement espacés d'une vraie seconde. Que ce soit premium quoi. »

Played on a TV wall as the speaker, every round, every game.

## Why every earlier fix failed

Three sessions (c5855b2b, 88813059, c457f3d8) moved thresholds; none touched
the scheduling model, which is the bug:

- `apps/game/src/presentation/audio/timer-cue.ts:59-72` `playTick` starts the
  tone at `context.currentTime` — _now_, whenever a JS callback runs.
- `apps/game/src/presentation/timing/last-seconds.ts:229-296` `useLastSeconds`
  re-arms one `setTimeout` per second (`:288`), and its effect depends on
  `remainingMs`, recomputed every render (`currentDeadline` `:90-96`), so it
  tears down and re-arms on every render and every pong (`setClock` in
  `infrastructure/messaging/use-room-socket.ts:186-189`), moving `endsAt`.
- `markSecond` (`:164-195`) drops a second begun more than
  `LATEST_TICK_MS = 150` ago (`LATEST_COUNT_IN_TICK_MS = 600` for the first).

So: the countdown snapshot lands after the count has begun (the server opens
the round with `countdownMs` left, `apps/server/src/infrastructure/messaging/round-conductor.ts:447-450`,
`waitToOpen` `:1354-1371`) → the "3" beeps up to 600 ms late and the "2" on
time: **two beeps too close**; later than 600 ms → **the 3 is silent**. A
busy TV main thread (view transition, the stage mounting, the clip
buffering in `round-audio.ts`) slips a timer past 150 ms → **the 2 or the 1
is silent**. A 60 ms tone at `0.12 × volume` under the `lively` soundtrack
(`packages/core/src/room/ambient-music.ts:18`) may also be masked.

## Decided

1. **The whole count is scheduled once, on the audio clock.** When a deadline
   first appears (keyed by its id and `startsAt`, never by render), compute
   `endAt = context.currentTime + remainingMs / 1000` and create every tone
   with `start(endAt - s)`. Cancel them (`stop(0)`, `disconnect`) when the
   deadline goes (pause, a buzz, the round dropped). The audio thread then
   holds exactly 1.000 s between beeps whatever the page does. Read the clock
   offset once per deadline; `remainingMs` leaves the effect's dependencies.
2. **The client hears the whole count.** The countdown snapshot must reach
   the speaker before the "3": the server stamps `startsAt` with a lead
   (a silent ~400 ms before the 3, measured on a busy wall, not guessed), so
   no beep is ever late or dropped. Check what this does to Reflex's
   published `flipsAt` and the blind test clip's start (`round-audio.ts`
   `:430`, `:864`) — they read the same `startsAt`.
3. **A fourth tone on zero** — the « go », lower and longer — is Adrien's
   own suggestion; land it. Beep length and gain raised enough to carry over
   the soundtrack (try ~100 ms), or the soundtrack ducked for the count.
   Nothing here is judged by ear (the browser stays at volume 0): measure the
   schedule (below) and compare the peak gains with the soundtrack's.
4. The digit on screen (`presentation/components/countdown.tsx:86-113`)
   follows the same `endAt`, so picture and sound cannot drift apart.
5. The round's own last seconds, the floor and Petit Bac's use the same hook:
   same scheduler, rebuilt on each snapshot keyed by the deadline id (a buzz
   pauses the round clock).

## Check

- A unit test with a fake `AudioContext` recording every `start(at)`: four
  tones exactly 1 s apart, none in the past, a deadline repeated across
  renders and pongs schedules nothing twice, a pause cancels them. Break it
  once on purpose.
- Update `last-seconds.test.ts` (the 150/600 ms thresholds go away with the
  model) and `room-engine.test.ts` (the lead on `startsAt`).
- In a muted browser (`melee:volume` = `'0'` before the first navigation),
  wrap `AudioContext.prototype.createOscillator` from an init script to log
  each `start(at)` against `currentTime`, and run ten rounds with a wall and
  with the console as speaker: every gap 1.000 s, every first tone scheduled
  in the future.
- CHANGELOG entry; `docs/` wherever the countdown's timing is described.
