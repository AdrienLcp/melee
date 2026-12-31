# Glossary

One name per concept: what the code and the docs call it, and the French word
a screen shows, read off `apps/game/src/presentation/i18n/dictionary-fr.ts`.

| Concept            | Code / docs                                                                 | French on screen                                                    | What it is                                                                                                                                                                                                                                             | Defined in                                                                    |
| ------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Room               | `Room`, room                                                                | la table                                                            | One session, addressed by a 4-character code                                                                                                                                                                                                           | `docs/domain-vocabulary.md`, `.claude/rules/i18n.md`                          |
| Host               | role `host`                                                                 | l'hôte                                                              | The person and screen running the room; the only one that can close it                                                                                                                                                                                 | `docs/domain-vocabulary.md`, `docs/realtime-protocol.md` (_Opening a socket_) |
| Console            | console                                                                     | la console                                                          | The host's screen                                                                                                                                                                                                                                      | `.claude/rules/screen-roles.md`                                               |
| Wall               | role `wall`                                                                 | le grand écran, _les grands écrans_, numbered _Écran N_             | The room's own screen: shows the game, holds no answer, no control, no seat. Several may be paired, and one need not be big: the name says it is read from afar                                                                                        | `docs/realtime-protocol.md` (_The wall_), `.claude/rules/screen-roles.md`     |
| Player             | role `player`                                                               | joueur                                                              | Anyone who joined; holds a seat and a score                                                                                                                                                                                                            | `docs/domain-vocabulary.md`                                                   |
| Seat               | seat                                                                        | la place                                                            | A player's place and score, kept across a reload by the session id                                                                                                                                                                                     | `docs/domain-vocabulary.md` (_Session id_)                                    |
| Guest              | `guestNumber`                                                               | _Invité N_                                                          | A seat that gave no name: numbered by the table, written in each screen's language, renamed by typing a name — never a guest's wording, in any language                                                                                                | `docs/realtime-protocol.md` (_Opening a socket_)                              |
| Seated host        | seated console                                                              | _Jouer aussi_, _Ta place_                                           | A host that also holds a seat and plays                                                                                                                                                                                                                | `docs/domain-vocabulary.md` (_Host_)                                          |
| Judging            | `isJudgedByHost`, verdict                                                   | the verb _juger_: _L'hôte juge_, _Tu juges sans jouer_, _sans juge_ | What the host does on a round a human must grant; not a role, not a screen, and no noun for the person                                                                                                                                                 | `packages/core/src/room/game-modes.ts`                                        |
| Team               | `team`                                                                      | équipe                                                              | A group of seats sharing one pawn and one score                                                                                                                                                                                                        | `packages/core/src/team/`                                                     |
| Pawn               | `PawnId`                                                                    | pion                                                                | What stands on the track: a team's, or a seat's in a room without teams                                                                                                                                                                                | `packages/core/src/board/board-strategy.ts`                                   |
| Game               | `GameKind`, `settings.game`                                                 | jeu                                                                 | What the room plays: blind test, quiz, reflex… Twenty-seven kinds                                                                                                                                                                                      | `docs/domain-vocabulary.md`, `docs/game-catalogue.md`                         |
| Card               | `ShelfCard`, `shelfCards`                                                   | no label (_boîte_ in one rule text)                                 | A game with its own spine on the shelf and its own page. Twenty-five                                                                                                                                                                                   | `packages/core/src/room/shelf-cards.ts`                                       |
| Format             | `FormatGame`, `cardOf`                                                      | Formule                                                             | A game reached from another game's card: _Plus ou moins_ (of the estimate), _Lumières_ (of Reflex)                                                                                                                                                     | `packages/core/src/room/shelf-cards.ts`                                       |
| Line-up            | `settings.lineUp`; `evening` in identifiers                                 | la partie                                                           | The games a table plays until the rounds decided are played or a pawn reaches the last square; it ends with one winner, or several on a tie. _En famille_, _Mêlée générale_ and a list of one's own are each a partie, and so is one game played alone | `docs/domain-vocabulary.md` (_Line-up_), `.claude/rules/i18n.md`              |
| Entry              | line-up entry                                                               | named after its settings: _Blind test · Années 70_                  | One game with its whole settings, one line of the line-up                                                                                                                                                                                              | `apps/game/src/presentation/i18n/line-up-entry-names.ts`                      |
| Variant            | variant                                                                     | la variante                                                         | A game set a certain way: _la variante Années 70 du blind test_. _Mode_ is never written alone for it                                                                                                                                                  | `docs/domain-vocabulary.md` (_Line-up_)                                       |
| Ready-made line-up | ready-made                                                                  | Des parties toutes prêtes                                           | A line-up shipped with the app: _En famille_, _Mêlée générale_, _Première partie_…                                                                                                                                                                     | `packages/core/src/room/ready-made-line-ups.ts`                               |
| Saved line-up      | saved evening                                                               | Tes parties, Parties enregistrées                                   | A line-up the host named or starred, kept on that machine                                                                                                                                                                                              | `packages/core/src/room/saved-evening.ts`                                     |
| Round              | round                                                                       | manche                                                              | One track, one question, one sheet                                                                                                                                                                                                                     | `docs/domain-vocabulary.md` (_Round_)                                         |
| Answer mode        | `settings.mode`, `AnswerMode`                                               | Comment on répond                                                   | How a round is answered: _Quatre propositions_ (`choice`), _On tape_ (`typed`), _Au choix_ (`staked`), _Le premier qui buzze_ (`buzzer`)…                                                                                                              | `docs/domain-vocabulary.md` (_Answer mode_)                                   |
| Reveal             | phase `revealed`                                                            | _Donner la réponse_, dévoilement                                    | The moment the answer becomes public                                                                                                                                                                                                                   | `docs/domain-vocabulary.md` (_Reveal_)                                        |
| Ready              | ready                                                                       | Prêt                                                                | A seat saying it is back at the table; every seat ready starts what comes next                                                                                                                                                                         | `docs/domain-vocabulary.md` (_Line-up_)                                       |
| Chat               | `settings.chat`, `room.chat`                                                | Tchat                                                               | What a seat says to the table, in a bubble over its pawn for five seconds; the host decides what may be said and when                                                                                                                                  |
| Board              | `settings.board`                                                            | On joue : _Aux points_ or _N cases_                                 | What the table plays for: points, or a race on a track. Never both                                                                                                                                                                                     | `packages/protocol/src/board.ts`                                              |
| Track              | `kind: 'track'`                                                             | le plateau (_plateau de N cases_)                                   | A row of 10 to 100 squares, 40 by default                                                                                                                                                                                                              | `packages/protocol/src/board.ts`                                              |
| Square             | `case`                                                                      | case                                                                | One step of the track; 0 is _Départ_, the last is _Arrivée_                                                                                                                                                                                            | `packages/protocol/src/board.ts`                                              |
| Point              | `POINT`, `MOST_A_ROUND_PAYS`                                                | points                                                              | What a round pays, 100 at most                                                                                                                                                                                                                         | `packages/protocol/src/scoring.ts`                                            |
| Speed bonus        | `paysForSpeed`, `clockedPay`                                                | Bonus de vitesse                                                    | The last tenth of a perfect answer, paid by the clock                                                                                                                                                                                                  | `packages/core/src/scoring/speed-bonus.ts`                                    |
| Standings          | `round.overallStandings`                                                    | le classement, _Classement général_                                 | The scores, and the reveal's block ranking the whole game so far                                                                                                                                                                                       | `.claude/rules/screen-roles.md`                                               |
| Final board        | phase `finished`                                                            | Classement final                                                    | The last screen of a game, with the final standings                                                                                                                                                                                                    | `apps/game/src/features/host/final-board.tsx`                                 |
| Per game           | `bestPerGame`                                                               | Par jeu                                                             | The final board's list of each game's best seats, one line a game                                                                                                                                                                                      | `packages/core/src/scoring/best-per-game.ts`                                  |
| Lights grid        | `lights`                                                                    | la grille                                                           | The nine cells Lumières lights one at a time                                                                                                                                                                                                           | `docs/domain-vocabulary.md`                                                   |
| Console tabs       | `PanelTab`: `game`, `table`, `room`, `players`; `stage` on a narrow console | Jeu, Règles, Salle, Joueurs; Partie                                 | `table` holds how the table plays (teams, board, speed bonus, family, then the hold, who opens the next round and the countdown); `room` what the room hears and shows (the table's volume and music, then each screen and the host's seat)            | `apps/game/src/features/host/host-panel.tsx`                                  |
| Settings press     | `PanelDoor`                                                                 | Réglages                                                            | The press to the console's panel on a desk, in the corner before the menu's trigger: the panel hangs under it over the stage, or stands beside the stage before the game starts and once pinned                                                        | `apps/game/src/presentation/room-actions/room-actions-provider.tsx`           |

