# Glossary

One name per concept: what the code and the docs call it, and the French word
a screen shows, read off `apps/game/src/presentation/i18n/dictionary-fr.ts`.

| Concept            | Code / docs                                 | French on screen                                                                                                           | What it is                                                                                                         | Defined in                                                                |
| ------------------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Room               | `Room`, room                                | la table                                                                                                                   | One session, addressed by a 4-character code                                                                       | `.claude/CLAUDE.md` (_Domain vocabulary_), `.claude/rules/i18n.md`        |
| Host               | role `host`                                 | l'hôte                                                                                                                     | The person and screen running the room; the only one that can close it                                             | `.claude/CLAUDE.md`, `docs/realtime-protocol.md` (_Opening a socket_)     |
| Console            | console (docs and comments only)            | no noun — _cet écran_, _l'écran qui tient la table_                                                                        | The host's screen                                                                                                  | `.claude/rules/screen-roles.md`                                           |
| Wall               | role `wall`                                 | l'écran de la salle (also _de la pièce_, _le mur_, _le grand écran_, _l'écran que tout le monde voit_), numbered _Écran N_ | The room's own screen: shows the game, holds no answer, no control, no seat                                        | `docs/realtime-protocol.md` (_The wall_), `.claude/rules/screen-roles.md` |
| Player             | role `player`                               | joueur                                                                                                                     | Anyone who joined; holds a seat and a score                                                                        | `.claude/CLAUDE.md`                                                       |
| Seat               | seat                                        | la place                                                                                                                   | A player's place and score, kept across a reload by the session id                                                 | `.claude/CLAUDE.md` (_Session id_)                                        |
| Seated host        | seated console                              | _Jouer aussi_, _Ta place_                                                                                                  | A host that also holds a seat and plays                                                                            | `.claude/CLAUDE.md` (_Host_)                                              |
| Judging            | `isJudgedByHost`, verdict                   | _L'hôte juge_, _Tu juges sans jouer_                                                                                       | What the host does on a round a human must grant; not a role, not a screen                                         | `packages/core/src/room/game-modes.ts`                                    |
| Team               | `team`                                      | équipe                                                                                                                     | A group of seats sharing one pawn and one score                                                                    | `packages/core/src/team/`                                                 |
| Pawn               | `PawnId`                                    | pion                                                                                                                       | What stands on the track: a team's, or a seat's in a room without teams                                            | `packages/core/src/board/board-strategy.ts`                               |
| Game               | `GameKind`, `settings.game`                 | jeu                                                                                                                        | What the room plays: blind test, quiz, reflex… Twenty-two kinds                                                    | `.claude/CLAUDE.md`, `docs/game-catalogue.md`                             |
| Card               | `ShelfCard`, `shelfCards`                   | no label (_boîte_ in one rule text)                                                                                        | A game with its own spine on the shelf and its own page. Twenty                                                    | `packages/core/src/room/shelf-cards.ts`                                   |
| Format             | `FormatGame`, `cardOf`                      | Formule                                                                                                                    | A game reached from another game's card: _Plus ou moins_ (of the estimate), _Lumières_ (of Reflex)                 | `packages/core/src/room/shelf-cards.ts`                                   |
| Line-up            | `settings.lineUp`; `evening` in identifiers | la partie                                                                                                                  | The entries ticked for a table, in the order they are played                                                       | `.claude/CLAUDE.md` (_Line-up_), `.claude/rules/i18n.md`                  |
| Entry              | line-up entry                               | named after its settings: _Blind test · Années 70_                                                                         | One game with its whole settings, one line of the line-up                                                          | `apps/game/src/presentation/i18n/line-up-entry-names.ts`                  |
| Variant            | variant                                     | no noun — _le même réglé autrement_                                                                                        | A second entry of a game already on the line-up, set differently                                                   | `.claude/CLAUDE.md` (_Line-up_)                                           |
| Ready-made line-up | ready-made                                  | Des parties toutes prêtes                                                                                                  | A line-up shipped with the app: _En famille_, _Mêlée générale_, _Première partie_…                                 | `packages/core/src/room/ready-made-line-ups.ts`                           |
| Saved line-up      | saved evening                               | Tes parties, Parties enregistrées                                                                                          | A line-up the host named or starred, kept on that machine                                                          | `packages/core/src/room/saved-evening.ts`                                 |
| Round              | round                                       | manche                                                                                                                     | One track, one question, one sheet                                                                                 | `.claude/CLAUDE.md` (_Round_)                                             |
| Answer mode        | `settings.mode`, `AnswerMode`               | Comment on répond                                                                                                          | How a round is answered: _Quatre propositions_ (`choice`), _On tape_ (`typed`), _Le premier qui buzze_ (`buzzer`)… | `.claude/CLAUDE.md` (_Answer mode_)                                       |
| Reveal             | phase `revealed`                            | _Donner la réponse_, dévoilement                                                                                           | The moment the answer becomes public                                                                               | `.claude/CLAUDE.md` (_Reveal_)                                            |
| Ready              | ready                                       | Prêt                                                                                                                       | A seat saying it is back at the table; every seat ready starts what comes next                                     | `.claude/CLAUDE.md` (_Line-up_)                                           |
| Board              | `settings.board`                            | On joue : _Aux points_ or _N cases_                                                                                        | What the table plays for: points, or a race on a track. Never both                                                 | `packages/protocol/src/board.ts`                                          |
| Track              | `kind: 'track'`                             | plateau de N cases, parcours                                                                                               | A row of 10 to 100 squares, 40 by default                                                                          | `packages/protocol/src/board.ts`                                          |
| Square             | `case`                                      | case                                                                                                                       | One step of the track; 0 is _Départ_, the last is _Arrivée_                                                        | `packages/protocol/src/board.ts`                                          |
| Point              | `POINT`, `MOST_A_ROUND_PAYS`                | points                                                                                                                     | What a round pays, 100 at most                                                                                     | `packages/protocol/src/scoring.ts`                                        |
| Speed bonus        | `paysForSpeed`, `clockedPay`                | Bonus de vitesse                                                                                                           | The last tenth of a perfect answer, paid by the clock                                                              | `packages/core/src/scoring/speed-bonus.ts`                                |
| Standings          | `round.overallStandings`                    | Classement général                                                                                                         | The reveal's block ranking the whole game so far                                                                   | `.claude/rules/screen-roles.md`                                           |
| Final board        | phase `finished`                            | Classement final                                                                                                           | The last screen of a game, with the final standings                                                                | `apps/game/src/features/host/final-board.tsx`                             |
| Per game           | `bestPerGame`                               | Par jeu                                                                                                                    | The final board's sheet of each game's best seats                                                                  | `packages/core/src/scoring/best-per-game.ts`                              |

