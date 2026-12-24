# Stage 15 — A chat in the room, and public rooms

**A chat is built, since 24 December 2026; public rooms are declined.** The
chat was refused here in August on the ground that everyone sits in one room.
A player who joined a table from another city is what reopened it.

## A chat in the room — built, as bubbles the host governs

A table talks in bubbles over its pawns: sixty characters, or one of eight
emotes sent by name. Two settings on the console's room tab decide it
(`settings.chat`), remembered from one evening to the next: **what** — texts
and emotes, emotes alone, or nothing — and **when** — between rounds, or all
the time. The server applies both to every frame (`isChatAccepted`); a screen
only hides what would be refused.

What the refusal got right is what shaped it:

- **It never competes with a round unless the host says so.** Between rounds is
  the default: closed from the countdown to the end of the round.
- **Free text among children is the host's call**, taken back at once from any
  phase. Emotes alone leave nothing to moderate.
- **It is not a log.** A message is an event, `room.chat`, beside the snapshot
  and never in it: shown for five seconds, kept nowhere, not replayed to a
  screen that reconnects.

Twenty-four seats talking together stay legible because no bubble ever covers
another (`bubble-placement.ts`): one with no room near its seat waits, ten
seconds at most, then is dropped. A seat the screen draws nowhere speaks beside
the corner menu, one at a time on a phone, since the question is under it.

## Public rooms, and a list of them — no

The idea: choose public or private when creating a room, and list the public ones
so strangers can join.

Cost was the stated worry. It is real — Render's free tier, one process, rooms in
memory — but it is the **least** of the reasons, and leading with it would hide
the two that actually decide it.

1. **The blind test is structurally unplayable by a stranger.** Audio only ever
   plays on the host screen, and `PRODUCT.md` calls that "deliberate and
   permanent". A public room for the flagship game hands someone a buzzer and no
   music. The quiz would survive it, since both screens render the question — but
   shipping a front door that works for one game on the shelf and not the first
   one is not a feature, it is a trap.
2. **There is no identity layer, and children are a named audience.** No
   accounts, free-text nicknames, no reporting, no blocking, no history to ban
   against. A public list is an invitation for strangers to enter a family's
   game. That is not fixable with a flag on room creation: it needs accounts,
   moderation and a reporting path — which is a different product, not a feature
   of this one.
3. **Griefing is free.** 24 seats and no authentication, so a listed room can be
   filled or nickname-spammed by anyone who reads the list. Today the only
   defence is that somebody has to _tell_ you the code: 28⁴ is 614 656
   combinations, thin protection on its own, and a directory removes even that.
4. **Rooms do not survive a restart** and live in one process. A public directory
   promises a permanence the server does not have and was deliberately not given.

**What people actually want from "public" is matchmaking** — a way to play when
nobody is around. That is a real want and a real product, with the accounts,
moderation and persistence that come with it. It is not this one.

### What is worth building instead, and it is nearly free

**The private half, as a lock the host controls.** Two gaps found while auditing
this, and they fit together:

- **A player can join in any phase.** `JoinError` in `room-service.ts` is
  `room_full | nickname_taken` and there is no phase guard, so a stray scan of a
  QR code still on screen walks into a game in progress and appears on the
  scoreboard.
- **`room_closed` already exists** in `error-code.ts` and in both dictionaries —
  _"L'hôte a fermé le salon."_ — and **nothing in the server sends it**. The
  vocabulary for this is built and dangling.

So the useful half of "private" is a host toggle that refuses new players,
answering with the code that is already written. It needs no choice at creation
time, no directory, and it retires a protocol code that currently means nothing.

**Both premises have since expired, and the candidate with them.**
`host.closeRoom` sends `room_closed` on disband, so the code means something
now. And joining mid-game is **wanted**: a phone that arrives during a round
takes a seat, sits out the round in play, and answers from the next one — which
is what a room where people drift in and out of the kitchen actually does. The
lock is not built and is not on the list; what the audit really found was the
round in play needing to know who was in it when it opened, and that is
[stage 17](17-mid-game-join.md).