## Screens

Three roles, and the role decides, never the device
(`.claude/rules/screen-roles.md`).

- **Console** — the host's screen, role `host`, page `/host/:code`. The name
  does not change when a wall arrives; its job does: with no wall it is the
  room's shared screen _and_ the controls, beside a wall the control panel
  alone. French calls it _la console_; the person is _l'hôte_, who plays or
  judges.
- **Wall** — role `wall`, _le grand écran_, paired by the host's device,
  never touched. Several may be paired; each takes a number. A small screen
  set up for it is still the big screen: the word says it is read from afar.
- **Player** — role `player`, one person's screen.
- **Judge** — not a screen, and not a noun on screen: the host _juges_. _Arbitre_ is used nowhere. The host judges on the console in a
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
  player's reveal scrolls on a phone, and on a wide screen lying down only its
  lists do.
- Any screen may scroll inside a box made to scroll: the menu, the setup's
  side panel, a popover sheet, Petit Bac's sheet, the slate's strip.

## Evening, game, variant, format, mode, round

From the outside in:

1. **Room** (_la table_) — the code, the seats, the screens.
2. **Line-up** (_la partie_) — the entries the table plays until its end and
   its winner; one entry is a room playing one game. _En famille_ and _Mêlée générale_ are ready-made
   line-ups.
