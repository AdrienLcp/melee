# The realtime protocol

Defined in `packages/protocol`, spoken over `ws://…/ws/rooms/:code`. Every frame
is JSON, validated against a Zod schema on arrival, at both ends.

For the rules a contributor must follow, see
[`.claude/rules/realtime-protocol.md`](../.claude/rules/realtime-protocol.md).
This page is the format itself.

## Opening a socket

```
client ──▶  { "type": "time.ping", "clientSentAt": 1786215000123 }
server ──▶  { "type": "time.pong", "clientSentAt": 1786215000123,
              "serverTime": 1786215000160 }

client ──▶  { "type": "hello", "protocolVersion": 1, "role": "player",
              "sessionId": "3f2a…", "nickname": "Alice" }
server ──▶  { "type": "welcome", "protocolVersion": 1, "sessionId": "3f2a…",
              "serverTime": 1786215000171, "view": { … } }
```

`time.ping` is answered **before** `hello`, so a client can start estimating the
clock before its seat is asked for.

**A `hello` may say no name.** A player's `hello` carrying no `nickname` is
seated as the table's next **guest**: the seat's public view carries
`guestNumber`, and its `nickname` is the server's own wording of it
(`Guest 3`), which no screen prints — each one writes the guest in its own
language from the number (`useGuestsNamed`), so one seat reads _Guest 3_ on
an English screen and its French on the phone beside it. The number is the
table's: dealt from the room's `guestsDealt`, never handed to a second
session, a freed seat's included, and given back to the session it was dealt
to (`guestNumbers`) — an iPhone closes the socket of a browser sent to the
background, and its player is the same guest on the way back. `player.rename` gives the seat a name of its own and drops
the number for good. A host's `hello` takes a guest seat only when it says
`takesGuestSeat: true` — a console with no name is the ordinary console that
is not playing — and a session already holding a seat keeps it whatever the
`hello` carries, so a console seated as a guest comes back to its seat with
nothing stored. A guest seat whose screen leaves **in the lobby**, with
nothing scored, is freed at once rather than kept away: nothing of it but
its number is worth coming back to, and a lobby would fill with the seats of screens that
only opened the link. **No seat may take a guest's wording as its name**, in
any of the three languages a screen writes it in — _Invité 2_, `guest 2`,
`CONVIDADO2`, case, accents and spaces aside (`guestNumberRead`): a name is
printed as typed and a guest as its number, so the two would read the same
on one screen and not on the next. A `hello` or a `player.rename` carrying
one is refused `nickname_taken`, whether or not that guest sits there (the
screen then says the name is kept for guests, `nicknameRefusalKey`) — or
`nickname_of_away_seat` when that guest's screen is away, which is the offer
to take its seat back. A guest sending its own number is left the guest it
is.

`sessionId` is minted by the client and stored per room and role. Replaying it
reclaims the same seat and score — after a reload, a screen lock, or a lost
signal. It is also what makes React's StrictMode double-mount harmless: the
second socket is a reclaim, not a stranger.

**A claim can be lost while the seat is not.** The id lives in the browser's
own storage, so a device comes back under a new one whenever it comes back
through another storage: the QR code opened in a scanner app's built-in
browser, then the link handed on to the real browser; a private window; a
fatal refusal that voided the claim. That is the likeliest reading of the
family evening's _she came back at 0 with the old seat still there_ — the old
seat stayed (so not `host.removePlayer`, which deletes it), and her name was
refused `nickname_taken`, so she typed another. **A name held by an away seat
is that seat's player far more often than a namesake**, so the join is refused
`nickname_of_away_seat` instead, and the same name sent again with
`takesBackAwaySeat: true` takes the seat over — its id, score, team and ready —
under the new `sessionId` (`joinAsPlayer`). Never a seat whose screen is there,
never the console's own, and a console's seat form is answered
`nickname_taken` as before: it offers no seat to take back.

`hello` must be the first non-ping frame. Anything else closes the socket.

`hostToken` is the room's own secret, minted with the room and returned by
`POST /api/rooms` to whoever opened it — the one place it reaches a client, and
never on a room view. A host claim carrying it is granted whatever else is
connected, and the console that was there is sent a fatal
`host_already_connected` of its own: **the token is what makes a takeover
undoable**, in both directions. Without one, a second console is refused while a
socket is attached (`host_already_connected`) and for `HOST_RECLAIM_GRACE_MS`
after the last one dropped (`host_reconnecting`), which is the Wi-Fi blink and
the closing lid. Past that window a session holding a seat it took before the
console left takes it, because a room nobody can pick up is a party ended by a dead battery
— and the console that holds no token claims with this device's seat at that
table, name and all, so the rescuer keeps their seat and score. The code alone
is never enough: four characters read aloud would hand a stranger every answer
once the console blinked, so an unseated session is refused `host_reconnecting`
for as long as the room lives. So is the code then a seat: a seat joined after
the console left, or an away seat taken over by its name since
(`takesBackAwaySeat` stamps it afresh, and shows no new seat on any screen), is
refused too, and a room no console ever claimed is handed to nobody.

A console hands itself to another device the same way: its menu offers
`/host/:code#host=<token>`, the fragment no request carries, and the device
that opens it keeps the token and claims with it. The screen that offered it
reads the `host_already_connected` that follows as its cue to reopen as the
wall, on the token it still holds — a client decision, nothing on the wire.

### The wall

`role: 'wall'` is the room's own screen — a television, a projector, a laptop
turned to face the sofa — which shows the game and holds no secret, no control
and no seat. It is a third role rather than a flag on the host, so every check
written for _the_ host leaves it out without being touched: it is not a presence
(`isHostConnected`), it cannot send a `host.*` frame (`host_only_action`), a
token claim neither displaces it nor is displaced by it, and its arriving or
leaving freezes and resumes nothing. The console learns it is there from
`isWallConnected` on its view, and which screen sounds from `walls`.

A wall is admitted on a **wall key** the room handed out, and refused a fatal
`wall_not_paired` without one, because it carries the clip and the clip's URL
names the track. The room's token admits one too — the device hosting the room
opening a wall itself, or a wall paired before keys — but a paired screen never
holds it, since a screen on the wall holding it could open the console. It
reaches its key by **pairing**: `POST /api/walls` hands the waiting screen a
six-character code to display and a secret to keep; the host's device posts the
code with the room code and the token to `/api/walls/:code/pair`, and the room
mints the key (`issueWallKey`); the screen, polling with a `POST` to
`/api/walls/:code` carrying the secret in its body (the request log keeps every
address), collects the key once and the pairing is gone. The code can sit on a
screen the whole room reads, because it pairs nothing without the token beside
it.

**Secrets are kept as digests.** The room stores the SHA-256 of its token, of
every session id and of every wall key (`digestOf`, `secret-digest.ts`), never
the value: `hello` digests the session id it carries before the room reads it,
so a wall id the console sees is a digest too, and a token is compared digest to
digest in constant time. A room stored before is digested as it is read
(`withDigestedSecrets`). The pairing keeps the waiting screen's secret as a
digest, and the key itself only until it is collected.

The wall **sends nothing but its hello**, and nothing it receives names an
answer before the reveal.

A room takes **any number of walls**, and one screen is the **speaker** — the
console or one wall: by default only that one plays the clip and the cues,
because two speakers a few metres apart are an echo, never in time. The host
picks it with `host.chooseSpeaker` (`{ kind: 'console' }`, `{ kind: 'wall',
wallId }` or `{ kind: 'everywhere' }`), kept on the room as `sound.speaker`. Each broadcast names it afresh
(`electSpeakerWall`, over `speakingWallOf`): the picked wall while it is there;
otherwise the wall already sounding keeps it — held on its connection and its
hibernation attachment, never read off the order of the sockets — so a pick
that left does not shuffle the sound among the rest; otherwise the first wall.
A pick of the console silences every wall, and with no wall the console sounds.
Every wall arms its sound on arrival, so the heir plays at once.

`everywhere` is for a table that is not in one room: `soundsEverywhere` on
every view turns the sound on on each screen, a player's included, and one
speaker is still elected as above to answer for the clip's end and its faults.
Either way it is a default. A screen's owner turns its sound on or off there
(`useOwnSoundChoice`), and that choice holds through a change of the host's
until they go back to what the room does.

