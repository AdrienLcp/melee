# 86 — Duo, carré, cash

**Done.** Two steps on one branch, pushed once: the mode shows in the
console's strip the moment the capabilities offer it, so the server never
lands without its screens.

What the session decided and found, against the plan below:

- **The words** (settled with Adrien on 2026-12-06): the mode is _Au choix_ /
  _Your call_ / _À escolha_, and its three presses carry the names of the
  modes they play — _Deux propositions · Quatre propositions · On tape_,
  _Two choices · Four choices · Type it_, _Duas opções · Quatro opções ·
  Escrever_ — so the list of modes never repeats a word and a press says
  what it plays. _Cash_ could not name `typed`: a typed blind test allows
  as many guesses as the clip, and _cash_ is one shot. The blind test opens
  on this mode since the same day.
- **The mark**: `StakeMark`, the choice tiles' own shapes — two for the duo,
  four for the square — and an empty field for cash, on the pawn's foot and
  before the figure on a row.
- **The presses shrink where they stand** rather than stepping down: they
  fill the box to its floor, and a step down carried them past a landscape
  screen (`choice-fits` caught it).
- **The mode strip went four wide**: one row from 46rem, two by two down to
  32rem, a column below — Portuguese binds, 711px on one row.
- Played muted: quiz cash 90+8, square 54+5, duo 36+3; blind test square
  54+3; a flash 54+6, 36+4 and a cash half 36 with no speed.

A fourth way to answer the blind test and the quiz. Each seat reads the
question, then chooses how much help it takes — two candidates (_duo_), four
(_carré_) or none (_cash_) — and the less help, the more a right answer pays.

## What was asked, and what this plan adds

Adrien, 05/12/2026, in his words:

- « une option "duo / carré / cash" pour répondre à des questions dans
  certains jeux »;
- « ce serait au joueur de choisir entre les trois, et gagnerait plus ou
  moins de points »;
- « si cette option est cochée sur une manche de blind test, évidemment, le
  cash n'aurait droit qu'à un essai ».

Everything else below is this plan's and has not been played: the mode rather
than a switch, the scale, the two games, what the wall shows. Correct it in
place when a table disagrees.

## The round

- **An answer mode, `staked`**, beside `choice` and `typed` on the blind test
  and the quiz, and nowhere else — the map's naming took it on 2026-12-14,
  four names drawn for it as for a `choice` round. A switch laid over the other modes would
  leave `choice` or `typed` selected and meaning nothing, and would have to be
  refused under `buzzer`. `choice` stays what both games open on.
- **A stake is `duo`, `square` or `cash`**, taken once a round by each seat,
  after the question is up and the clock is running, and **final**: a seat
  that read four candidates never moves to cash.
- **One answer each, whatever the stake.** A pick was one shot when this was
  written; since 2026-12-30 it may change until the round closes
  (`docs/realtime-protocol.md`, _A pick may change until the round closes_);
  a cash line is one shot too — in the blind test it banks whichever halves it
  holds, both, one or none, and the field closes. A cash line still in its
  field when the clock runs out is graded as the seat's answer, as a typed
  lean is today, with no speed. A seat that staked on candidates and picked
  none, or never staked, is paid nothing.
- **The same two for everyone.** The round draws its four candidates as a
  `choice` round does, then one decoy to stand beside the answer in the duo,
  once: two seats comparing two different pairs would read the answer off
  what they share.
- **Every question offers all three.** A `staked` room draws as a `typed` one
  does and skips the `choiceOnly` rows (423 of 7 832 French rows, 647 of
  4 968 English, 252 of 3 488 Portuguese): they cannot be asked cash, and a
  round where one press is dead changes the rule from one question to the
  next.

## The pay

The answer is graded and clocked exactly as it is today, then multiplied by
its stake's share — `STAKE_SHARES`, one constant in
`@melee/core/scoring/`:

| Stake    | Share | Right, clock on | Right, clock off |
| -------- | ----- | --------------- | ---------------- |
| `duo`    | 0.4   | 36 to 40        | 40               |
| `square` | 0.6   | 54 to 60        | 60               |
| `cash`   | 1     | 90 to 100       | 100              |

- **Why 40 and not 30 or the show's 20**: a seat that knows nothing expects
  half a duo or a quarter of a square. At 30 or 20 the square is the better
  blind guess and the duo is never the right press; at 40 the duo is the
  guess (20 against 15), the square is for a seat that will know it when it
  sees it, cash for one that can say it unprompted.
- **The share is applied after the clock, not before.** Fed to `clockedPay`
  as what the answer earned, a right square would count as an imperfect
  answer and never race. The rule that only a perfect answer races exists so
  a worse answer sent early never beats a better one sent late; the three
  bands above do not overlap, so racing inside one inverts nothing.
- **`isPerfect` is a right cash answer alone**: the board's top step is not
  for a pick between two.
- A blind test cash line holding one half is paid as a right square, 54 to
  60 with the clock on (`stakePaidAs`). It was first 36, a duo's pay, until a
  table pointed out that the artist alone often wins the square by crossing
  out the other three: the same knowledge paid less for daring cash.
- **The catalogue's ruling stands and needs a paragraph**
  ([`game-catalogue.md`](../game-catalogue.md), _Every round pays the same
  hundred_): typing stopped paying three picks because a room played one
  mode, so the ratio priced games. Here the seat chooses, so the ratio prices
  the answer again, under the same ceiling of 100.

## What no screen may hold