3. **Entry** — one game with its settings. A second entry of the same game is
   a **variant** (_la variante_): _Blind test · Années 70_ beside _Blind
   test · Années 80_.
   The decade is the blind test's music source, a setting of the entry.
4. **Game** (_le jeu_) — the kind an entry plays. A **format** (_Formule_) is
   a game picked from another game's card.
5. **Answer mode** (_Comment on répond_) — a room setting the game narrows.
   **Stake** (_la mise_) — in a `staked` round, the help a seat takes once:
   _Deux propositions_, _Quatre propositions_ or _On tape_ — each press named as
   the mode it plays — paying 40, 60 or 100.
6. **Round** (_la manche_) — one question of one entry. `roundCount` is
   nullable: `null` is until the host ends it.

Teams, the board and who judges are the host's, laid over every entry.

## Points and squares

**A round pays at most 100 points**, in every game and every mode
(`MOST_A_ROUND_PAYS`). A round is paid and ranked in thousandths; a
screen prints the rounded point (`shownPoints`), and that printed point is what
a total adds (`countedPoints`), so the figures a table adds up are the board's.

- Speed bonus on: a perfect answer keeps 90 and the clock adds up to 10; an
  imperfect one keeps nine tenths of what it earned and no speed. The console
  prints the halves apart: `90 +7`.
- Speed bonus off (`paysForSpeed`): a right answer pays the whole 100.
- Blind test: title or artist alone 40, both 100.

