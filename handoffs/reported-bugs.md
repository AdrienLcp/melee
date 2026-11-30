# Three bugs a table reported — fixes written, not validated, not committed

Feedback of 30/11/2026 on room `B4KH` (played 28/11). The four fixes below
sit **uncommitted in the working tree of `C:/git/melee`** since 30/11: no
`pnpm validate`, no build, no e2e and no browser has run over them. Unit
tests, `pnpm typecheck` and `pnpm lint:ci` were green when the session
stopped.

The raw extract is git-ignored on Adrien's machine:
`.playwright-mcp/b4kh/timeline.md` and `reports.json`.

## What is left, in order

1. **`pnpm validate`, once**, and fix what it finds.
2. **Browser checks, muted** (`docs/browser-driving.md`):
   - a blind test over three rounds, then another game, then a blind test
     again: each clip sounds, the reveal keeps it, nothing sounds under the
     next game; a console reloaded mid-round and pressed once picks the clip
     up. No television was at hand: the change to `round-audio.ts` has run in
     no browser at all.
   - Inner clock: pause ten seconds mid-count, resume, press — the reveal
     reads the count without the hold; a press refused during the pause
     leaves the button pressable.
   - `/fr`, create a table: on `/host/XXXX` the root gains `translate="no"`
     and the head Google's no-translate tag; back on the home both go; a cold
     load of `/play/XXXX` carries both before and after hydration.
   - behind the Worker (wrangler on the built `dist`, or staging):
     `curl -H "Accept-Language: fr-FR,fr;q=0.9,en;q=0.8"` on `/play/ABCD`,
     `/PLAY/ABCD`, `/host/ABCD`, `/wall`, `/pair/XXXX` answers
     `<html lang="fr" translate="no">` with `Vary: Accept-Language`,
     `Cache-Control: no-cache`, `X-Robots-Tag: noindex` and no `ETag`;
     `pt-BR` gives `lang="pt"`, no header `lang="en"`; `/fr` and `/en/quiz`
     keep their build `lang` and their `ETag`; `/api/nope` is still a 404.
     The glob semantics of `run_worker_first` (`/wall` beside `/wall/*`,
     case) were taken from Cloudflare's docs, never observed.
3. **Loose ends the fixes turned up**:
   - `apps/game/src/features/host/innerclock-stage.tsx` (the seated
     console) locks its press after a refusal the way the player's did:
     give it `isPressBelieved` (`helpers/believed-press.ts`) too.
   - a blind test fault's `path` for a search source is
     `/search?q=<typed query>`, and the existing warn/error lines log
     `faults` whole: a typed search in a log line, against
     `.claude/rules/privacy.md`. Log the path without its query.
   - `privacy.md` says a log line carries "codes, counts and paths"; the new
     lines also carry ids, timestamps and durations. Say so there.
   - `.claude/rules/i18n.md`: the front matter's `paths:` entry and the
     `translator.test.ts` pointer still name `packages/core/src/i18n/`, a
     folder that no longer exists.
   - a round dropped before its reveal (`host.changeGame`, a game ended
     mid-round) writes no `Round revealed` line, so its refusals are never
     logged.
4. **The seventies draw is still not explained** — see below; leads 1 to 4
   were not measured.
5. **`CHANGELOG.md`** (drafts below), delete this file, commit by path
   (`.claude/rules/committing.md` — the new files need `git add` first),
   push.

## The same song: what was established, and what was not

The television ran the build **before** `3c74c0d8` (_Sound the blind test on
a Samsung television_, committed 28/11 23:36 UTC, the evening ended 20:57
UTC): the client's `clip-fault` rows carry no `audio.armingRefusal` key, a
field that commit added. On that build the press arming the sound was
refused on a browser that plays one media element at a time, so the console
held **no deck all evening** — which is what `blocked` at the start of all
twelve countdowns, one row a round, says. `round-audio.ts` therefore sounded
no clip that night, stale or not, and the soundtrack gives way through a
blind test round (`ambientMoodOf`): those rounds were silent on that screen.
The sound check's sample is Daft Punk and is offered in the lobby alone.
The server swaps no track on a `blocked` report.

So "the same song" was **not** a clip that screen replayed. What is left is
leads 1 to 4 of the draw, unmeasured, lead 2 first: in `choice` mode the
decoys are read from the pool without being spent
(`apps/server/src/infrastructure/music/track-pool.ts` ~310–333), so one name
can sit among the four picks round after round — and a silent round is read
off its four picks.