- **A seat is sent candidates only after its stake, and only its stake's.**
  `content.choices` is empty for every reader as the round opens; the frame
  after a seat's stake carries its two or its four, to that seat alone; a
  cash seat's stays empty until the reveal.
- **The wall holds none before the reveal**, nor does a seat watching a duel:
  a cash seat reads the wall.
- An unseated console holds all four from the start, as it holds the answer;
  a seated one is a seat.
- At the reveal every screen holds the four, so a pick prints in each
  screen's language.
- **A cash line of digits is not a pick.** `pickedChoiceIndexOf` reads any
  all-digit line as a place among the candidates, so a cash seat typing `2`
  to _how many…_ would print the third candidate on the reveal. A line is
  read as a pick only where its seat's stake is `duo` or `square`.
- Who staked what is public as it is taken: it names no candidate, and a
  table seeing who dared cash is half the fun.

## Protocol

- `staked` in `answerModes`, `modeSettingsSchema` and
  `DEFAULT_MODE_SETTINGS`; a `stakeSchema` of `duo`, `square`, `cash`.
- `player.stake`, `{ roundId, stake }`. Refused like an answer
  (`answerableRound`), `invalid_message` outside a `staked` round, and
  `already_buzzed` when the seat holds a stake.
- `round.stakes`, `{ playerId, stake }[]`, on every view.
- `player.answer` unchanged. A duo seat's `choiceIndex` is a place among the
  two it holds; the server maps it to its place among the four before it
  grades, and that place is what the line says. An answer whose kind does not
  match the seat's stake, or sent before one, is `invalid_message`.
- `PROTOCOL_VERSION` moves: an older screen cannot parse the new mode.

## Step 1 — served

- `packages/protocol`: `room.ts`, `client-message.ts`, `version.ts`.
- `packages/core`: `room/game-capabilities.ts` (the two games take
  `SERVED_MODES` plus `staked`; five clues keeps `SERVED_MODES`), the stake
  shares and their test, `room/settings-summary.ts`.
- `apps/server/src/domain/round/round-service.ts`: `blindtestContent` and
  `quizContent` draw candidates for `staked` too and the duo's pair with
  them; a `registerStake`; `registerAnswer` and `registerLean` check the
  stake; `settleSimultaneousRound` applies the share. `takesRetries` is left
  alone, which is what makes cash one try.
- `domain/room/room.ts` and `stored-round.ts`: the stakes and the duo's pair
  are part of the round a Durable Object writes and reads back.
- `domain/room/room-view.ts`: `choices` per reader, as above.
- `infrastructure/messaging/`: the frame's handler; `round-conductor.ts`
  keeps `showsItsCandidates` on `choice` alone.
- `infrastructure/mcp/evening-tools.ts`: `describe_games` names the mode.
- A table answering aloud is judged on its console whatever the mode: check a
  `staked` room degrades there as a `choice` one does.
- Tests, each seen red once: the pay table with the clock on and off; the
  blind test's one cash try and its half; a stake taken twice; an answer
  against the stake; and the leaks over whole transcripts — a cash seat's
  holds no candidate before the reveal, a duo seat's holds its two and never
  the other two, the wall's holds none (`wall.test.ts`).

## Step 2 — the screens

Start with `/impeccable`: the stake step and the way a stake is drawn on a
pawn are new pieces.

- **The seat** (`features/player/player-round-stage.tsx`): the question and
  the clock, then three presses that each say their worth; the press taken,
  they leave and the two tiles, the four tiles (`ChoosingRound`) or the field
  (`TypedAnswer`, closed after one send) enter. That change is a motion, and
  it is filmed (`docs/browser-driving.md`).
- **A seated console** takes the same framed screen:
  `features/host/seated-choosing-round.ts` reads `staked` as it reads
  `choice`.
- **The wall and the console's stage** (`features/host/playing-stage.tsx`):
  the question with no candidate under it, and each seat's stake on its pawn
  as it is taken.
- **The reveal**: the four candidates, and each row of _This round_ carries
  its seat's stake beside what it was paid.
- **The setup**: a fourth option in the mode strip of both games —
  `host.answerMode.staked`, « Duo, carré, cash » — within the strip's width
  (`e2e/strip-rows.spec.ts`).
- Strings in the three dictionaries. The stakes are the shell's: both games
  print them unchanged.
- Nothing scrolls while a seat answers: the stake step and the duo join
  `e2e/choice-fits.spec.ts`, and `e2e/everyone-answers.spec.ts` plays a
  staked round.

## Left to the session

- **The English and Portuguese words.** _Duo, carré, cash_ is a French
  television format and reads as nothing elsewhere. Settled above, under _The words_.
- **How a stake is drawn** on the wall's pawns and the reveal's rows at 24
  seats: a mark, never a word a row.

## Not in this stage

- Five clues: its ladder already pays the seat that dares early.
- The map's naming rounds: the same two modes, and the cheapest to add once
  a table has played this.
- A stake that moves once the candidates are read, or a host fixing one stake
  for the whole table: the second is `choice` or `typed`.

## Done when

- A quiz round and a blind test round, a flash included, are played muted on
  a wall, a seated console and two seats, one seat on each stake, and each is
  paid by the table above.
- The wall and the reveal are seen at 24 seats with long names at phone
  width, in both palettes, in French.
- The stake step's change to the answer is filmed.
- `pnpm validate`, the two e2e specs above, the docs that name the modes
  (`CLAUDE.md`, `docs/glossary.md`, `docs/realtime-protocol.md`,
  `docs/game-catalogue.md`) and the changelog.

<!-- cspell:locale en,en-GB,fr,pt,pt-PT -->