**A room plays on points or on a track, never both** (`settings.board`, set
in the lobby and changed mid-game: a longer or shorter track at any moment,
points for a track or back between two rounds, both kept since the first
round). On points the biggest total wins. On a track every pawn walks
squares at each reveal and its standing is its square: _Case 44_ is a pawn on
square 44, and _gagne case 100_ is the final board naming the winner's square.
How far a round walks a pawn is one rule for every game and every table
(`onePointOneCase`, _À la réponse_; `rank` was retired on 01/12/2026):

| The answer                                                                  | Squares       |
| --------------------------------------------------------------------------- | ------------- |
| Perfect                                                                     | 3             |
| Perfect, and over 0.3 s before the next perfect one (`TRACK_TIE_WINDOW_MS`) | 4             |
| Short of perfect: one per whole 30 points, 1 at least, 2 at most            | 1–2           |
| The round's lone best imperfect answer                                      | +1, 2 at most |
| Nothing                                                                     | 0             |

- The clock walks that one square and no other: the quickest of two or more
  perfect answers, and never in a room with `paysForSpeed` off.
- **Catch-up** (_Coup de pouce aux derniers_, **off** by default, on in the
  family evening alone): the last quarter of the pawns, one at least, walk one
  square more on a round they score in, when they stand six squares or more
  behind the leader; never level with or past a better answer. No reveal says
  who was helped.
- A pawn stops on the last square. A track with no round count and
  `endsAtFinish` ends when a pawn gets there.
- In teams, a team's round is its seats' sum, or their mean under
  _Équilibré_ (`teamRoundResult`).

**_Par jeu_** names, once two different games were played, who played each
game best — the highest total on its rounds (`bestPerGame`) — and prints no
figure: the title is the prize, on points as on a track. The track's rules
are in `docs/realtime-protocol.md` (_A room plays on points or on the board_).

## Open / inconsistent

- **`onePointOneCase` is not one point a case** (see the table above).
- **No entry in `docs/domain-vocabulary.md`'s vocabulary** for console, judge, board,
  track, square, pawn, card, standings or final board.
- **No screen explains** how many squares an imperfect answer walks (_une
  réponse en partie juste_).

## Retired words

Settled with Adrien on 02/12/2026. Each word on the left may still come up —
in his messages, an older doc, a commit — and means the one on the right.
None is written in a new string.

| Retired                                                                                                                                                                        | Means             | Now                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- | ----------------------------------------------- |
| l'écran de la salle, l'écran de la pièce, le mur, l'écran que tout le monde voit; the room's screen, the screen everyone sees, the wall; o ecrã da sala, o ecrã que todos veem | the wall          | le grand écran · the big screen · o ecrã grande |
| l'écran de l'hôte, cet écran (for the host's)                                                                                                                                  | the console       | la console                                      |
| arbitre, arbitrer; juge as a noun                                                                                                                                              | judging           | l'hôte juge                                     |
| Changer de partie                                                                                                                                                              | `host.changeGame` | Changer de jeu                                  |
| la partie (for one game in progress), le mode années 70                                                                                                                        | a game; a variant | le jeu; la variante                             |
| Déroulé (tab), Le déroulé; Flow; Ritmo                                                                                                                                         | the `room` tab    | Salle · Room · Sala                             |
| Table (tab, the composer's block), La table; Table; Mesa                                                                                                                       | the `table` tab   | Règles · Rules · Regras                         |
| la salle outside the tab's name (the people, the place), volume de la salle; the room votes, room volume                                                                       | the room          | la table · the table · a mesa                   |
| parcours; track (on screen); percurso                                                                                                                                          | the track         | le plateau · the board · o tabuleiro            |
| plateau, tableau (for the scores); the board (for the scores)                                                                                                                  | the standings     | le classement · the standings · a classificação |
| plateau (Lumières); board; tabuleiro                                                                                                                                           | the lights grid   | la grille · the grid · a grelha                 |

<!-- cspell:locale en,en-GB,fr,pt-PT -->
