# Send each screen only what it draws

Kept from the abandoned 32-seat branch (`crowd-32`, dropped 30/11/2026). The
cap stays at `MAX_PLAYERS_PER_ROOM` = 24; none of this is built, and all of it
pays at 24 already.

## What was measured (30/10/2026, local `wrangler dev`, indicative)

A quiz round in `choice` mode, every seat answering at once.

| Seats | Burst → reveal | Received per screen per question | Largest snapshot |
| ----- | -------------- | -------------------------------- | ---------------- |
| 8     | 59 ms          | 22 KB                            | 4 KB             |
| 16    | 121 ms         | 64 KB                            | 7.5 KB           |
| 24    | 446 ms         | 127 KB                           | 11 KB            |

Every answer sends a `room.updated` to every socket, and a snapshot grows with
the table (~1.6 KB plus ~0.4 KB a seat): a question costs about
`seats² × 0.2 KB` per screen. Re-measure on a quiet machine before trusting
the curve.

Mid-round, another seat's answer changes nothing on a player's screen but the
"N answers out of 24" strip, yet that player is sent the whole snapshot
(players, round, settings) once per answer.

## The work

1. **Coalesce broadcasts.** One snapshot per ~50–100 ms window rather than one
   per frame. Keeps "whole snapshot, never a delta", and turns a burst of 24
   answers into 2–3 sends.
2. **Trim the player's view to what its screen draws.** Mid-round a player
   needs the answered count and its own state, not every player record and
   the full settings. Still a whole snapshot, a smaller one per role: read
   `docs/game-catalogue.md` and the `realtime-protocol` rule first.
3. **Stamp on arrival before any work.** Read the clock first in the message
   handler, so a queue of broadcasts never delays a buzz's or a reflex
   press's stamp.

## Why it matters beyond bandwidth

A room handles one message at a time. A buzz arriving during an answer burst
waits behind every broadcast before it is stamped (order between buzzes is
kept), and in Reflex queued work adds straight to later presses' reaction
times. Measure that at 24: sockets pressing at a controlled spread after the
flip, stamped against sent.

Done when, at 24 seats, the reveal lands under ~150 ms, a reflex stamp drifts
under ~10 ms and a screen receives under ~250 KB per question.
