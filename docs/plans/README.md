# The staged build

**Every stage below is done or dropped: nothing here is waiting to be built.**
The files are the record of what was decided and measured, kept because the
code and the docs point at them. Open one only to learn why something is the
way it is; what each delivered is in [`history.md`](history.md).

A stage file is what was decided _then_: where it disagrees with the code or
with a later stage, the code is right.

## A new stage

Only for work too large for one session. The file states its goal, the
protocol changes, the files touched, the decisions left open and **how to tell
it is done**. It takes one line here, marked **to do** or **half done** with
what is still owed, and loses the mark when it ships. Its sessions update it
while it runs, never after.

- A new rule in `packages/core` arrives with a test, broken on purpose once.
- No message is left unserved ([`../realtime-protocol.md`](../realtime-protocol.md)).

## Stages

- [00 — Bootstrap](00-bootstrap.md)
- [01 — Round engine](01-round-engine.md)
- [02 — Host console](02-host-console.md)
- [03 — Player round](03-player-round.md)
- [04 — Reveal & scoreboard](04-reveal-scoreboard.md)
- [05 — Design pass](05-design-pass.md)
- [06 — Testing](06-testing.md)
- [07 — Language & appearance](07-i18n.md)
- [08 — Deploy](08-deploy.md)
- [09 — Answer modes](09-answer-modes.md)
- [10 — Per-device audio](10-per-device-audio.md) — dropped, built otherwise
- [11 — The seam, and the buzzer](11-buzzer.md)
- [12 — Trivia](12-trivia.md)
- [13 — The room comes first](13-room-first.md)
- [14 — Question languages](14-question-languages.md)
- [15 — Room social](15-room-social.md) — chat done, public rooms dropped
- [17 — Mid-game join](17-mid-game-join.md)
- [18 — Reflex race](18-reflex-race.md)
- [19 — A URL per language](19-locale-urls.md)
- [20 — A document that paints itself](20-critical-css.md)
- [21 — Questions the room has heard of](21-well-known-questions.md)
- [22 — The thin French subjects](22-thin-french-subjects.md)
- [23 — The name a room shouts](23-the-name-a-room-shouts.md)
- [24 — The chip that says what it gives](24-the-chip-that-says-what-it-gives.md)
- [25 — The slate](25-slate.md)
- [26 — Slate labels and early marking](26-slate-labels-and-early-marking.md)
- [27 — The wall](27-host-remote.md)
- [28 — One Durable Object per room](28-cloudflare.md)
- [29 — A new UI, from zero](29-redesign.md)
- [30 — Taverne](30-taverne.md) — dropped
- [31 — Play right away](31-play-right-away.md)
- [32 — Quotes](32-quotes.md)
- [33 — Questions a French table knows](33-questions-a-french-table-knows.md)
- [34 — The evening](34-the-evening/README.md)
- [35 — Inner clock](35-inner-clock.md)
- [36 — Matchsticks](36-matchsticks.md)
- [37 — Flags](37-flags.md)
- [38 — Timeline](38-timeline.md)
- [39 — Emoji rebus](39-emoji-rebus.md)
- [40 — A line-up of variants](40-line-up-of-variants.md)
- [41 — One table](41-one-table.md)
- [42 — A prepared evening](42-a-prepared-evening.md)
- [43 — Host controls](43-host-controls.md)
- [44 — Ready-made challenges](44-ready-made-challenges.md)
- [45 — Guess nine](45-guess-nine.md)
- [46 — Straight into the room](46-straight-into-the-room.md)
- [47 — Which screen does what](47-which-screen-does-what.md)
- [48 — Capitals](48-capitals.md)
- [49 — Saved evenings](49-saved-evenings.md)
- [50 — Petit Bac](50-petit-bac.md)
- [51 — Who plays](51-who-plays.md)
- [52 — Black square and Atlas](52-black-square-and-atlas.md)
- [53 — Black square audit](53-black-square-audit.md)
- [54 — Swatch](54-swatch.md)
- [55 — The chance pool](55-chance-pool.md)
- [56 — Most likely](56-most-likely.md)
- [57 — Silhouettes](57-silhouettes.md)
- [58 — Estimate](58-estimate.md)
- [59 — Higher or lower](59-higher-lower.md)
- [60 — Home rows](60-home-rows.md)
- [61 — Cumulative track sources](61-cumulative-track-sources.md)
- [62 — Difficulty](62-difficulty.md)
- [63 — Black square themes](63-black-square-themes.md)
- [64 — An evening shared by link](64-shared-evening.md)
- [65 — A page for the assistant's door](65-assistant-page.md)
- [66 — Mystery word](66-mystery-word.md)
- [67 — Longest word](67-longest-word.md)
- [68 — An evening's own content](68-evening-content.md)
- [69 — Make the number](69-make-the-number.md)
- [70 — Think alike](70-think-alike.md)
- [71 — Pictures for the estimate](71-estimate-pictures.md)
- [72 — Portuguese](72-portuguese.md)
- [73 — Five clues](73-five-clues.md)
- [74 — Lights](74-lights.md)
- [75 — Plus ou moins as a format](75-higher-lower-as-a-format.md)
- [76 — Lumières as a format](76-lights-as-a-format.md)
- [77 — Blind test « Flash »](77-blindtest-flash.md)
- [78 — Ambient music](78-ambient-music.md)
- [79 — Sans frontières](79-international.md)
- [81 — Puzzles](81-puzzles.md)
- [82 — The rush](82-rush.md)
- [83 — To scale](83-to-scale.md)
- [85 — Pairs](85-pairs.md)
- [86 — Duo, carré, cash](86-duo-square-cash.md)
- [87 — Compose an evening](87-compose-an-evening.md)
- [88 — Logic](88-logic.md)
- [89 — Neo-brutalism](89-neo-brutalism.md)