Each wall gets a **number** as it arrives, the lowest no other wall holds
(`freeWallNumber`), and shows it once there is a second to tell it from
(`wallNumber`, `wallCount` and `isSpeaker` on the wall's view). The console
lists them in `walls` — `id` (the wall's session id, kept per tab in
`sessionStorage`, so a reload keeps it and a second tab is a second wall),
`number`, `isSpeaker`; none speaking means the console is. It still
counts them through `wallCount`.

The **room volume** is `volume` on the host's and the wall's views, 0 to 1,
set with `host.setVolume` and played by whichever screen is the speaker. It is
`null` until the console says, and the console says on its first view with the
level it last left a room at (`melee:volume`, the console's alone now): a wall
has no slider of its own.

A **silent clip** is reported by the speaker itself with
`speaker.reportClip` — `{ roundId, fault }`, `fault` one of `blocked` (no press
armed that screen), `unreachable` (the file would not load: an element `error`,
or `play()` refused with `NotSupportedError` on an element already allowed to
play) or `stalled` (told to play, position still for `CLIP_STALL_MS`), and
`null` once it moves again. The host and a wall may send it; the server keeps
it only from the screen sounding and only for the round on screen, and the
host's view carries it as `silentClip` with the wall's number — `null` for the
console. A report outlives neither that round nor that speaker, so nothing
clears it. It exists because a clip that fails looks exactly like one that
plays, and the wall that usually sounds is the screen the host is not watching.

Two fallbacks stand before a report. The speaker loads a clip that would not
sound **once more** on its own (`clipRecoveryFor`) — the element alone, never the
page, which would lose the press that armed it — and reports only if that
fails too. A clip reported `unreachable` or `stalled` **during the countdown**
is then replaced by the server instead of shown (`replaceUnplayableClip`): the
same track asked for again, since a preview URL is signed and expires, and
another track drawn when the URL comes back unchanged. The round keeps its id —
nobody is stamped on it until the clip starts — and a pick round deals fresh
candidates, since nothing can be answered before `playing`. The countdown's
deadline waits on the swap (`isDrawing`), and a swap that lands past the start
pushes it to a second from then. One swap per round: a replacement that fails
too is reported like any clip. Once the round plays, nothing is swapped, because
players are already answering that track.

The console lets them go with `host.dismissWall`: every wall is sent a fatal
`wall_dismissed`, unregistered, and the room published, so the console is the
speaker again. Every wall key the room handed out is forgotten, so a screen let
go never gets back in with its own, and the screen leaves its room's address for
`/wall`. The token is not rotated: no screen paired since wall keys held it.
A wall paired before them was handed the host token itself and still holds it,
so `host.dismissWall` lets it go but cannot keep it out until the room ends,
a day at most.

## Client → server

| Type                       | Sent by          | Payload                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `hello`                    | both             | `protocolVersion`, `role`, `sessionId?`, `nickname?`, `takesGuestSeat?`, `pawnColour?`, `pawnHead?`, `hostToken?`, `takesBackAwaySeat?` — a player saying no `nickname` is seated as a guest, a host only with `takesGuestSeat`; the piece is asked for a new seat only, its head round when `pawnHead` is absent; the last takes the away seat holding `nickname`                                                                                                                                                                   |
| `time.ping`                | both             | `clientSentAt`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `player.leave`             | any seat         | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `player.rename`            | any seat         | `nickname`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `player.chooseTeam`        | any seat         | `teamId` — under `chosen` teams only                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `player.recolourTeam`      | a seat in a team | `colour` — repaints the seat's own team                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `player.recolourSeat`      | any seat         | `colour`, `head` — changes the seat's own piece; `head` reads as `round` when absent, as a tab on the build before heads sends it                                                                                                                                                                                                                                                                                                                                                                                                    |
| `player.ready`             | any seat         | `isReady` — between two rounds; dropped in a countdown or under `hostOpensNextRound`, refused `wrong_phase` once the round plays                                                                                                                                                                                                                                                                                                                                                                                                     |
| `player.chat`              | any seat         | `content` — `{kind:'text', text}`, 60 characters at most, or `{kind:'emote', emote}` from the fixed list; refused `wrong_phase` when `settings.chat` does not let it be said now, `chat_too_fast` within `CHAT_COOLDOWN_MS` of the seat's last                                                                                                                                                                                                                                                                                       |
| `round.flag`               | any seat, host   | `isFlagged`, `roundId` — the revealed question of a game dealing from a bank, to look at again; one per seat and one for the console, counted on its row in `rounds`, refused `invalid_message` elsewhere                                                                                                                                                                                                                                                                                                                            |
| `player.buzz`              | player           | `roundId`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `player.answer`            | player           | `roundId`, `answer` — `{kind:'choice', choiceIndex}`, `{kind:'typed', guess}` or `{kind:'point', point}` — a marker on the world map, `{ latitude, longitude }` in degrees                                                                                                                                                                                                                                                                                                                                                           |
| `player.stake`             | player           | `roundId`, `stake` — `duo`, `square` or `cash`, once a round in a `staked` one; see _A stake buys the candidates_                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `player.lean`              | any seat         | `roundId`, `answer` — `{kind:'colour'}`, `{kind:'point'}`, `{kind:'order'}`, `{kind:'move'}`, `{kind:'number'}`, `{kind:'typed'}`, `{kind:'word'}`, `{kind:'letters'}`, `{kind:'calculation'}` or `{kind:'match'}` in `player.answer`'s shape, or `null` to take it back: what the screen holds and has not sent, see _A lean is not an answer_                                                                                                                                                                                      |
| `slate.write`              | player           | `roundId`, `itemIndex`, `answer` — an upsert of one line; `''` clears it                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `petitbac.write`           | player           | `roundId`, `categoryIndex`, `answer` — an upsert of one line of the sheet, at most 60 characters; `''` clears it                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `petitbac.stop`            | player           | `roundId` — a full sheet closing everyone's, `PETIT_BAC_STOP_GRACE_MS` later                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `petitbac.vote`            | player           | `roundId`, `categoryIndex`, `rowKey`, `refuses` — a refusal of a row of the category being voted, or one taken back                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `petitbac.doneVoting`      | player           | `roundId`, `categoryIndex` — the seat has read the category being voted                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `blacksquare.tick`         | player           | `roundId`, `cell` — a cell index or `'blackWord'` — and `isTicked`; the keeper of a spoken black square alone, the black word once and for good                                                                                                                                                                                                                                                                                                                                                                                      |
| `host.updateSettings`      | host             | `settings`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `host.setDecks`            | host             | `decks` — one per `lineUp` entry by index, `null` for none: the evening's own content, lobby only (`wrong_phase` after), refused `invalid_message` unless every deck fits its entry (`deckProblems`); never echoed, see _An evening's decks_                                                                                                                                                                                                                                                                                         |
| `host.setOwnLines`         | host             | `ownLines` — `{ challenge, mostlikely }`, every line the console's host wrote ahead, sent whole on the first view and after each edit, in any phase; every entry of the game deals them after its own deck and before the bank, each once (`ownLineId`); never echoed, see _An evening's decks_                                                                                                                                                                                                                                      |
| `host.startRound`          | host             | `slateKeys` (optional) — the slate's prepared answer key, read by that game alone; `challengeText` (optional) — what a challenge asks the table, at most 140 characters; `challengeAt` (optional) — the slot of `challengeHand` an untyped challenge opens on, the first by default; `isChallengeSaidAloud` (optional) — an untyped challenge opens on no line, the host announcing it; `innerclockTargetSeconds` (optional) — how long an inner clock round asks the table to count, 10 to 180, drawn between 20 and 60 when absent |
| `host.judge`               | host             | `roundId`, `playerId`, `verdict`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `host.reveal`              | host             | `roundId`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `host.clearLockouts`       | host             | `roundId`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `host.controlClip`         | host             | `roundId`, `action` (`pause`, `resume`, `restart`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `host.pause`               | host             | `roundId`, `isPaused`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `host.addItem`             | host             | `roundId`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `host.setItemKey`          | host             | `roundId`, `itemIndex`, `key` — `''` clears it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `host.revealItemKey`       | host             | `roundId`, `itemIndex` — a closed item with a key; it joins `round.content.revealedKeys`                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `host.closeItem`           | host             | `roundId`, `itemIndex`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `host.collectSheets`       | host             | `roundId` — closes every item still open                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `host.showItem`            | host             | `roundId`, `itemIndex`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `host.judgeGroup`          | host             | `roundId`, `itemIndex`, `groupKey`, `verdict` — `{kind:'single', isCorrect}`                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `host.cancelStop`          | host             | `roundId` — takes a Petit Bac stop back and reopens every sheet on the time it left, until the vote moves past its first category                                                                                                                                                                                                                                                                                                                                                                                                    |
| `host.strikeRow`           | host             | `roundId`, `categoryIndex`, `rowKey`, `isStruck` — strikes a Petit Bac word out over the votes, or puts it back, on any category the vote has reached and through the reveal                                                                                                                                                                                                                                                                                                                                                         |
| `host.mergeGroups`         | host             | `roundId`, `from`, `into` — two think-alike crowd keys: puts one group into another at the reveal and pays the round again; refused outside `revealed`, into itself, or into a group that is itself merged                                                                                                                                                                                                                                                                                                                           |
| `host.splitGroup`          | host             | `roundId`, `key` — takes a merged think-alike group back out, with whatever was merged into it, and pays the round again                                                                                                                                                                                                                                                                                                                                                                                                             |
| `host.nextCategory`        | host             | `roundId`, `categoryIndex` — settles the Petit Bac category being voted and opens the next, or the reveal after the last                                                                                                                                                                                                                                                                                                                                                                                                             |
| `host.drawTeams`           | host             | `assignment` — one list of `playerId`s per team, in team order                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `host.renameTeam`          | host             | `teamId`, `name`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `host.recolourTeam`        | host             | `teamId`, `colour` — a pawn token, 1-based; `colour_taken` when another team holds it                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `host.recolourSeat`        | host             | `playerId`, `colour`, `head` — under `player.recolourSeat`'s rules                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `host.moveSeat`            | host             | `playerId`, `teamId`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `host.adjustScore`         | host             | `target` — `{kind:'team', teamId}` or `{kind:'seat', playerId}`, `change` — `{kind:'points', points}` signed in board units, or `{kind:'cases', cases}` signed, the room's mode                                                                                                                                                                                                                                                                                                                                                      |
| `host.awardPlaces`         | host             | `roundId`, `places` — `[{ target, place }]`, `target` as `host.adjustScore`'s, `place` 1, 2 or 3                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `host.awardTeams`          | host             | `roundId`, `verdicts` — `[{ teamId, verdict }]`, the verdict in the shape the game is judged in; a team left out had nothing                                                                                                                                                                                                                                                                                                                                                                                                         |
| `host.redealChallenge`     | host             | `at` (optional, the first by default) — another ready-made line in place of that slot of `challengeHand`, the dropped one left unplayed; `invalid_message` outside a challenge, `no_content_available` when the bank holds no other                                                                                                                                                                                                                                                                                                  |
| `host.nextRound`           | host             | `isDuel` (optional) — the next round is a duel, see _A duel is one round asked for_; `challengeText`, `challengeAt`, `isChallengeSaidAloud` (optional) — as on `host.startRound`; `innerclockTargetSeconds` (optional) — as on `host.startRound`; dropped in the countdown a table all ready opened                                                                                                                                                                                                                                  |
| `host.endGame`             | host             | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `host.playAgain`           | host             | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `host.keepPlaying`         | host             | — from the final board of an evening raced to the finish: scores and pawns kept, the finish no longer ending it; `host.startRound` follows                                                                                                                                                                                                                                                                                                                                                                                           |
| `host.changeGame`          | host             | — from any phase but the lobby: same seats, scores at zero, nothing planned; `wrong_phase` in the lobby                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `host.removePlayer`        | host             | `playerId`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `host.closeRoom`           | host             | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `host.dismissWall`         | host             | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `host.chooseSpeaker`       | host             | `speaker` — `{ kind: 'console' }`, `{ kind: 'wall', wallId }` or `{ kind: 'everywhere' }`, see _The wall_                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `host.setVolume`           | host             | `volume` — 0 to 1, the room's, played by the speaker                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `speaker.reportClip`       | host, wall       | `roundId`, `fault` — the speaker's clip silent (`blocked`, `unreachable`, `stalled`) or `null` again; dropped from any other screen                                                                                                                                                                                                                                                                                                                                                                                                  |
| `speaker.clipEnded`        | host, wall       | `roundId` — the revealed clip played out; dropped from any other screen                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `host.testSound`           | host             | `url` — a Deezer preview (`*.dzcdn.net` alone) the speaking wall plays as a sample, from the lobby; `wrong_phase` past it                                                                                                                                                                                                                                                                                                                                                                                                            |
| `host.stopSoundTest`       | host             | — cuts the wall's sample short                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `speaker.reportSoundCheck` | wall             | `checkId`, `outcome` (`heard` or a clip fault) — kept as `soundCheck` on the host view, from the speaking wall and the check last sent alone                                                                                                                                                                                                                                                                                                                                                                                         |
| `host.identifyWalls`       | host             | — every wall flashes its own number for two seconds; an event, so a wall that reloads later does not flash                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `wall.reportShape`         | wall             | `aspect` — the viewport's width over its height (0.15 to 6), on open and once a resize settles; listed as `aspect` on that wall's `WallScreen`, which the console draws as a rectangle                                                                                                                                                                                                                                                                                                                                               |

**The `player.` prefix names the seat, not the role.** `player.leave` and
`player.rename` are the two a console holding a seat sends as well, which is why
neither is in `HOST_ONLY_MESSAGE_TYPES` and why both guard on
`connection.playerId` rather than on `connection.role`.

### A pick may change until the round closes

In a `choice` round, and for a duo or a square of a `staked` one, a second
`player.answer` replaces the seat's pick (`changePick`): one press sends it,
so a thumb that slipped had cost the round. Three things keep it from being a
retry:

- **No verdict before the reveal.** `yourVerdict` stays `null` for a pick
  (`isHeldPick`) — a seat told it was wrong would press the next one.
- **The clock pays the last change**, never the first press. The same
  candidate sent again changes nothing, its time included.
- **The round still closes as the last seat answers**, so that seat has
  nothing left to change.

`round.yourPick` is the candidate the server holds, as its place among the
`choices` the reader was handed; the screen falls back on it when a change was
refused or lost with its socket. No other screen sees that a pick moved.
In _Cinq indices_ a pick may change until its **clue** closes, and be taken
back: see that game's own section.

### A lean is not an answer

`player.lean` saves what a seat's screen holds before it is sent — the colour
on the picker, the pawn on the map, the cards in their order, the stick laid
in a new place, the number in the field, the line typed, a full row of a
mystery word — on a trailing
throttle as it moves, which gives way as the round's clock runs out
(`leanDelayMs`): a change held back is sent `LAST_LEAN_LEAD_MS` before the
screen's close, and every change after that goes at once, because the screen's
clock trails the server's by a trip and the server pays only what reached it
before its own. There is no grace after the close. It ends nobody's round, so it stays off `attempts` and
`everyoneIsDone` never counts it; it is graded as it lands, so closing the round
measures no pawn. When the round closes, every seat still in the room with a
lean and no attempt is paid on its last lean, flagged `isUnsent` on its award,
with **no speed bonus**: it did not answer, it ran out — nor is any answer in
a round opened while the room's `paysForSpeed` was off. A sent answer is never
replaced, and a lean after one is refused `already_buzzed` — save in the two
games a seat sends as often as it likes: the word left on a longest-word row
replaces the seat's when longer, and the calculation of the made tile nearest
the target on a make-the-number rack replaces it when nearer, both flagged
`isUnsent`. A calculation lean no screen could build is refused
`invalid_calculation`. A picker never
touched sends nothing, so the neutral grey is never a guess.

**What the screen holds as the clock runs out is the seat's answer**, in
every game whose answer is edited before a press sends it: a player who
found it one second short of the press loses nothing. That reaches the
games a seat tries as often as it likes too. A typed line still in its field
— quiz, blind test, black square — and a full-length mystery-word row are
graded at the close as **one last try**, after every try the seat sent: a
lean is accepted between two tries, graded against what the seat already
holds, and deleted by the next try it sends. In the three games a row is
built on, a lean gives way only to a better one: a longest-word seat keeps the
longest word its row has spelled, a tile laid after it or the row erased, a
make-the-number seat the nearest number it has made, a merge undone or not,
and a mystery-word seat the last full word it wrote. A row that is not a word
is refused nothing, since nothing was sent. Five clues takes the
line at the end of each clue's window, guessed on that clue
(`takeUnsentFiveCluesLines`); a seat held until the next clue leans nothing
until it opens. A blank field is no answer. A choice, a vote and a
higher-or-lower pick are one press and have no draft.

A lean is refused wherever an answer would be, and answered with no frame when
kept: no view draws it, so it is committed and never broadcast — every seat
dragging at once costs the room no snapshot. Make the number is the one
exception: every screen pins each seat's value on the ruler, and a value left
on the rack is the one the close pays, so a seat's `values` entry is the nearer
of its sent calculations and its lean (`heldValueOf`) — the value, never the
steps — and a lean that moves it is broadcast, at most once a merge. It is not a floor frame, for the
slate's reason. A pawn lifted off the map sends `null`, which takes the lean
back: what the screen no longer holds is no guess — save in those three
games, where a word spelled or a number made stays the seat's. The order as dealt is never
sent either — only an order the seat has moved.

`player.buzz` carries **no timestamp**, and must never gain one. Ordering is
decided by arrival at the server; anything the client says about "when" is
clock-skewed and forgeable, and a blind test is decided by exactly that field.

The fairness this buys is bounded by network latency, which the clock handshake
measures but cannot remove. If that ever needs improving, the answer is
compensating with the _measured_ round trip the server already knows — never
trusting a number the client sends.

`verdict` is discriminated on `kind`, because what the host judged depends on
the game: `{kind:'halves', titleCorrect, artistCorrect}` for the blind test's
two independent claims, `{kind:'single', isCorrect}` for everything else. The
server refuses a shape the current game is not judged in — halves over a bare
buzzer would pay two points for one charade.

`host.clearLockouts` puts everyone who missed back in, mid-round. A blind test
round is a clip that runs out, so a lockout there expires on its own; a game
whose question the room owns has no such clock.

`host.controlClip` steers the clip under a blind test's reveal, and nowhere
else: before it the clip is the round's clock. It lands as
`round.content.playback` on every view — `isPaused`, and `restarts`, a count a
sounding screen plays the clip from the top on each time it moves — so it
reaches the speaker and every screen whose sound its owner turned on. Replaying the clip
cancels the reveal's hold: the next round waits for the host's press. A pause
or a resume leaves it running, so a table ready over a paused clip still opens
the next round — quieting the room is not taking the hand.

The speaker says when the revealed clip has played out with
`speaker.clipEnded` — `{ roundId }`, kept from the screen sounding alone and
for a revealed blind test round alone — and `playback.hasEnded` goes true: the
console then offers the replay and no pause, a press that would steer silence.
A pause or a resume arriving after it changes nothing, and a replay clears it.

`host.pause` holds the whole room — somebody left the table mid-round. It is
accepted from the countdown to the reveal and refused `wrong_phase` outside a
round, and pressed twice it changes nothing. It is the freeze a host walking
away already causes (`holdRoundClock`), so one flag covers every game: the
round clock and the answer window stop, the reveal's hold is cancelled, and no
round deadline falls due (`roomDeadlines`). It lands as `isPaused` on all three
views; every screen hides the round behind a paused card, and the speaker
pauses the clip. While it holds, every frame but the table's own business and
the exits — `player.leave`, `rename`, `chooseTeam`, `recolourTeam`, `recolourSeat`, `ready`, and the host's
`pause`, `adjustScore`, `renameTeam`, `recolourTeam`, `recolourSeat`, `moveSeat`, `drawTeams`,
`updateSettings`, `removePlayer`, `dismissWall`, `endGame`, `closeRoom` — is
refused `room_paused`: a verdict alone would put the clock back on. Letting
go resumes like a host coming back — the clip and the clock from where they
stopped, a countdown given back whole, a reveal's hold restarted — and a
console that reloads while paused comes back to a room still paused, because
the pause lives on the round, apart from the host's presence.

**A hold while a round plays moves `startsAt` on by its length**
(`takeHoldOutOfRound`, with the presses already in). The round's own clock
stands still under a hold, but an Inner clock count, the reflex flip, a
rush take and a swatch's showing are measured from `startsAt` in server time: left where it
was, ten seconds of pause were ten seconds on every count, and a flip due
during the hold was behind the room when it came back. A screen reads the
moved `startsAt`, `flipsAt` and `hidesAt` off the snapshot that lifts the hold.

**No round waits forever on a press.** Every game with a clock ends on it; the
ones without one end on the host: the bare buzzer and every timed game offer
`host.reveal` mid-round — Petit Bac's calls stop on the sheets, and its
vote moves on with `host.nextCategory` — a slate or a challenge is closed
from its own stage, a floor held with no window is judged. The inner clock, the reflex race
and the rush cap themselves — target × 1.25, the heat's press window, the burst — and the inner
clock's cap runs to minutes on a long count, so its console offers
`host.reveal` too, labelled as stopping the count, scoring what was pressed.

**An evening is a line-up, not a new object.** `settings.lineUp` holds the
entries ticked, each a game's whole settings arm, so two entries may share a
game — a blind test on the charts and one on film scores. `settings.game` is
the copy the next round is played on and `settings.lineUpAt` the entry it was
opened from; the kinds must agree, a room with no game has ticked none and
points at nothing (`lineUpHolds`, refused `invalid_message`), and the server
writes every accepted frame's `game` back into that entry
(`followedByLineUp`), so a setting changed in the fold belongs to the variant
from then on. One entry is a room playing one game, which is what every game's
front door opens. The draw between two rounds is the console's (`nextEntryAt`:
another game before another entry of the same one, never the entry just
played, and among the rest the first row of a cycle `spacedCycle` deals after
the rounds already played, so a game played two rounds ago waits its turn): it lands as an ordinary settings frame between the reveal and
`host.nextRound`, so the wall reads the next game off `settings.game` like
everything else. `POST /api/rooms` takes the `games` to open on — none from
home, one from a game's own page, or several opened as a line-up of four rounds
a game; it ticks kinds,
each opened on its defaults, because that request has no version handshake and
a tab opened before variants still posts. Teams, board and judge never travel
there: they are the host's, laid over the room by the console's first settings
frame.

- **Scores survive the switch.** Nothing a settings frame carries touches a
  seat's score; only `host.playAgain` starts them again.
- **Ready arms the next round, and only a whole table does.** `player.ready`
  sets `isReady` on the public seat between two rounds; opening a round clears
  every seat's. Every seat but the console's ready _and on screen_ arms the
  next round `READY_HOLD_MS` out (`settleReadyHold`). An away seat is still
  awaited and never counts as ready, so a phone put down mid-reveal holds the
  table rather than completing it; the host's next-round press goes on
  without it. The last reveal asks too, and its hold puts the final board up.
  A room whose `hostOpensNextRound` is on asks no seat at all:
  `player.ready` is dropped without a word, turning it on clears every seat's
  (which lets a hold the table armed go), and the player's screen folds its
  press away — only the host's press, or the setting's own hold, goes on.
- **A ready table opens the game, and plays it again.** In the lobby and on
  the final board `player.ready` is stored too, and every seat ready and on
  screen — one alone included, a game chosen, `hostOpensNextRound` off — stamps
  `readyStartsAt` on the room view, `READY_HOLD_MS` out (`settleTableStart`,
  on every publish). It is the lobby's `advancesAt`: the room has no round to
  carry it. The `start` deadline fires `countInMs` before it (and a blind
  test's draw lead before that), so the first round counts in where the bar
  ends; from the final board it replays the same evening first
  (`restartGame`), the table kept ready. A seat un-readying, leaving or going
  away clears it, a settings change in the lobby starts it over; `finishGame`, `restartGame` and
  `openRound` clear every seat's ready. The host's own start or replay still
  goes at once, and one crossing the deadline in `countdown` is dropped.
- **A count opens a silent beat early.** The countdown phase lasts
  `countInMs` (`@melee/core/time/count-in`): `countdownMs` plus
  `COUNT_IN_LEAD_MS` for a count of a second or more, so the snapshot reaches
  the speaker before its "3" whatever the alarm, the network and a busy wall
  cost it. `startsAt` is still the count's nought — the clip, Reflex's
  `flipsAt` and the round clock read it unchanged — and the token stays blank
  until `countdownMs` is left. The speaker lays every tone of a count on the
  audio clock as the deadline first appears (`useLastSeconds`, `timer-cue.ts`),
  once per deadline id, and calls off the ones still ahead when it goes.
- **Nothing counts down that will not be honoured.** The `start` and
  `advance` deadlines wait for the console, so neither ready hold is armed
  while it is away — `settleTableStart` and `settleReadyHold` read
  `isHostConnected` — and each is armed afresh, a whole hold, once it is
  back. A screen used to draw the lobby's countdown to zero under a console
  whose TV had gone to sleep.
- **A round that cannot open says so, and lets the table go.** A start or
  an advance refused — nothing left to deal (`no_content_available`), a
  spoken round short of a second team (`spoken_needs_two_teams`) — goes
  through `refuseOpening`: the console is told, every seat's ready and the
  reveal's hold are cleared, and `openingRefusedFor` on every view says why
  until a round opens, the settings change or a seat presses ready again. It
  used to keep `readyStartsAt`, already past: the deadline fired again on
  every wake, refused the same way, a countdown stuck at zero on every
  screen. A music catalogue that did not answer
  (`music_source_unavailable`) is retried under a countdown restarted, and
  says so the same way.

**Teams are the shell's, and no game's arm learns what one is.**
`settings.teams` is `off`, or `drawn`, `chosen` or `aloud` with a `count` of
2–6. Under `drawn`, `chosen` or `aloud` the room holds that many teams,
`team-1` onwards, each coloured by its pawn and named `null` until the host
names it, so every screen says the name its own dictionary gives the colour.

- **Who decides the teams.** `host.drawTeams` sends the whole deal; the console
  shuffles and the server checks it is a partition of the seats into non-empty
  teams within one seat of each other (`isFairDeal`). Under `chosen` each seat
  sends `player.chooseTeam` instead, as often as it likes in the lobby, and
  once afterwards if it arrived holding none.
- **Nobody waits on a phone.** A seat still without a team when a round opens is
  placed by the late-seat rule — the team with the fewest _connected_ seats,
  the first on a tie — and so is one arriving under `drawn` once there is a
  deal to join. Before the first deal the lobby is still filling, and a seat
  waits for it.
- **The lobby is the only place the teams change wholesale.** A settings frame
  that moves `teams.kind` or the count, and a deal, are `teams_locked` past it;
  `host.moveSeat`, `host.renameTeam` and `host.adjustScore` are allowed in every
  phase.
- **A team changes colour between rounds, never during one.** `player.recolourTeam`
  (any seat of the team) and `host.recolourTeam` are taken in the lobby, a
  reveal and the final board, and refused `teams_locked` while a round plays —
  a pawn changing colour loses the room the track. Two teams never share a
  colour: the second of two presses racing for one is `colour_taken`, and a
  team added later takes the first colour nobody holds.
- **A seat holds a piece of its own** — a colour and a head, `round`,
  `square` or `point` — the one its pawn stands as wherever no team covers it;
  a seat in a team wears the team's colour in the round head. No two seats
  hold the same piece: twelve colours times three heads outnumber the seats a
  room takes, which `pawn-piece.test.ts` holds. An arriving seat takes the
  piece its `hello` asks for — the one the device last played as — when no
  other seat holds it, else the colour the fewest seats hold, lowest first, in
  its first free head, round before square before point; a seat that comes
  back keeps its own, as it keeps its name. `player.recolourSeat` and
  `host.recolourSeat` follow the team's phases, refused `wrong_phase` while a
  round plays, and `colour_taken` for a piece another seat holds
  (`pawnPieceForArrival`, `isPawnPieceFree` and `pawnPieceOf` in
  `@melee/core/board/pawn-piece`). The code keeps its name so a tab on an
  older build still reads it. A room stored before heads reads each seat's
  missing head as `round`, and two seats the old sharing rule left in one
  piece keep it until one of them changes (`withSeatPieces`).
- **A team's score is its seats', averaged or added up.** A round pays each
  team what it paid the team's seats it opened on (`teamRoundResult`), as
  `teamScoring` says: `balanced`, the default, pays the mean, so a team of
  three does not outscore a team of one by being three and a seat still reads
  as a round's worth; `sum` pays every point, so no answer ever costs the team
  anything. A team answering as one, in a turn or on a challenge's podium, is
  paid the one answer every seat holds, once. Banked as
  the next round opens or the board goes up; the round on screen is added live,
  because a slate verdict can still be taken back under its reveal. Seat scores
  are untouched, for the individual podium, and a seat's adjustment stays on
  the seat. Neither score goes below zero.
- **A table answering aloud holds no seat.** Under `aloud` a player `hello` is
  refused `room_plays_aloud`, non-fatal; the settings frame moving a room to it
  is refused `teams_locked` while a seat other than a console's is held, and
  the console's own goes as it lands, because every round is the console's to
  judge. A game whose answer is a screen — the map, the reflex race, the
  slate — cannot be ticked under it (`isPlayableAloud`), and nor can a set:
  every round is played `together`. `host.awardTeams` pays each team named
  `pointsFor` its verdict straight onto the round's `teamAwards`, added to the
  seats' sum in the team's round result; it is `host.awardPlaces`'s twin —
  the whole round each time, sent while `playing` it pays and ends the round
  the way its game ends one, sent on the reveal it corrects it — and is
  refused `wrong_phase` outside a room answering aloud or in a challenge,
  whose podium `host.awardPlaces` already pays to the teams themselves, and
  `invalid_message` for a team named twice, a team not there, or a verdict of
  the wrong shape.

**A duel is one round asked for, never a mode.** `isDuel` on `host.nextRound`
asks for the next round alone to be two seats of two teams head to head while
the room watches, drawn so every seat duels before any duels twice
(`drawDuel`, over `duelsBySeat`). The server stamps the round on those two
seats, so the roster rule already refuses everybody else with
`not_your_turn`. `round.duel` — `{ seatIds, teamIds }` — names them, and is
`null` when everyone plays.

- **The wish is spent as the round opens** (`takeDuel`): the reveal hold, which
  sends no frame, always opens a round for everyone.
- **A duel the room cannot play is refused `invalid_message`** — a game whose
  capabilities say no (`playsDuels`), the buzzer mode, a room without two
  teams. Two teams that no longer both hold a seat open the round for everyone.
- **There are no team turns.** A round one team plays while the others watch,
  and a seat answering for its team, were removed at protocol 42: they made
  spectators of a room that came to play.

**A room plays on points or on the board, never both.** `settings.board` is
`{ kind: 'points' }` or `{ kind: 'track', length, strategy, catchUp }`, and
**the table may change its mind mid-game**: a track's length and its catch-up
move in any phase, and points turn into a track, or back, between two rounds
— the kind is what a round is paid in, so it waits out a round in play
(`reshapesRound`, the window the game waits in, `wrong_phase`). The final
board alone stands on what the game was played for (`wrong_phase`). One guard
holds in every phase: **a track is never laid or shortened onto a pawn** — a
length at or under `furthestCase` is `invalid_message`, since the finish it
would draw is already passed. The host's view carries `furthestCase`, the
lead pawn's case as the screens draw it (the round's move counted from the
reveal on), so the console strikes those lengths out before the server has
to. A snapshot or a stored setup from before it said `points` called it
`off`, and the schema reads that as `points`. On a track each pawn — a team's, or a
seat's in a room without teams — carries `board: { case, move }`, `null` on
points. The score still travels, because the strategies are fed what a round
paid, but **no screen prints a figure on a track and no screen draws a pawn on
points**: two numbers ranking the same people disagreed, and a table could
see one of them.

- **Both are kept from the first round, whichever is on show.** The score
  adds up on a track as it always did, and on points the server walks every
  pawn on a track nobody sees (`UNSEEN_TRACK`: the same strategy, no finish,
  no catch-up, which is a laid track's own switch), so a board laid at round
  twelve finds each pawn where twelve rounds of it would have put it, and a
  table going back to points finds its totals. Walked rather than converted
  from the total (`POINTS_PER_CASE`, 30 to the case): the board pays the
  first perfect answer a case the points never see and no speed otherwise, so
  a total divided by thirty is a board no table would have played. The order
  may shift by a place at the switch for that reason, which is the two ways
  to play disagreeing, not an error. The ledger records the walk on every
  round, and the track's length where one is laid.

- **On a track the case alone ranks.** `buildScoreboard` and `buildTeamBoard`
  rank a pawn on its case, two pawns on one case sharing the place — the
  score the table cannot see never separates them. The finish keeps its own
  rule for who arrived first.

- **The server walks the pawns.** As a round settles, the strategy named in the
  setting (`@melee/core/board/`, one file each — `onePointOneCase` alone since
  `rank` was retired, a stored `rank` read as it) turns every team's round
  result into a number of cases; `advanceOnTrack` stops each pawn on the last
  case. Cases are counted on the **answer's** share of the round
  (`answerPointsOf`, the award's `speedBonus` taken out), and the clock walks
  one case only: **the first of two or more perfect answers walks a fourth
  when it arrived more than `TRACK_TIE_WINDOW_MS` (300 ms) before the next**,
  on the award's `scoredAfterMs` — a team's quickest perfect seat's — so a
  room that does not pay for speed, whose awards carry no time, never races.
  **The top step is a
  perfect answer's alone**: every award carries `isPerfect` — it earned the
  whole round before the clock took its share (`isPerfectPay`, the same test
  that lets an answer race the clock) — and `onePointOneCase` walks it three;
  any other answer walks a case per whole `POINTS_PER_CASE` (30 printed
  points) it was worth before the clock took its tenth (`wasClocked`, so a
  right square's 54 of a clocked 90 walks as its 60, two, and a duo's one),
  floored, two at most — and one at least once it earned anything,
  the lone best of the round's imperfect answers a case more:

  | The answer                             | Cases         |
  | -------------------------------------- | ------------- |
  | perfect, clearly first of two or more  | 4             |
  | perfect — any other                    | 3             |
  | 60 points or more short of perfect     | 2             |
  | 30 to 59                               | 1             |
  | more than nothing, under 30            | 1             |
  | nothing                                | 0             |
  | the round's lone best imperfect answer | +1, 2 at most |

  The floor of one and the best's step are what a game whose round is
  rarely paid whole needs: a black square of nine answers pays three found
  about seventeen points, and two seats that found three and two walked
  nothing at all before.

  So a timeline walks 3, 2, 1 and 0 for nought, one, two and three pairs
  swapped, a colour a shade off or a pin just short walks 2 beside the exact
  one's 3, and a five-clues find walks 3 on the first clue alone. A team holds
  a perfect answer the way its result adds up (`isTeamRoundPerfect`): under a
  sum when any seat gave one, under a mean only when every seat it opened on
  did, and as one when its attempt was.

  **Why one rule, measured** (01/12/2026, 10 000 simulated evenings per rule
  on a 40-case track, tables of 2 to 24, one strong seat at 0.9 among 0.5,
  everyone at 0.7, a child at 0.3 among 0.7, right-or-wrong and graded
  games). No rule changed who wins — the strong seat took 92–100 % under
  each — nor the lead relative to the track: after ten rounds at two seats
  the leader was ahead by 19–22 % of its own walk under all four. What they
  changed is the evening's length. This rule ends one in 15 to 21 rounds at
  every table; `rank` took 15 at two seats and 37 at twenty-four, and the
  rule of _cases by the number of right answers_ (1–0 for right against
  wrong at two seats, 2–1 for two right) 37 rounds at two for the same lead
  in cases a third the size. Catch-up is the one lever that shrank the lead
  without stretching the evening — at two seats of 0.7, 19 % → 15 %, the
  round-10 leader caught 14 % → 21 % of the time, a child finishing at 57 %
  of the winner's walk instead of 50 % — measured when it helped the lone last pawn whatever its lag. The quickest
  perfect answer's case left the balance as it was (the lead 19 % → 19 %).

  The window is the spread of arrival two presses made together can show: a
  wired link to the edge measured 18–26 ms a round trip (p99), 66 at worst,
  and a phone's bad seconds on 4G run several times that; 300 ms covers them
  and is under what a table can tell apart.

- **Catch-up is the track's, not a strategy's.** With `catchUp` on,
  `advanceOnTrack` gives one case more, on a round it scored in, to a pawn
  left behind: in the last quarter of the pawns (one up to four, two up to
  eight, those level with it included) **and** at least `CATCH_UP_LAG_CASES`
  from the leader, two perfect answers — a tight race is left alone. **Never
  where it would bring the pawn level with, or past, one whose answer beat
  it**: a better answer always walks further. A pawn that answered alike may be
  passed, which is what catch-up is for. The field defaults to `false`, a track
  stored by a host before it existed included, and a ready-made line-up lays
  its own on whatever track the table plays (`withReadyMadeRoom`): on for the
  family evening, off for every other. **No reveal says who was helped**, and no
  frame carries it: a label naming the last player shamed them in front of the
  table. The setting's own hint says the rule to the host.
- **A reveal ranks the round on the answer, never on the squares.** The
  finish stops a perfect answer one case from home at +1, beside a near one
  that walked +1 honestly, so `roundScorers` orders a track's round by
  `byBetterAnswer`, and a move the finish cut short prints the finish's word (`board.finish`) rather
  than _+1 case_ (`useWalkedLabel`). A seat that answered and walked nought
  prints _+0 case_, so its line is never empty.
- **The move shows at the reveal and not before.** `move` is what the round on
  screen walked the pawn, nought until `revealed`, so a screen plays the walk
  from `case - move` instead of teleporting the pawn, and nothing moves while
  an answer can still be given. It is banked with the score as the next round
  opens or the board goes up.
- **The host corrects in what the room plays for.** `host.adjustScore`
  carries `change: { kind: 'points', points }` on points and
  `{ kind: 'cases', cases }` on a track, walking the pawn between the start
  and the finish; the other kind is refused `invalid_message`, as is a
  `cases` change on a seat whose team holds the pawn. Either is carried to
  the unit off show at 30 points the case (`casesWorth`), so a correction
  made before a switch is still there after it.
- **A pawn home ends the evening only when it is raced to the finish.** The
  three ends are exclusive (`endsAtFinish`, `racesToTheFinish`): a track with
  no round count and `endsAtFinish` ends on the reveal a pawn reaches the last
  case; a count ends on its count alone, a pawn home before it waiting on the
  last case, ranked first; no count and no race ends when the host says. One
  rule, `endsTheEvening`, is read by the server's `isFinalRound` and by the
  console, so it never offers _Next round_ on a reveal the server ends on.

**The slate's six host frames and its one player frame.** The sheet is one
round, and writing and marking share `playing`: every item carries its own
state instead — `open` (writable on every sheet), `closed` (locked, its answers
on the wall's side) and `marked` (closed and passed by the wall, so an answer
nobody validated is wrong). `host.closeItem` closes one item and puts it on the
wall while every other stays writable; `host.collectSheets` closes every item
still open at once and moves the wall to the first of them; `host.showItem`
moves the wall between closed items — back as well as forward; `host.addItem`
adds an open item until the reveal. `host.reveal` is refused with `wrong_phase`
while any item is open, then ends the sheet into `revealed`. A line written to
a closed item is `wrong_phase`. Every index is 0-based.

`host.judgeGroup` is its own frame rather than `host.judge` taught an item index.
`host.judge` names one player on the floor and ends in a lockout, a resumed clip
or a reveal; this names every player who wrote the same thing on the item on the
wall, is paid or unpaid on the spot, and can be taken back. The two share the
`single` verdict shape and nothing else. `itemIndex` must be the item on the
wall (`stale_round` otherwise, the way a stale `roundId` is), and `groupKey` must
name a group of it (`invalid_message` otherwise) — a blank line is never a group,
which is the whole guard against validating one.

The slate stamps **each item** with the seats held when it closes, and marks
and pays a player only on the items stamped with them: a sheet has no clock and
no race, so a latecomer is owed every item still open. The round's own roster —
what `joinedAfterStart` reads — stays `null` while an item is open, and is the
union of the item stamps once none is. `slate.write` is not a floor frame — it
moves nothing along, so it is accepted while the console is away.

**Labels are settings, not round state.** `settings.game.labels` is
`(string | null)[]`, at most 60, one per item index, `null` (or absent) for an
item drawn as its 1-based number. Public by nature, so it travels to everyone
with the settings and is edited by `host.updateSettings` in any phase — which is
how an item added mid-sheet gets one. Each label is trimmed, 1 to 12 UTF-16
units, and every position must read differently once case, width and spacing
are folded — a label that reads as another position's number is refused too, so
a tile drawn `2` is always item 2. A refused set is `invalid_message`.

**The challenge is played off screen, so its one frame is the host's word.**
What the table is asked to do rides the press that opens the round —
`challengeText` on `host.startRound` or `host.nextRound` — and lands public in
`round.content` as `{ kind: 'challenge', labels }`, on all three views: it is
the question, and the answer happens where no screen sees it. `labels` holds
the line in every locale, so each screen reads its own; a typed line is the
same text under each. Left empty, the round opens on a ready-made line the
server dealt **ahead** from its bank and showed the host alone as
`challengeHand` on the host view — never the wall's or a seat's, which would
spoil it: three lines to pick from with `challengeAt`, one to a seated console,
which is about to be asked it. The slot taken is dealt again behind it. A host
who would rather announce the line sends `isChallengeSaidAloud`, and the round
opens with `labels: null` and takes nothing from the hand. A line holding a `{letter}` slot
takes its letter as it is dealt, the same in every locale. A line joins
`playedContentIds` only as a round opens on it, so the evening never deals it
twice. `labels` is `null` when said aloud, or once the bank is spent and
nothing was typed. The host and the wall arms carry nothing but the kind. The round is buzzer-moded because its
host judges it, so a seated console sits it out — and `player.buzz` is refused
`wrong_phase`, because the race is at the table.

**The inner clock shows nothing, so its views carry nothing that moves.** The
count rides the press that opens the round — `innerclockTargetSeconds`, drawn
by the server when absent — and the round is `{ kind: 'innerclock',
targetSeconds, hasPressed, revealedPresses }` on the public view. `hasPressed`
is the reader's own and nobody else's; `revealedPresses` is `null` until the
reveal, so no screen holds another seat's press, nor its own time, while
anyone is still counting. The host and wall arms carry the kind alone, and
`round.durationMs` is `null`, so no screen can draw a bar: the cap —
`innerclockRoundDurationMs`, the target and a quarter — lives on the server's
`openPhaseDurationMs`, as the reflex heat's does. A press is `player.buzz`,
routed on the content: one per seat (`already_buzzed` after), stamped on
arrival, and the count is `atServerTime − round.startsAt` — both moved on by
a hold, so neither a pause nor the console away is counted. The round closes
once every seat it opened on has pressed, or at the cap.

**The rush publishes its curve and keeps its burst.** The round is
`{ kind: 'rush', climbsFrom, climbMs, takes, burst, lastInId }` on the
public view, the same for the wall, the console and every seat: `climbsFrom`
is `round.startsAt` and `climbMs` the climb's length, so every screen draws
the pot through `potAt` (`@melee/core/rush/pot`) on its own clock estimate,
as it flips the reflex screen on `flipsAt`. `burst` — drawn as the round
opens, between `RUSH_BURST_FLOOR` and `MOST_A_ROUND_PAYS` — and `lastInId`
are `null` until the reveal, on every screen, a seatless console's included;
the host and wall arms carry the kind alone, and `round.durationMs` is
`null`, since a bar would be the burst. A take is `player.buzz`, routed on
the content: one per seat (`already_buzzed` after), stamped on arrival and
paid `potAt` at its stamp, in `POINT`s, carried on the take. One landing in
the countdown is refused `pot_not_climbing` and costs nothing. One stamped
at or past the burst is no refusal: the seat is still in, and the round ends
there. The round ends once every seat it waits for has taken, or as soon as
one is left in (`lastSeatIn`, three seats or more), who gets nothing — and
otherwise at the burst, which is its `openPhaseDurationMs`. No judge:
buzzer-moded like the reflex race, `isJudgedByHost` false, never `buzzed`.

**Paires withholds every face no screen is shown.** The round is
`{ kind: 'pairsbrawl', cards, holdMs, isCleared, seatIds, wave }`, each card
`{ heldBy, picture, shownUntil, wonBy }`, the same for the wall, the console
and every seat — the host and wall arms carry the kind alone. A card's
`picture` travels only while it is shown at the snapshot's time, or once its
pair is won; every face goes out at the reveal. Board time is the round's own
elapsed time, so a pause moves nothing on; the view turns each `shownUntil`
into server time (`boardOpensAtOf`), and a screen turns a card back on its own
clock with no frame sent. A press is `pairsbrawl.flip` with a card index and
nothing else, stamped on arrival and judged by `pressPairsCard`: a free card
is shown, held by that seat; a card held by another seat or won is an
outcome, not a refusal; a second card alike is the seat's pair at once, unlike
both stay shown `missMs` and the seat takes no press meanwhile. A lone card
turns back after `holdMs`. A press that changes the board arms a snapshot
`PAIRS_PUBLISH_TICK_MS` out. The round ends `PAIRS_END_HOLD_MS` after its last
pair, or at `PAIRS_MAX_MS`; paid as Lights is, a seat's pairs over the round's
best. Eight seats a board, waves past it.

**Casse-tête sends each seat its own board and the room which board each
seat is on.** The public arm is `{ kind: 'puzzles', puzzle, seats, you,
duelBoards, replay }`: `seats` lists every seat the round opened on with how
many of the three boards it cleared; `you` is the reader's board in hand,
after every slide the server took, and `null` without a seat — the wall and
a seatless console read no board, a board's shortest way being its answer.
In a duel `duelBoards` carries both duelling seats' boards to every screen,
the room watching. `replay`, the last board as dealt and its shortest way, is
`null` until the reveal; the host and wall arms carry the kind alone. The arm
is a union on `puzzle`, so `you`, `duelBoards` and `replay` hold that
puzzle's board and move. Each puzzle sends its move in a frame of its own:
a slide is `puzzles.slide`, a press on pipes `puzzles.turn`, a piece
laid on tiling `puzzles.place`, a dot on one stroke `puzzles.draw`, a
pair's path on links `puzzles.link` and a piece slid into the taquin's hole
`puzzles.shift`, all six (`roundId`, `board`, `move`, `step`), checked against the seat's own board and
applied. `step` is how many moves the seat counts the server took on that
board before this one, and `you.steps` the server's own count. A move the board
does not allow, the other puzzle's move, a move naming a board the seat is not
on, or one naming another step — a move lost on the way refuses every move
behind it rather than letting the server play them on a board the seat no
longer holds — is refused `illegal_move`, counted in `you.refused`, and the
room is published: a count that moved is what sends the screen back to the
server's board. A move is stored
without a broadcast; a clear publishes. The round ends once every seat it waits for
has cleared all three, or at `durationMs` plus a 500 ms grace for slides in
flight.

**Matchsticks carry the puzzle to everyone and the moves to the host
alone.** The public arm is `{ kind: 'matchsticks', puzzle, revealedSolution }`:
`puzzle` is the glyphs drawn (`6+4=4`, `508`) and the goal — an equation to
make true, or a number to make the biggest or the smallest — and
`revealedSolution` is `null` until the reveal, then the first of the moves.
The host arm is `{ kind: 'matchsticks', solutions }`, every move that answers
the puzzle, because a second true equation is not a wrong answer and the judge
has to see it; the wall arm is the kind alone. A move is two stick places,
`{ glyphIndex, slot }`, so a screen can draw the stick leaving and landing
from the glyphs it already holds. The server deals the puzzles itself
(`@melee/core/matchsticks/deal`), so there is no bank and no dealt puzzle
without an answer. On the buzzer the round is judged like the bare buzzer's,
on its `roundDurationMs`.

**A matchstick moved on a screen is judged by the server.** In the `move`
mode, which matchsticks alone offers and opens on, a seat answers with
`player.answer` `{ kind: 'move', move }`: one shot. **Any stick
may go to any empty place**: the server takes every move `isPlayableMove`
accepts (`@melee/core/matchsticks/one-move`) and reads what it made with
`applyMove`, the same function the solver enumerates, so the two cannot
disagree. Sticks that then read as nothing — a glyph left or made that is no
digit or sign — are a move that answers nothing, paid nothing and never
refused, because a refusal would tell the seat which drops are worth trying.
Only a frame no screen can send — no stick where it is lifted, one already
where it is laid, or a `+`'s bar, which no screen offers because a plus
without it is no sign (`liftableSticksOf`) — is refused, as
`invalid_message`, and spends nothing. A screen pressed anywhere on a whole
`+` lifts its upright. The
grade is a fifth shape of verdict, `{ kind: 'move',
placesFromBest }`: `0` for a true equation or the best number, `1` and `2` for
the next numbers down (each distinct number one stick makes that improves on
the dealt one, best first), `null` for anything that answers nothing — priced
by `@melee/core/matchsticks/move-pay` at 100, 67 and 33 points, the clock
cutting its tenth from each. No lockouts; the round closes once every stamped seat has moved, or on
its clock. Before the reveal a seat reads back its own move as `yourMove`
and nothing else — not even its own `yourVerdict`, which stays `null` until
the reveal so a right move cannot be whispered on with confidence. At the
reveal `revealedMoves` lists every seat's `{ playerId, move, glyphs }`, the
puzzle as each move left it and `null` where its sticks read as nothing; every
screen draws a move from the dealt puzzle and the move, never from `glyphs`. Nobody judges, so a console may hold a seat, and
its host arm's `solutions` is then `null`.

No floor and no local scheduling: the error being measured is seconds, and a
link's tens of milliseconds are noise under it. `startsAt` is on every view
because the countdown needs it, so a scripted client could always work out
the elapsed time — as a watch under the table could. The guarantee is that no
screen shows it; the table polices the rest.

**A timeline carries the events to everyone and their years to the console
alone.** The public arm is `{ kind: 'timeline', events, revealedEvents }`:
`events` is the round's five, `{ id, labels }` with a label per locale so each
screen reads its own, in the shuffled order they were dealt; `revealedEvents`
is `null` until the reveal, then the same events earliest first with their
`year`. The host arm is `{ kind: 'timeline', datedEvents }`, earliest first with
the years, and `null` while the console holds a seat — nobody judges, so a
seat is offered. The wall arm is the kind alone. A seat answers with
`player.answer` `{ kind: 'order', eventIds }`, every event once, earliest
first: one shot, in a mode of its own, `order`, which no other
game offers. The grade is a fourth shape of verdict, `{ kind: 'order',
swappedPairs }` — the pairs the order puts the wrong way round, so one
neighbour swapped is one — priced by `@melee/core/timeline/order-pay`'s tiers
(100, 67 and 33 points for none, one and two), the clock cutting its tenth
from each as everywhere else. An order that is not the round's events once each
is `invalid_message`. The bank is bundled with the server
(`timeline-bank.json`), and a round's events are at least `MIN_YEARS_APART`
from one another.

**Black square sends a seat its own cells and nothing else.** The public arm is
`{ kind: 'blacksquare', theme, foundCellCount, revealed }`: the theme per locale,
how many of the nine cells _any_ seat has found — a count, never which — and
`revealed`, `null` until the reveal, then every answer with its `tier` and
`foundBy`, and the black word with its `why` and `hitBy`. The reader's own
cells are `yourVerdict`, a fifth shape of verdict, `{ kind: 'cells',
foundCells, hitBlackWord }`, so a cell's index reaches a seat only once it
typed that answer. The host arm is `{ kind: 'blacksquare', grid }`, the nine
most read first with their tiers and the black word, never an alias, and
`null` while the console holds a seat; the wall arm is the kind alone. A seat
sends as many `player.answer` `{ kind: 'typed', guess }` lines as the round
lasts — a hit never closes its sheet, only all nine or the black word do, and
a line after that is `already_buzzed`. `@melee/core/blacksquare/line-match`
matches a line whole against every name in both languages, each answer's
rivals being the black word and the other eight; `sheet-pay` prices it: the sheet is
the round's hundred, each answer taking its tier's share — 1, 2 or 3 by
thirds of the dealt answers, a find no other sheet had weighing double, the
full sheet still topping at 100 — nothing once the black word is hit, and no
clock. `black-square-game.test.ts` searches each seat's and the wall's whole
transcript for a name it never typed.

**A spoken black square sends the list to one seat, of a team not playing.**
Under the `spoken` answer mode — offered only while the teams are `drawn` or
`chosen` — each round draws a guessing team and a keeper from another team
(`drawSpokenTurn`: the team that has guessed least, the seat that has kept
least), and refuses to open with `spoken_needs_two_teams` until two teams hold
a connected seat. The public arm's `spoken` is `{ guessingTeamId, keeperId,
tickedCells, list }`: the ticked cells are indices, to everyone, and `list` —
the nine and the black word — is filled for the keeper alone, and taken back
the moment the host moves it into the guessing team, whose seats never receive
it. Nobody answers on a screen: `player.answer` is `invalid_message`, and only
the keeper's `blacksquare.tick` moves the sheet, the black word or all nine
closing the round. The reveal pays the sheet to each seat of the guessing
team and the team once, the challenge's path (`answersAsOne`).

**Petit Bac writes in private, then votes in public, one category at a
time.** No phase is added: the sheets and the vote are both `playing`, and the
arm carries `sheetsClosed` and a state per category, `open | voting | settled`.
While a sheet is open a seat is sent its own lines (`yourSheet`) and nothing
else; the console and the wall are sent `progress` — each seat's count of
filled lines, never a word — seated host and judge alike. A category's `rows`
reach every screen once it is `voting`, which is after every sheet has closed,
and its `lines` once it is `settled`. `petit-bac-game.test.ts` searches the
console's, the wall's and each seat's whole transcript for another seat's word.

The sheets close on the round's clock, or `PETIT_BAC_STOP_GRACE_MS` after a
`petitbac.stop` from a seat whose every line is a word on the letter, two
letters or more after the fold (`sheet_not_full` otherwise, `wrong_phase` when
the room turned the stop off, one is already counting, or the console took
this seat's back). Until a category with a row has settled, the console's
`host.cancelStop` takes the stop back, judge or not: the sheets reopen on the
round clock as it stood when the stop was called, the votes so far are
dropped, and the caller joins `barredStopperIds` for the round —
`canCancelStop` on the console's content says whether it would be taken. The grace is `stopClosesAtElapsedMs`, round time like `durationMs`,
so a console away freezes it with the clock. Every screen freezes its sheet
when the clock or the grace runs out and sends each line it had not; the
server closes the sheets `PETIT_BAC_IN_FLIGHT_GRACE_MS` later on its own clock,
so those lines land, and one written after that is `wrong_phase`. While the
sheets are open a screen sends a line being typed at most every 300 ms, and a
write that leaves a seat's count of filled lines unchanged is stored without a
broadcast, since no other screen is shown a word before the vote. The vote then opens on the first
category with a row — one with none settles on the spot. A row is a group of
the round's answers on the letter under the shared normalisation, named by its
`key`; a seat refuses any row it did not write (`invalid_message` on its own),
and a row falls on a **strict majority** of the round's seats that did not
write it. Every seat sending `petitbac.doneVoting`, or the console's
`host.nextCategory`, settles the category and moves on; a `categoryIndex` that
is not the one being voted is `stale_round`. There is no judge _instead of_
the vote — that went with `hasJudge`, because the one fact left to key it on,
the console holding no seat, is a television on the wall, which would have lost
the table its vote. The console strikes **on top of** it: `host.strikeRow`
refuses a row whatever its votes say, or puts back one it struck, on the
category being voted, on any already settled and through the reveal — a word
nobody bothered to refuse is noticed once the grid is up, and a table that let
gibberish through by default is the case it exists for. A row the vote refused
stays the vote's. The row and the settled line carry `isStruck`, and a
`rowKey` no seat wrote is `invalid_message`. Each vote or strike
re-pays the round from the sheets — the sheet's hundred shared equally among
the categories, an accepted answer nobody else wrote taking its category's
whole share and a shared one half, no speed bonus. `host.reveal` while the
sheets are open is the host **calling stop for the room**: every sheet closes
`PETIT_BAC_STOP_GRACE_MS` later, as on a seat's stop, with `stoppedBy` left
`null` — nobody to name and nothing for `host.cancelStop` to take back — and a
seat's stop or a second reveal inside that grace is `wrong_phase`. Once the
sheets have closed it settles what is left on the votes as they stand. A
seat the round did not open on is `joined_mid_round` on every frame. `petitbac.stop`, `petitbac.vote` and `petitbac.doneVoting` are floor
frames; `petitbac.write` is not, for the slate's reason.

`host.awardPlaces` carries the whole placement, and the server pays it:
100, 67 and 33 points down the podium, ties sharing a place, everyone else
nought. A placed team pays every seat it opened the round with the same, so
the team is paid exactly the place's pay, once, and the pawn walks 3, 2 or 1 cases
on the reveal. Sent while the round is `playing`, it pays and reveals; sent
again on that reveal, it corrects it — the awards are rebuilt from the
placement and every score moves by the difference, which is why it is not
`host.adjustScore`, whose adjustment would be banked at once and show no move.
Refused `wrong_phase` in any other phase or in another game's round, and
`invalid_message` for a finisher named twice, one the room does not hold, or a
seat in a room playing in teams (a team in one that is not).

Every `host.*` type is listed in `HOST_ONLY_MESSAGE_TYPES`, which the server
checks before dispatch. A test asserts the set matches the naming convention, so
a new host message cannot quietly become player-callable.

### A stake buys the candidates

In a `staked` round — the blind test's, the quiz's and the map's naming's
fourth mode —
every seat takes `player.stake` once, after the question is up, and it is
final. It is refused like an answer (`answerableRound`), `invalid_message`
outside a `staked` round and `already_buzzed` once the seat holds one.
`round.stakes` lists who took what on every view, as it is taken: it names no
candidate, and a table seeing who dared cash is half of it.

The candidates are **per reader**. `content.choices` is empty for every seat
as the round opens; the frame after a seat's stake carries its stake's
candidates to that seat alone — the duo's two, the same two for every duo
seat, or the square's four — and a cash seat's stays empty until the reveal.
The wall holds none before the reveal, nor does a seat watching a duel. An
unseated console holds the four from the start, as it holds the answer; a
seated one is a seat. At the reveal every screen holds the four.

`player.answer` keeps its shape: a duo seat's `choiceIndex` is its place among
the two it holds, which the server maps to the four before it grades, and a
cash seat sends one `typed` line — one try, banking whichever halves of a
blind test it holds. An answer whose kind is not its stake's, or sent before a
stake, is `invalid_message`. The share (`STAKE_SHARES`: 0.4, 0.6, 1) is laid
over the clocked pay, and only a right cash answer is perfect.

## Server → client

Four types, and two of them are role-scoped.

| Type                 | Payload                                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `welcome`            | `protocolVersion`, `sessionId`, `serverTime`, `view`                                                                                          |
| `room.updated`       | `view`                                                                                                                                        |
| `time.pong`          | `clientSentAt`, `serverTime`                                                                                                                  |
| `error`              | `code`, `message`, `fatal`                                                                                                                    |
| `wall.testSound`     | `checkId`, `url` — to the speaking wall alone: play the sample now. An event, not state: a wall reloading later must not replay it            |
| `wall.stopSoundTest` | — to the speaking wall alone                                                                                                                  |
| `wall.identify`      | — to every wall: show its own number now. An event, not state                                                                                 |
| `room.chat`          | `playerId`, `content` — to every screen: a seat said something. An event, not state: kept nowhere, never replayed to a screen that reconnects |

`room.updated` is the only broadcast of state: after any change, every socket
receives its whole view. No deltas — a room is at most 24 players changing at
human speed, and a whole view removes every way for a client to hold a
partially-applied update.

**A burst shares one send.** A view grows with the table (about 1.6 KB plus
0.4 KB a seat), and every accepted frame sends it to every socket, so
twenty-four seats answering together cost each screen twenty-four views of a
full table. `publishRoom` commits every change at once and sends the views at
once after a quiet spell, but a change inside `BROADCAST_WINDOW_MS` (60 ms) of
the last send is held and goes out with the window's end, the room rendered as
it stands then. A phase, a round or a pause turning over (`milestoneOf`) never
waits: held, a countdown shorter than the window would never reach a screen
and a reveal would land late. A refusal to a socket sends any held views first
(`flushHeldBroadcast`), so it never reaches a screen ahead of the state it was
read against. Measured at 24 seats, one quiz question. `broadcast-cost.test.ts`
holds these bounds on a clock it drives, with no socket between the screens
and the room, so a loaded machine reads the same numbers as an idle one:

| Seats answering | Per screen, before | After  | Burst to reveal |
| --------------- | ------------------ | ------ | --------------- |
| all at once     | 163 KB             | 23 KB  | 102 → 20 ms     |
| one every 40 ms | 163 KB             | 118 KB | —               |

A table answering one seat at a time still pays a view per answer: that is
what its "N answers out of 24" strip is, and at 118 KB a question it stays
well inside the 250 KB a screen is held to. A player's view trimmed to its
own seat mid-round was weighed and left: the reveal has to carry every answer
anyway, and the bursts it would have shrunk are now two or three sends.

**A race is stamped on arrival.** `receiveFrame` reads the clock before
decoding a frame (`frameArrivedAt`, read through `arrivalOf`), and a buzz, a
reflex press, an Inner clock count, a rush take, a Lights tap, a puzzles slide, a pairs flip, an answer and a lean are
stamped with that, as is a pong's `serverTime`. Measured over a full reflex
heat, presses six milliseconds apart, the worst stamp lands 2–5 ms after the
press was sent, the harness's own parsing included, against 8 ms before.

### The three views

The host's and the player's below; the wall's is the player's without a seat,
plus the blind test's `audioUrl` and the slate's `correction`, `filledCounts` and
`progress` — its own schema, `wallRoomViewSchema`, whose arms have no field for
`track`, `question` or `keys` to land in.

Shared by all three:

```jsonc
{
  "code": "K3M9",
  "phase": "playing",              // lobby | countdown | playing | buzzed | revealed | finished
  "players": [{ "id": "…", "nickname": "Alice", "score": 2, "isConnected": true }],
  "playedGames": [{ "kind": "quiz", "lineUpAt": 0,          // null → the line-up no longer holds it
                    "roundCount": 4,                        // rounds the room opened on that entry
                    "totals": [{ "playerId": "…", "points": 182000 }] }],  // a seat paid nothing is absent
  "teams": [{ "id": "team-1", "colour": 1, "name": null,   // null → the dictionary's name
              "score": 1500, "seatIds": ["…"],
              "gain": 300,                                  // what the round paid it; 0 outside a reveal.
                                                            // Carried, never printed: the standings hold
                                                            // no figure of the round, its podium does
              "board": null }],                             // { case, move } on a track
                                                            // teams: empty when the room plays seat by seat
  "settings": { "roundCount": 10,          // null → until the host ends it
                "countdownMs": 3000,
                "mode": { "kind": "typed" },   // buzzer arm adds answerWindowMs
                "game": { "kind": "blindtest", "roundDurationMs": 30000,
                          "difficulty": "wellKnown",
                          // catalogue | playlist | search
                          "source": { "kind": "catalogue", "genres": [],
                                      "hasCharts": true, "decades": null,
                                      "hasFilmScores": true } } },
  "round": {
    "id": "…",
    "index": 3,                    // 1-based
    "countdownMs": 3000,           // the count this round strikes, the room's own
    "startsAt": 1786215012000,     // server clock; schedule against your offset
    "advancesAt": 1786215042000,   // reveal only; null → nothing is counting it down
    "activeBuzz": { "playerId": "…", "atServerTime": 1786215014311,
                    "expiresAt": 1786215024311 },  // null → the host decides
    "lockedOutPlayerIds": ["…"],   // answered wrong, out for this round
    "joinedAfterStart": false,     // you took your seat mid-round; in from the next
    "lineUpAt": 0,                 // the line-up entry this round was opened from
    "awards": [{ "playerId": "…", "points": 2, "verdict": { … } }],
    "content": { "kind": "blindtest", "choices": [],
                 "revealedTrack": null }  // filled at reveal, for everyone
  },
  "roundElapsedMs": 8200          // buzz pauses excluded
}
```

`settings.game`, `settings.mode` and `round.content` are all discriminated on
`kind`. The first and the last are where the split between the shelf and one
game on it is drawn: `roundCount`, `countdownMs`, `autoAdvanceMs`, `startsAt`,
`advancesAt`,
the buzz, the lockout and the awards are every game's, and what the round is
_asking_ belongs to the game asking it. A client that does not recognise a `kind` has no business
rendering that room at all, which is why the shape moving bumps the version.

`playedGames` is the game's history by line-up entry, what the final board
crowns each game's best seat from (`playedGamesOf`, folded by kind on the
screens by `bestPerGame`, so a game counts once however many entries played
it): one item per entry a
round opened on, in the order each was first played, every seat's total over
its rounds on the board's scale. The server keeps `Room.paidRounds`, what each
round paid each seat (from `round.awards`, written by `bankRound` as the round
is left behind, by the index `openedEntries` keeps), and empties both on a
restart. An entry is told apart by value, so the same game edited mid-evening
is two. Public on all three views, since every figure was already on a reveal;
an added field, so no version bump, and a room stored before it loads with no
history.

`advancesAt` is read with `settings.autoAdvanceMs` beside it: the deadline says
_when_, the setting says how long the whole wait was, and a screen needs both to
draw how much of it is left. They are stamped together and go `null` together,
so one of them missing means nothing is counting this reveal down — the host
advances by hand, or their screen has gone and the server has the room frozen.
Neither case owes the room a bar, and a bar that never empties is worse than
none. A hold the host changes mid-reveal restarts from the change rather than
keeping the reveal's first deadline, because the number they just picked is the
wait they are expecting to watch.

`advancesAt` is when the next clip **starts**, not when the next round opens:
the server opens that round `countdownMs` earlier — and a blind test draws its
track two seconds before that — so the countdown runs over the answer the room
is still reading and the hold is the whole wait. The new round's `startsAt` is
the old `advancesAt`, and the console and the wall keep the reveal they drew
on screen while the round counts in. A player's screen counts in full size
instead, so it ends its hold `countdownMs` before `advancesAt`. The last reveal opens nothing and ends the game at
`advancesAt` itself. A held draw that fails is tried again three seconds later
rather than leaving the reveal standing, unless the source has nothing left.

The bare buzzer's `content` is `{ "kind": "buzzer" }` and nothing else — the
room owns the question, and the server never learns it. The arm exists rather
than the field going `null` because "no content" and "no round" are different
facts.

`settings.mode` is the room's second axis and is independent of the game: how a
round is answered is not what is being played. The game _narrows_ which kinds
are on offer — the bare buzzer offers only `buzzer`, and the server refuses a
frame that sets a mode the current game does not serve — and each kind carries
its own settings, which is why `answerWindowMs` appears on the buzzer arm and
nowhere else. A mode where nobody buzzes has no floor to time.

The host view adds what only the host may see:

```jsonc
{
  "currentContent": { "kind": "blindtest",
                      "audioUrl": "https://cdnt-preview…",
                      "track": { "id": "…", "title": "…", "artist": "…",
                                 "coverUrl": "…", "previewUrl": "…" } },
  "challengeHand": [],
  "deckSummaries": [null, { "size": 10, "played": 3 }],
  "playedContentIds": [],
  "remainingPoolSize": 7
}
```

**What a table dealt goes home with its console, between rounds alone.**
`playedContentIds` lists the bank ids the room dealt, newest last, at most
`RECENT_CONTENT_MAX` — and only in the `lobby` and `finished` phases. From a
countdown to the end of its reveal it is empty, because a seated console would
read the id of the round on screen. A deck's item and a line the host wrote
are left out: the host brought them to be played, and an own line's id is
their words. The console merges the list into `melee:recent-content` and posts
it back as `recentContentIds` with the next `POST /api/rooms`; every bank draw
of that room steers clear of it while anything else is left (`drawFresh`),
then falls back on the room's own `playedContentIds`. Nothing of it is kept
server-side once the room goes.

**An evening's decks reach no view.** `host.setDecks` hands the server the
content an evening brought — a quiz about the family, one deck per line-up
entry — and the server keeps it on the room, beside `lineUp` and realigned on
every settings frame (`decksFollowingLineUp`), in no snapshot at all: an item
is dealt as an ordinary round, through the same host and player arms as a
bank's row, so its answer reaches a player at the reveal and not before. The
console is told `deckSummaries`, a `{ size, played }` count per entry and
never an item, because a seated host is a player too; `played === size` is a
spent deck, and that entry deals from the game's bank from then on. A timeline
deck deals five events a round by distinct years, its last round filled with
events already ordered, each on the wire as `deck-<index>` because an order
names events by an id the deck's own does not fit. A slate deck is the key of
its entry's one sheet: it lands on the host arm as the sheet opens, however it
opens, and the keys a `host.startRound` carried are set aside. An estimate
deck deals one number a round and a higher or lower deck one pair, each asked
in its own words (`kind: 'own'`), the values held back exactly as a bank
row's. A black square deck deals one theme a round, written in one language
and copied into both, its cells dealt by the tiers its writer gave and held
back exactly as a bank theme's. The room's
storage is wiped with it when the table closes or expires.

**So do the lines a host wrote ahead.** `host.setOwnLines` hands the server
the challenge and _most likely_ lines the console keeps on its own machine,
whole, on the first view and again after every edit, in any phase. They belong
to no entry: every entry of the game deals its own deck, then these in the
order written, then its bank — on a round nobody pressed too. A line is
remembered by its text (`own:<game>:<text>`), so a list sent again never deals
a played line twice, and one removed leaves the console's hand at once. Like a
deck they reach no view but the challenge hand a console already reads, and go
with the room's storage.

**The slate splits its round between the two views on privacy, not on the
answer.** `round.content` carries `itemCount`, `itemStates` (one per item),
`currentItemIndex` (the item on the wall, always a closed one, `null` until the
first closes) and `yourSheet` — the reader's own lines, one per item, each
`{ answer, closedBeforeYou, verdict }`, and `null` for a reader with no seat. It is the only place
a player's answers travel to them, which is what a reload comes back to. The
host arm carries `progress` (`{ playerId, filledCount }` per seat), `keys` (the
host's memo per item, reaching no player frame ever) and `correction`, which is
`null` until an item closes: **the host screen is the wall**, so of an item
still open it holds counts and not one answer. Once one is on the wall it holds
that item, grouped — `{ key, text, playerIds, isCorrect }` per group, blanks
listed apart as `blankPlayerIds`. A line's verdict is `null` until its group is
judged or the wall has moved past its item, which is when an answer nobody
validated becomes wrong — and stays `null` on an item that closed before the
reader held a seat, which `closedBeforeYou` says outright so a screen does not
draw that line as a blank.

**The world map hides the markers, not the country.** Its question is _place
this country_, so `round.content.target` (`{ kind: 'country', countryCode }`)
is public from the first frame — naming it _is_ the question, and every screen
already draws the map that answers it. A city (`settings.game.places:
'frenchCities'` or `'portugueseCities'`) is the one target with something to
hide: its `{ kind: 'city', name, places, point }` carries the name and the set
— which says the country's map every screen draws — from the first frame, and
the point `null` until the reveal, since where it stands is the answer and no
screen draws it. A `name` round's `shown` carries `places` for the same reason. A
world capital (`'worldCapitals'`) hides one thing more: `{ kind: 'capital',
names, point, countryCode }` carries its name in both languages from the first
frame, and both the point and the country `null` until the reveal, because a
country named beside Canberra turns _where is it_ into _what is the capital of
Australia_. What a player answers is a point in degrees, which the device
inverts from its own projection: the server decides what it hit, against
Natural Earth's 1:50m outlines read once as the round opens, and no screen ever
sends a country or a distance. `revealedPlacements` (`{ playerId, point }` per
seat) is `null` until the reveal, because a marker seen on another screen is an
answer to copy. The grade is a third shape of verdict, `{ kind: 'distance',
distanceKm, places }` — to a country nought inside, otherwise the way to the
nearest border; to a city or a capital the way to the place itself — priced on a
straight line between the place set's own two edges in
`@melee/core/atlas/distance-pay` (`DISTANCE_REACH`) — a country full inside and
nothing from 1 500 km, a capital full within 100 km and nothing from 1 000, a
French city full within 25 km and nothing from 150, a Portuguese one, on a map
drawn twice as close, full within 12 km and nothing from 75 — the clock cutting its
tenth as everywhere else, so a marker 400 km off placed at once no longer
beats one inside the country placed late. It is answered in a mode of its own, `point`: one
shot a seat, and offered by no other game.

A player's view never holds `audioUrl`: a Deezer address carries the track id,
which Deezer resolves into the answer. It holds `round.content.clipId`, minted
as the round opens and again when its clip is replaced, and a player's screen
with its sound on loads `GET /api/rooms/:code/clips/:clipId`, which the Worker
streams. The console and the wall fall back on that route when `audioUrl` would
not sound, and stay on it until it fails in turn. What a screen's owner chose against the room's default is stored on the device
(`melee:own-sound`): the server is never told.

`audioUrl` and `track` are separate because a host who has taken a seat keeps
the first and gets `null` for the second: that screen still has to play the
clip, and must not be handed the answer.

That is the whole of the seated host. One screen is the speaker and a player at
once — the seat is taken by putting a nickname on the host's `hello`, or
`takesGuestSeat` for a seat with no name — and the
moment it is taken, `toHostView` nulls the answer inside `currentContent`,
because a payload that screen could read in a console is not a guarantee. The
judge's copy and the speaker's copy were one field once, and conflating them is
what made "host and player" impossible. The residual leak is the catalogue id
inside the URL, which is why the seat is offered rather than assumed.

**There is no seat message, so the seat is only ever as durable as the name the
console replays.** A socket blink keeps it because the page never went; a tab
discarded on a screen lock is a _reload_, and a name held in component state
alone died with it. It is kept on `melee:seats` beside that room's session id,
which is what makes the two survive together.

**A round the console has to judge is sat out by its seat**, never taken from
it: the seat keeps its player and its score, is left out of the round's stamp
(`playingSeatIds` in `domain/room/console-seat.ts`), its frames playing that
round are refused `judging_round`, and the host view carries the answer as if
nobody were seated. It plays again on the next round nobody judges — a line-up
mixing a quiz and the bare buzzer used to make the host a spectator for the rest
of the evening, its points gone with the seat. `isJudgedByHost` over what the
round was **opened** on is the rule. Only one thing withholds the seat itself,
on `hello` and on the settings frame that sets it (`hostMustJudge`): teams
answering aloud. Buzzer mode is
what asks for a judge; the reflex race shares that mode and needs none, because
being first _is_ being right there. The slate is the other way round: it is
`typed` — a sheet is typed — and still judged, because its host holds the key
and marks the sheets.

**A console's tab closing ends both of the things it was.** `onClose` asks two
questions, and the seated host is the one socket that answers both — whether the
room still has a screen, and whether that seat still has a socket. It used to
return after the first, so a console that had taken a seat left it lit on every
screen for the rest of the evening, and the sweeper never came for it either:
`disconnectedAt` was never stamped, which is the only thing it reads. The seat is
settled first on the way out, because holding the round for an absent host
cancels every timer releasing a buzz would arm.

`roundElapsedMs` is shared rather than the host's, because it is the room's
clock and not the speaker's: the host seeks the track back to it after a reload,
and every screen arms the round bar from it — a player whose screen locked
comes back to where the room is rather than to a full one. It says how long a
round has been open, which the console is already showing to everybody.

The player view adds instead:

```jsonc
{ "youId": "…" }
```

Both views carry `yourVerdict`: the halves _the reader_ has banked this round,
and `null` before their first guess or when they hold no seat. Typed mode takes
as many guesses as the clip allows, so a player has to be told which half they
already hold. It is scoped to the reader — everyone else's progress stays secret
until the reveal, like `revealedAnswers`.

`round.joinedAfterStart` is scoped the same way, and is the round's answer to
"what is this one to **you**". A round stamps who it opened on when its clip
starts — the countdown is still _get ready_, so a player who lands inside it is
in the round — and waits for those players and nobody else before closing a
phase. A latecomer keeps its seat. In a game that `takesLateAnswers`, with five
seconds or more on the clock, it may answer the round it walked in on: the flag
is `false` for it, the round still closes without waiting for it, and it joins
`openedWithPlayerIds` as the round closes if it answered (`admitLateSeat`).
Anywhere else — a race, a board worked at from the start, a duel, a buzzer, a
flash — the flag is `true`, it plays from the next round, and everything it
could send in this one is refused with `joined_mid_round`, which is the backstop
behind the screen rather than the mechanism.

`HostTrack` reaches the wire in exactly two places: the host view, and
`round.content.revealedTrack` once the round is over — and the reveal carries no
`previewUrl`.

This is enforced twice. `HostServerMessage` and `PlayerServerMessage` are
separate unions, so only host variants mention the host view; and player frames
are encoded with `encodeChecked`, which parses through the schema so Zod drops
unknown keys. The second layer exists because TypeScript's excess property check
does not fire on a value passed through a variable.

## The stimulus happens locally, and a floor is what pays for it

The fifth guarantee, and the first one the shelf grew rather than opened with.

Buzz order is stamped on arrival, which is what makes _who was first_
unforgeable. That measures **arrival**, and a game whose whole subject is
reaction needs arrival _minus the moment the stimulus happened_. Broadcasting
the stimulus gets that wrong in the one way that matters: every screen would
flip when the frame lands, so a player on a slow link reacts late by exactly
their latency and the race is won by the best Wi-Fi in the room.

So the moment travels **ahead of itself**. `round.content.flipsAt` is a server
timestamp on both views, and every device schedules against its own estimated
offset — the same mechanism the countdown already runs on, and the reason
`clock-sync.ts` exists. Latency drops out of the measurement entirely.

That hands a scripted client the moment in advance, and the answer is not to
hide it. Hiding buys nothing — the countdown gives it away — and costs the
mechanism. **A press arriving less than `FALSE_START_FLOOR_MS` after `flipsAt`
is a false start**: refused with `false_start`, and the player sits out the rest
of the round. Human simple reaction to a visual stimulus does not go below about
150 ms, so the floor costs an honest player nothing and makes scheduling a press
self-defeating — the scheduled press lands too early to be accepted, and only
jitter could save it.

One rule covers both halves of the problem, because a press that beat the flip
measures negative and a negative is under the floor. `packages/core/src/reflex/`
holds it, with no I/O and a test of its own; the next reflex-shaped game
inherits it rather than re-deciding it.

**Lights borrows both, over a window instead of an instant.** Its round
carries `opensAt` and `closesAt`, server times every screen lights and darkens
its board against, so every seat plays a window of the same length whatever
its link, and the run of lights is built on every screen from a public `seed`.
Each `lights.tap` is stamped on arrival and counted only inside the window —
`LATE_TAP_GRACE_MS` past `closesAt` for the taps still in the air — and only
above `HIT_FLOOR_MS`, `FALSE_START_FLOOR_MS`'s twin: hit _n_ arriving before
`opensAt + n × HIT_FLOOR_MS` is not counted. Cumulative rather than between
two arrivals, because Wi-Fi bunches frames and a gap floor would refuse honest
hits. `packages/core/src/lights/counted-tap.ts` holds the rule. The window
is read off the round's own clock rather than stored, so a pause moves both
ends on by its length and the seat resumes with what it had left.

**Lights is also the one game whose frames do not publish.** A tap moves its
seat's count and nothing else; the round sends the whole snapshot on a tick
(`LIGHTS_PUBLISH_TICK_MS`, 250 ms) while a count moved since the last, through
a `publish` deadline. The snapshot rule holds — only its rate is chosen — and
24 seats tapping five times a second cost four snapshots a second instead of 120. The tap that arms the tick commits the room so its wake is set; the rest
touch memory alone.

**Shades borrows the scheduling and not the floor.** Its colour hides at
`round.content.hidesAt`, a server timestamp every screen schedules the same
way, so the room loses the colour at once rather than as each frame lands. The
colour itself is sent to every screen — a phone keeping it is no worse than a
photo of it — but only between the round's start and `hidesAt`, and again at
the reveal: the countdown and every snapshot in between carry `colour: null`,
so a screen reloading late never sees it, and an answer sent before `hidesAt`
is refused with `colour_still_shown`, because rebuilding a colour while looking
at it is copying it. `swatch-game.test.ts` searches the raw frames for it.

**Most likely's ballots never leave the server attached to a voter.** A ballot
is a `player.answer` naming a seat the round opened on, one shot.
Until the reveal, a screen is sent its own ballot (`yourBallot`) and nothing
else: `tally` is `null`, because a count seen while the box is open is a vote
to follow. At the reveal the tally is counts per seat, and the reveal's list of
answers carries an empty `said` for every voter — a table of family members
should not have to explain a vote. The pay says the rest on its own, since a
paid ballot went with the room. `most-likely-game.test.ts` checks every frame
sent before the reveal.

**An estimate's value is the console's until the reveal.** A player's round
carries the question — `kind: 'bank'` with its family and the place's names,
the unit derived from the family, or `kind: 'own'` with an evening's prompt
and unit as written — and `value: null`; the console reads the value on
`currentContent` while it holds no seat, and the wall never does. Every seat's
guess is hidden too (`revealedGuesses: null`), since a number seen on another
screen is an anchor to copy; a seat reads back its own as `yourGuess`. A guess
is one shot, refused at nought or below by the schema, and priced at the
close by its ratio to the truth alone (`@melee/core/estimate/estimate-pay`):
100 exact, falling on a log scale to nothing from a factor of three either
way — a country's area or a river's length is routinely missed by two at a table — and no
clock, because rushing an estimate is guessing. `estimate-game.test.ts` searches
every frame for the value.

**A higher-or-lower pair carries no value until the reveal.** A player's round
holds the round's pairs (one, `HIGHER_LOWER_PAIR_COUNT`), each its `ask` — a
family of the bank, or an evening's own prompt and unit — and the two names,
and which side is higher is the server's shuffle, a deck's pair included; the console reads `valuedPairs` while it holds no
seat, and the wall reads nothing. The sheet is one frame of a pick per pair, refused
at any other length and refused a second time, and a seat's own verdict stays
`null` until the reveal so a count of right pairs cannot be read as a hint.
`higher-lower-game.test.ts` searches every frame for the values.

**A mystery word travels to nobody before the reveal**, a seated console
included. Every screen reads its first letter, its length and the round's
language, and every seat's grid as `grids` — the marks of each try, `placed`,
`present` or `absent`, and no letter: who is one letter away is public, what
they typed is not. A seat reads its own tries with their letters
(`yourTries`); the console reads the word on `currentContent` while it holds
no seat, and the wall reads nothing more than a seat. A try is one
`player.answer` of kind `word`, sent once per try: the server folds it to
`A`–`Z` and refuses a line that is not one word, not the length, not on the
first letter or not in the round's dictionary with `not_one_word`,
`wrong_length`, `wrong_first_letter` or `not_in_dictionary` — none of them
costs a try. The seventh try, and any try after the word is found, is
`already_buzzed`. The reveal puts up `revealedWord` and every grid spelled out
(`revealedGrids`). `mystery-word-game.test.ts` searches every frame of a round,
a seated console's included, for the word.

**A longest word travels to nobody but its own seat before the reveal**, a
seated console included. The nine drawn letters are not the answer and every
screen reads them (`letters`), with the round's language and each seat's
longest length as `lengths` — a length is pressure, a word would be a copy. A
seat reads its own accepted words (`yourWords`); the console reads the draw's
longest words and their length on `currentContent` while it holds no seat,
and the wall reads nothing more than a seat. A seat's own verdict,
`{ kind: 'letters', length, bestLength }`, stays `null` until the reveal,
because `bestLength` says how long a word to look for. A word is one
`player.answer` of kind `letters`, sent as often as the seat likes: the server
folds it to `A`–`Z` and refuses a line that is not one word, uses a letter the
draw lacks or uses one more often than drawn, or is not in the round's
dictionary with `not_one_word`, `letter_not_in_draw` or `not_in_dictionary` —
none of them costs anything. A word once the seat's is as long as the draw's
longest is `already_buzzed`. The reveal puts up every seat's longest word
(`revealedWords`), the draw's longest (`bestWords`, three at most, familiar
first) and `bestLength`. `longest-word-game.test.ts` searches every frame of a
round, a seated console's included, for another seat's word.

**A make-the-number calculation travels to nobody but its own seat before the
reveal**, a seated console included. The six tiles and the target are not the
answer and every screen reads them (`tiles`, `target`), with each seat's
nearest value as `values` — _812_ is pressure, the steps would be a copy. A
seat reads its own accepted calculations (`yourCalculations`); the console
reads one shortest solution on `currentContent` while it holds no seat, and
the wall reads nothing more than a seat. A seat's own verdict,
`{ kind: 'calculation', value, distance }`, is sent during the round, since
its value and the target are on every screen already. A calculation is one
`player.answer` of kind `calculation`, one to five `steps` of
`{ left, operator, right }`, `operator` one of `add`, `subtract`, `multiply`,
`divide`, each operand an index into the values so far — 0–5 the tiles, 6
onward the results of the steps before. It is sent as often as the seat likes:
an operand not reached yet or used twice, a subtraction reaching zero or a
division leaving a remainder is `invalid_calculation`, and costs nothing — a
tapping screen never sends one. The seat keeps its nearest; a later one as far
off does not replace it, and the clock reads when the nearest was sent. A
calculation once the seat's makes the target is `already_buzzed`, and the round
closes once every stamped seat has. The reveal puts up every seat's nearest
calculation (`revealedCalculations`) and the draw's `solution`, in the same
step shape, using the fewest tiles. `make-number-game.test.ts` searches every
frame of a round, a seated console's included, for another seat's steps.

**A think-alike answer travels to nobody but its own seat before the close**,
a seated console and the wall included. The prompt is not the answer and
every screen reads it; a seat reads its own line (`yourAnswer`), and the
console and the wall read who has sent and never a word. A line is one
`player.answer` of kind `match`, at most 40 characters and sent once — a
second is `already_buzzed` — and a line still in the field as the round closes
is sent for the seat as a lean, `isUnsent`. Its verdict,
`{ kind: 'match', matched, others }`, is written at the close, when the room
is known: `others` is every other seat the round opened on, `matched` how many
of them wrote the same crowd key. The round closes once every stamped seat
has sent, and the reveal puts every answer up as `groups`, smallest first,
each with its `key`, its most-written `text`, its `authors` and the
`mergedKeys` the console folded into it. `host.mergeGroups` and
`host.splitGroup` re-pay the round on the spot, moving each seat's score by
the difference. `think-alike-game.test.ts` searches every frame of a round,
the console's and the wall's included, for another seat's line.

**A five-clues rung travels only once it is open, and the answer only at
the reveal** — to every screen, a seated or a seatless console and the wall
included: the server judges, and a console at the table is somebody's eyes,
so `currentContent.answer` is `null` — save in a `buzzer` round, where the
console judges what is said aloud and holds the answer, seated or not, a
seated console sitting the round out. The answer is `{ name, subject }`, the
name in the room's language and no code, so a subject that is not a country
travels the same way; `subject` is also on the round view from the first
frame, which is what the seat's field and the shut rungs are labelled by. The
round view's `clues` holds the open rungs, vaguest first, and none while the
countdown runs; a rung still to come — its numbers, its region, its outline
or flag file, its cities, its capital, a `text` rung's line or an `image`
rung's photograph — is in no frame. `openClueIndex` says
which is open, and `nextClueAt` when its window ends in server time, `null`
while the clock is stopped (the countdown, a pause, the console away, the
reveal). A window is `clueDurationMs` on the round's own clock, and the next
clue opens early once every seat still racing has answered on the open one.
`choices` holds four names in a `choice` round from the first frame,
shuffled; `answer` and the whole ladder
come with the reveal. `standings` says who found on which clue and who is
out, never what anyone guessed; `yourStanding` adds the reader's
`guessedOnClue`, which holds a typed or buzzing seat until the next clue.
Answers are `player.answer` of kind `typed` or `choice`: one typed guess a
clue, a second `already_buzzed`. A pick is **held** on its clue
(`content.picks`, read back as `round.yourPick`): another replaces it, and
`{ kind: 'takenBack' }` lets it go, because a wrong name puts the seat out and
waiting for the next clue is a move. It is judged as the clue closes
(`judgeHeldPicks`) — its window over, or every seat still racing holding one —
and paid on the press that last changed it. Until then nothing says right or
wrong, and `answers` tells the room who holds one, never which. Once judged, a
pick or an undo is `player_locked_out`, or `already_buzzed` for a seat that
found. In `buzzer` they are the shell's floor: `player.buzz`
takes it and stops the round's clock — `nextClueAt` `null`, no clue opening
under it, the window's remainder given back after — and `host.judge` grants a
`single` verdict. A miss or a floor run out holds the seat on
`lockedOutPlayerIds` until the next clue opens, one try a clue, a buzz there
refused `player_locked_out`; a right one closes the round, one winner, paid by
the clue open as the buzz arrived and the clock measured to its stamp. The
round closes once every stamped seat has found, is out or has guessed on the
last clue, and pays each by the clue it found on (`pointsForClue`), the clock
ordering one clue's ties.
`five-clues-game.test.ts` searches every frame of a whole round, per peer,
for a rung before it opened and for the answer before the reveal — in
`buzzer` too, where the console alone carries it.

## Errors

```jsonc
{ "type": "error", "code": "nickname_taken",
  "message": "Someone already took that name", "fatal": false }
```

`fatal` decides whether the client stops reconnecting. A refusal the user can
act on is non-fatal, so the socket stays open and the form retries on it:
`nickname_taken`, `nickname_of_away_seat`, `room_full`, `room_plays_aloud`, `host_only_action`,
`invalid_message`, `sheet_not_full`, `colour_still_shown`, `room_paused`, a
mystery word's four refused tries, a longest word's three refused words and
`invalid_calculation`, `chat_too_fast`, and `rate_limited`.

Fatal, followed by close code 1008: `room_not_found`,
`protocol_version_mismatch`, `host_already_connected`, `host_reconnecting`,
`opened_elsewhere`.

**What one socket and one room may cost** is bounded before any frame is
read, in `socket-limits.ts`, because every accepted change costs a view per
socket: a room takes 100 sockets, the next refused `room_full` and closed
1013 so the client retries; a session holds 3, and the fourth ends its
oldest with a fatal `opened_elsewhere` — the newest is the screen in
somebody's hand, and a non-fatal end would have two tabs take the seat from
each other for the evening. A socket has 10 s to say hello, a refused hello
counting as one, so a join form keeps its socket while a new name is typed.
A frame runs to 4 KiB, the console's to 512 KiB for its decks, measured
before `JSON.parse`; a socket spends from a bucket of 60 frames refilled at
20 a second, and a run past it is told `rate_limited` once and dropped
unread.

**A fatal frame ends the session on its own.** The client acts on the frame, not
on the socket closing after it, and the difference was invisible while every
fatal refusal came from `reject`, which sends and then closes. `host.closeRoom`
broke the tie: the server is answering a _third party_, so the error lands on
two dozen player sockets nobody was closing, and every screen sat on a stale
scoreboard — live and lying — while the room no longer existed. Acting on the
frame is the guarantee the client owes.

The server closes those sockets too, right after the frame (`endConnection`):
a client that ignored a fatal frame used to keep its role, so a console the
token had displaced still read every answer and could close the room, and on
the Worker a socket kept open past `host.closeRoom` was paired with the next
room dealt the same code. The close is what the server owes; the client never
waits for it.

`removed_by_host` is the same shape one scope down, and it was the whole of what
`host.removePlayer` was missing: the seat came off the roster and the screen was
told nothing, so it kept receiving `room.updated` with a `youId` no longer in
`players` and quietly fell back to _You_ and `0` — a screen that had stopped
counting and did not say so. The frame goes to that player's connections only,
before the seat is taken, and their connection is unregistered on the way out so
the broadcast that follows never reaches them. It is one of the two refusals in
`refusalVoidsSeat` for a room that still answers: the code keeps resolving, and a
claim replayed on the next reload would be welcomed straight back in.

A console that took a seat is refused nothing when the host removes it from the
roster. It is losing the seat, not the room it is running, and there is no frame
that says that — the one above would be a lie its own screen would act on.

`host_already_connected` now travels both ways for the same reason: at the door
it is `reject`, and to a console displaced by a screen presenting the token it is
a bare frame on a socket that did nothing wrong. A `Connection` carries a `send`
and never its own socket, so closing somebody else's is not something the server
can do anyway.

**A code exists when something sends it.** `not_implemented` was the one
exception — a placeholder so a half-built stage could answer honestly instead of
borrowing a code that meant something else — and it outlived the last stage that
sent it by four games, as dead vocabulary carrying a translated string in both
locales. It is gone. The next thing that is not built yet does not get a code
for saying so; it gets finished, or it stays off the wire.

## Versioning

`PROTOCOL_VERSION` is sent in `hello` and echoed in `welcome`. A mismatch closes
the socket — both sides ship from this repository, so the only realistic cause
is a tab left open across a redeploy, and a stale tab desynchronising a live
game is worse than a reload. The screen reloads itself on that refusal
(`reloadOntoNewBuild`), since the room and the seat live on the server; a
second refusal inside the cooldown is shown instead, so a broken deploy
cannot loop.

Bump it only when an older peer could **mis-read** a frame. Adding a field or a
message an old client ignores does not qualify.