## Screens

Three roles, and the role decides, never the device
(`.claude/rules/screen-roles.md`).

- **Console** — the host's screen, role `host`, page `/host/:code`. The name
  does not change when a wall arrives; its job does: with no wall it is the
  room's shared screen _and_ the controls, beside a wall the control panel
  alone. French screens never say _console_: the host is _l'hôte_, the screen
  _cet écran_.
- **Wall** — role `wall`, paired by the host's device, never touched. Several
  may be paired; each takes a number.
- **Player** — role `player`, one person's screen.
- **Judge / referee** — not a screen. The host judges on the console in a
  round `isJudgedByHost` names (the `buzzer` mode, the slate, the challenge);
  a seated host sits that round out.

| Screen                          | Page scroll         |
| ------------------------------- | ------------------- |
| Wall                            | never, at any shape |
| Console, with or without a wall | allowed             |
| Player                          | allowed             |

- An **answering screen never scrolls**, on a player and on a seated console
  alike, from countdown to buzzed: it gives things up instead.
- A console with no wall keeps what the room reads in its first viewport; a
  player's reveal scrolls.
- Any screen may scroll inside a box made to scroll: the menu, the setup's
  side panel, a popover sheet, Petit Bac's sheet, the slate's strip.

## Evening, game, variant, format, mode, round

From the outside in:

1. **Room** (_la table_) — the code, the seats, the screens.
2. **Line-up** (_la partie_) — the entries the table plays; one entry is a
   room playing one game. _En famille_ and _Mêlée générale_ are ready-made
   line-ups.