1. The draw across rooms: deal the first five seventies tracks of a thousand
   new rooms and count.
2. Decoys never spent (above).
3. A Deezer list that fails thins the pool without a word.
4. Playlist and search sources skip the artist guard (`track-pool.ts`
   ~290–292).

What changed in `round-audio.ts` is a guard, not a reproduced fix: a deck
the round on screen no longer plays is emptied back to the silence it was
blessed on (`emptyDeck`) instead of paused holding its clip, and a press
taken while an arming is still being answered is ignored (`isArmingRef`) —
a second pair of decks left the clip playing from the first, which no later
round reached.

## What is in the working tree

**Audio** — `apps/game/src/features/host/round-audio.ts`,
`apps/game/public/_headers` (comment).

**Inner clock, the reflex race and the log lines** —
`apps/server/src/domain/room/room.ts`, `domain/room/stored-round.ts` and its
test, `domain/round/round-service.ts` and its test,
`infrastructure/logging/room-log-fields.ts`,
`infrastructure/messaging/connection.ts`, `outbound.ts`, `room-engine.ts`,
`round-conductor.ts`, `socket-handler.ts`,
`infrastructure/worker/room-object.ts`, `__tests__/innerclock-game.test.ts`,
`__tests__/reflex-game.test.ts`,
`apps/game/src/features/player/innerclock-press.tsx`,
`player-round-stage.tsx`, `docs/observability.md`,
`docs/realtime-protocol.md`. New: `apps/server/src/domain/round/round-refusals.ts`,
`apps/server/src/__tests__/round-logging.test.ts`,
`apps/game/src/helpers/believed-press.ts` and its test.

A resume in `playing` moves `round.startsAt` forward by the hold
(`takeHoldOutOfRound`), with the presses already recorded, so scoring, the
counted board and every screen read the same clock. The Inner clock test was
red first: `expected 2036 to be less than 1500`. The reflex race had the
same fault (`flipsAt` is `startsAt + flipDelayMs`) and Shades' `hidesAt`
too; `clockedPay` did not, being paid from the round's own stopped clock.
New lines: `Round opened`, `Round revealed` (with the refusals counted),
`Host paused the round`, `Host resumed the round`, `Host left the room`,
`Host came back`; `roomLogFields` adds `roundId` and `roundIndex`.

**The room page** — `apps/game/index.html`, `apps/game/scripts/prerender.ts`,
`apps/game/src/infrastructure/browser.ts`,
`apps/game/src/presentation/app-shell.tsx`,
`presentation/i18n/initial-locale.ts`, `apps/server/src/worker.ts`,
`apps/server/wrangler.jsonc`, `apps/server/package.json`, `pnpm-lock.yaml`,
`packages/protocol/src/routes.ts`, `.claude/rules/i18n.md`. New:
`apps/game/src/helpers/page-translation.ts` and its test,
`apps/game/src/presentation/use-untranslated-rooms.ts`,
`apps/game/src/infrastructure/router/locale-free-pages.test.ts`,
`apps/server/src/infrastructure/http/shell-document.ts` and its test.

The cost: every room-page document load now invokes the Worker
(`run_worker_first`), and is a full fetch rather than a possible 304.

## Changelog drafts (Fixes)

- `[Shared]` **A pause no longer counts against anyone.** In Inner clock a
  pause, or the host's screen dropping out, was counted into every count: a
  table that pressed together read ten seconds off. The count now picks up
  where it stopped. The reflex race waits out the hold the same way, and a
  press that landed as the room paused no longer leaves that button stuck
  for the round.
- `[Shared]` **A phone no longer translates a table's screens.** A browser
  that took the page for English rewrote French questions and country names
  into words nobody wrote. A table's page says it is not to be translated
  and is served in the language the device asks for; the site's own pages
  can still be translated.
- `[Game]` **A speaker keeps no earlier round's clip.** A deck the round no
  longer plays is emptied instead of paused, and a second press while the
  sound is being armed is ignored.
- `[Server]` Internal: a round opening and revealing, a pause, the host
  leaving and coming back are each one log line carrying the room and the
  round.

<!-- cspell:locale en,en-GB,fr -->
