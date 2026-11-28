# Handoff — an unsent answer still counts when the clock runs out

_Rewritten 2026-11-28 · `C:/git/melee`, on `main`. Wave 3, the last session of
the series: it runs the one `pnpm validate`, then deletes the `handoffs/`
folder if the table is empty._

Adrien: « Dans le jeu allumettes, je te l'avais déjà dit, et il faut que ce
soit pour tous les jeux comme ça : quand on a changé un truc, qu'on n'a pas
encore validé, mais que le chrono arrive à la fin, il faut quand même prendre
en compte ce que le joueur a changé en dernier et l'envoyer comme réponse.
Imagine le joueur n'a pas le temps de cliquer sur valider alors qu'il avait
trouvé la solution à une seconde de la fin. »

## Done (on `main`)

- **Server and protocol** (`56b76f76`, PROTOCOL_VERSION 82): `player.lean`
  carries `move`, `number`, `word` and `typed` beside the old kinds
  (`packages/protocol/src/client-message.ts`, `leanAnswerSchema`).
  `registerLean` (`round-service.ts`) accepts a lean between two tries in a
  retry mode (`typed`, `word`), runs it through `acceptedTry` (a row that is
  not a word drops the lean, refused nothing) and grades it against the
  current `held`; a sent try deletes the lean. `takeUnsentLeans` keeps a
  black-square line on the sheet (`keepBlackSquareLine`) and runs before
  `payEstimates`, which reads `attempts.isUnsent`. Five clues has its own:
  `leanFiveCluesLine` and `takeUnsentFiveCluesLines` (`five-clues-round.ts`),
  run in `climbOnTime` before the next clue opens and at the close — the line
  is guessed on the clue whose window ran out, no speed share. A socket test
  per game (matchsticks, estimate, mystery word, quiz, blind test typed in
  `answer-modes`, black square, five clues), helper `leanAndWait` in
  `room-harness.ts`; all seen red.
- **Allumettes screen** (`b6f16560`): `matchsticks-move.tsx` leans the stick
  laid, `null` on a put back, on the player's page and the seated console.
- **Plus ou moins has nothing to lean**: `HIGHER_LOWER_PAIR_COUNT` is 1, so
  the pick is the send. The `pairs` lean was taken back.

## Next steps

1. **Wire the remaining screens** with `useLean` (pattern:
   `think-alike-answer.tsx`: props `closesInMs` + `onLean`, `leaning.cancel()`
   on a successful send), on `player/player-round-stage.tsx` and the seated
   console `host/playing-stage.tsx` (`closesInMs` is already computed there):
   - `EstimateAnswer` — `{ kind: 'number', guess }` while the field parses to
     a valid number, `null` when emptied.
   - `MysteryWordAnswer` — `{ kind: 'word', guess }` only when the row is
     full length, `null` otherwise.
   - `TypedAnswer` (quiz, blind test) — `{ kind: 'typed', guess }` on the
     trimmed field, `null` when blank; the field clears after each sent try.
   - `BlackSquareAnswer` — same as typed.
   - `FiveCluesSeat`, typed mode only — same; the server takes the line at
     each clue's end, so a lean after a climb is a fresh guess.
2. **Docs**: rewrite `docs/realtime-protocol.md` _A lean is not an answer_
   (and the `player.lean` row of the table, ~line 160) and
   `docs/game-catalogue.md` _An answer built on screen is paid if time runs
   out_ (~line 318): Adrien's rule beats « a typed line is a guess only once
   sent »; list every game now covered; Plus ou moins has no draft.
3. **CHANGELOG** entry for the whole change.
4. **Muted browser** (`melee:volume` = `'0'`): in Allumettes, lay a stick
   with a second left, never press — the reveal pays it, flagged unsent on
   the podium. Same for a typed quiz line. Phone width and wide, both
   palettes.
5. The one **`pnpm validate`** of the series, push to `main`, then delete
   this file and its README row, and `handoffs/` if the table is empty (the
   `console-on-a-tv` row was still there on 28/11: check whether its session
   is finished before deleting its file).

## Context & decisions

- **Why matchsticks was left out on 31/10** (`6b00485c`): `player.lean` was
  scoped to « the three games that hold an answer on screen before a press
  sends it » — colour, pawn, order — and the catalogue filed everything else
  as « one press is the whole answer ». The move screen (21/10) builds a move
  then sends it, but nobody listed it. The earlier Allumettes feedback in git
  is about the « + » giving up its upright (`bdb15a7a`), not the lean.
- A typed pair finished by an unsent half loses the round's speed share,
  like a longest word replaced by a draft: `isUnsent` is per seat.
- Worktree `C:/git/wt-answer-timeout` (branch `answer-at-time-out`); remove
  it once the work is done (`.claude/rules/worktrees.md`).