3. **Entry** — one game with its settings. A second entry of the same game is
   a **variant**: _Blind test · Années 70_ beside _Blind test · Années 80_.
   The decade is the blind test's music source, a setting of the entry.
4. **Game** (_le jeu_) — the kind an entry plays. A **format** (_Formule_) is
   a game picked from another game's card.
5. **Answer mode** (_Comment on répond_) — a room setting the game narrows.
6. **Round** (_la manche_) — one question of one entry. `roundCount` is
   nullable: `null` is until the host ends it.

Teams, the board and who judges are the host's, laid over every entry.

## Points and squares

**A round pays at most 100 points**, in every game and every mode
(`MOST_A_ROUND_PAYS`). The board counts in thousandths; a screen prints the
rounded point (`shownPoints`).

- Speed bonus on: a perfect answer keeps 90 and the clock adds up to 10; an
  imperfect one keeps nine tenths of what it earned and no speed. The console
  prints the halves apart: `90 +7`.
- Speed bonus off (`paysForSpeed`): a right answer pays the whole 100.
- Blind test: title or artist alone 40, both 100.

**A room plays on points or on a track, never both** (`settings.board`, set
in the lobby). On points the biggest total wins. On a track every pawn walks
squares at each reveal and its standing is its square: _Case 44_ is a pawn on
square 44, and _gagne case 100_ is the final board naming the winner's square.
How far a round walks a pawn is the track's strategy:

| Strategy                    | French        | Squares a round walks                                                                                                                                              |
| --------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `onePointOneCase` (default) | À la réponse  | Perfect answer: 3. Any other: one per whole 30 points of the answer, 1 at least, 2 at most; the round's lone best imperfect answer one more, 2 at most. Nothing: 0 |
| `rank`                      | Au classement | First of the round 3, second 2, third 1, every later scoring pawn 1                                                                                                |

- The clock's share never walks a pawn: two answers alike walk alike.
- **Catch-up** (_Coup de pouce au dernier_, off by default): the pawn alone on
  the rearmost square walks one more on a round it scored in, never level
  with or past a better answer.
- A pawn stops on the last square. A track with no round count and
  `endsAtFinish` ends when a pawn gets there.
- In teams, a team's round is its seats' sum, or their mean under
  _Équilibré_ (`teamRoundResult`).

**_N par manche_** is on the final board's _Par jeu_ sheet, drawn once two
different games were played: a seat's total on that game divided by the
rounds the room played on it, in points (`bestPerGame`). The track's rules
are in `docs/realtime-protocol.md` (_A room plays on points or on the board_).

## Open / inconsistent

- **The wall has five French names**: _l'écran de la salle_ (console),
  _l'écran de la pièce_ (menu), _le mur_ (three texts), _le grand écran_
  (Lumières), _l'écran que tout le monde voit_ (game pages).
- **_Partie_ names three things**: the line-up (_Tes parties_), the game in
  progress (_Terminer la partie_) and the console's `stage` tab. _Changer de
  partie_ is `host.changeGame`, which changes the game (_jeu_).
  `.claude/rules/i18n.md` records the first meaning only.
- **No French noun** for a variant, an entry or the console; _mode_ is not a
  label on screen, so "the 70s mode" has no name of its own.
- **_Salle_ against _table_**: `room` is _la table_, yet the console's `room`
  tab reads _Salle_ beside a `table` tab reading _Table_; no doc says which
  is which.
- **_Plateau_** is the track (_plateau de 40 cases_), the scores in two rule
  texts and Lumières' nine cells; the track is also _parcours_, and the
  challenge says _tableau_ for the scores.
- **`onePointOneCase` is not one point a case** (see the table above).
- **Points on a track.** `docs/realtime-protocol.md` says no screen prints a
  figure on a track and the setting says _Pas de points_, yet
  `per-game-sheet.tsx` prints _N par manche_ whatever `board.kind`. Read in
  code, not checked in a browser.
- **No entry in `.claude/CLAUDE.md`'s vocabulary** for console, judge, board,
  track, square, pawn, card, standings or final board.
- **No screen explains** the unit of _N par manche_, nor how many squares an
  imperfect answer walks (_une réponse en partie de moins_).

<!-- cspell:locale en,en-GB,fr -->
