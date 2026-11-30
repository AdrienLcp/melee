# Three bugs a table reported, and the logs that would have named them

Feedback of 30/11/2026, relayed by Adrien from people who played without
him. Production ran `7f34944`, same code as `main` for all three.

**Run this one first**: the only trace of their evening is in Workers Logs,
kept three days — the lines for room `B4KH` (28/11, 19:26–20:13 UTC) expire
around 1/12 20:00 UTC.

## What Adrien said

> ils ont eu plusieurs fois (ils ont utilisé le terme "tout le temps") la même
> chanson en "blind test des années 70" […] apparemment ils ont eu du "Jane
> Birkin" en boucle.

> Ils ont eu un "compte à rebours", je pense qu'ils parlent du jeu "horloge
> interne", apparemment il y a eu un gros décalage de plus de 10 secondes
> entre tous les joueurs qui ont cliqué à peu près en même temps, et le
> résultat, qui leur mettait tous plus de 10 secondes d'écart.

> ils ont eu une question "silhouettes" avec comme question "Quel paie une
> cette forme", ça ne veut rien dire.

> Si tu vois des soucis, n'hésite pas à améliorer les logs au passage pour
> remonter des problèmes avec plus de contexte.

## 1. Inner clock: a hold is counted as part of the count — cause read in code

A count is `press.atServerTime − round.startsAt`
(`apps/server/src/domain/round/innerclock-round.ts:120`, and
`packages/core/src/innerclock/counted-board.ts:44` on the reveal). `host.pause`
and a host socket closing both stop the round
(`round-service.ts:1959`, `round-conductor.ts:1436`) and refuse every press
with `room_paused` / `host_away` (`socket-handler.ts:517-535`), but
`startsAt` never moves (`round-service.ts:2041-2059`). Everyone presses as
the host comes back and carries the hold's length.

Likely trigger: room `B4KH` was hosted from a Samsung television that
reported `clip-fault blocked` on twelve countdowns in a row — a console that
kept dropping.

- Reproduce: `pnpm dev`, muted, a host and two players, target 20; pause ten
  seconds mid-count (then the same with the host tab offline); the reveal
  reads about +10 s for everyone. Write it as a failing test in
  `innerclock-game.test.ts` first.
- Fix where the round resumes: the time held leaves the count. Then ask
  whether a count interrupted at all is still a fair round — a head that was
  counting cannot resume at 12 — and whether the round should rather be dealt
  again.
- Beside it: a refused press still locks the button
  (`apps/game/src/features/player/innerclock-press.tsx:48-51`), so that seat
  shows as silent.
- Every other game clocked from `startsAt` has the same question: check what
  a hold does to `clockedPay` and to the reflex race.

## 2. A French question translated by the browser

The source is right: `'Quel pays a cette forme ?'`
(`apps/server/src/infrastructure/questions/silhouette-questions.ts:48`) and
`Centrafrique` (`packages/core/src/countries/country-names-fr.ts:47`); the
photo showed that name respelled with a hyphen, which exists nowhere. A room page is served
`<html lang="en">` (`apps/game/index.html:2`; `/play/ABCD` in production) and
the locale is stamped by script afterwards (`initial-locale.ts:47`), with no
`translate="no"` anywhere: a browser translating "English" into French turns
_pays_ into _paie_ and _a_ into _une_.

Fix: the Worker serves a room page with the `lang` it will render in
(`apps/server/src/worker.ts`), and the game's text is marked not to be
translated — a translated answer is a wrong answer in a game matched on
words. Verify on a phone browser set to offer translation, and that the
prerendered pages still carry their own `lang`.

## 3. The same seventies song — not reproduced

No hole inside one room: `playedContentIds` and `trackHistory` are checked at
`track-pool.ts:277-292`, survive a replay (`round-service.ts:2391-2406`) and
reset only with a new room (`new-room.ts:56,65`). The pool measured on
Deezer today is 100 tracks (70 international, 50 French,
`deezer-client.ts:413-441`), one of them Jane Birkin's.

Leads, in the order to check:

1. The draw across rooms. Nothing is remembered between two rooms, so deal
   the first five seventies tracks of a thousand new rooms and count: a draw
   that favours the head of a list makes every evening open on the same
   songs.
2. Decoys are read from the pool without being spent
   (`track-pool.ts:310-333`): in `choice` mode a name can sit among the four
   picks round after round. "Du Jane Birkin en boucle" may be a choice, not
   the answer.
3. A Deezer list that fails thins the pool without a word.
4. Playlist and search sources skip the artist guard (`:290-292`).
5. The speaker replaying a stale clip on that television
   (`round-audio.ts`): read, not shown.

## 4. Logs

Today: `Socket joined` (code, game, phase, role), rejected frames, track-draw
failures, abandoned rooms — three days in Workers Logs, dashboard only; the
`reports` table (D1) holds errors and clip faults, read with `pnpm reports`
(`scripts/operations/reports.ts`, SELECT only, works with the wrangler login
on Adrien's machine). Read `docs/observability.md` before adding.

Missing, and what each bug needed:

- a round opening: round id, game, `startsAt`, the target or the content id
  dealt, the pool's size after filtering and which lists answered;
- a hold: pause and resume, the host's socket closing and coming back, with
  how long it lasted;
- a refusal that changes what a seat sees (`host_away`, `room_paused`,
  `joined_mid_round`), counted per round rather than one line a press;
- a room and round id on every line, so one evening reads as one thread.

One line per event, no name and no answer in any of them
(`.claude/rules/privacy.md`, and the /legal page stays true).

## Done when

The Inner clock test fails then passes, the three leads of the seventies
draw are each measured and written down (found or cleared), a room page is
served in its own language and marked untranslatable, the new log lines are
in `docs/observability.md`, and `CHANGELOG.md` says what a table will notice.

<!-- cspell:locale en,en-GB,fr -->
