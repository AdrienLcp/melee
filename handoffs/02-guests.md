<!-- cspell:words Invité invité rescannait -->

# 2 — A guest who leaves and comes back is a new guest

> « Clara jouait sur un iPhone. Quand elle partait du navigateur et revenait
> (peut-être qu'elle rescannait le QR code), ça lui ouvrait une nouvelle
> "instance" avec un nouveau pseudo "invité" incrémenté. C'est voulu ? »

## What the code does

1. **In the lobby, it is what the code asks for, and it is the defect.**
   `isSeatOnlyAnArrival` (`apps/server/src/domain/room/room-service.ts`) frees
   an unnamed guest's seat the moment its socket closes (`socket-handler.ts`,
   near 3357), and `dealGuestSeat` never deals a number twice. An iPhone closes
   the socket of a browser sent to the background: she comes back under the
   same session id, and is dealt the next number.
2. **Mid-game**, the seat is kept and the same browser finds it again, up to
   `ABANDONED_SEAT_MS`, ten minutes (`packages/core/src/room/seat-presence.ts`).
   Past that the seat and its score go.
3. **Another browser is another person.** The session id is in `localStorage`:
   a private tab, or a QR code opened by an app's own browser rather than
   Safari, does not hold it. Then the first seat stays, away, beside the new
   one. Nothing on the wire can tell the two apart.

Adrien does not know which one it was. 1 fits « incrémenté » by itself; 3 also
leaves a greyed duplicate in the standings.

## Proposed

- For 1: the room remembers the number it dealt to a session, and a guest
  coming back under it takes the same one. The seat is still freed at once, so
  a screen that opened the link and left holds up nobody. Digest whatever is
  stored as the room's other secrets are (`secret-digest.ts`), and drop it with
  the room.
- For 2: check the ten minutes against a real break in an evening. The room
  itself waits an hour for its host.
- For 3: weigh offering a returning screen the away seats of the table (_Tu
  étais Invité 4 ?_). It lets anybody take an away seat, so it is a proposal to
  Adrien with its cost, never built unasked.

## Done when

A server test closes and reopens a lobby guest's socket under one session id
and reads the same number, and a second session is still dealt the next one.
Then the same thing on a local copy at phone width: load, close the tab, open
the link again, in the lobby and mid-round.
