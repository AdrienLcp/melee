# 84 — Trails

**In progress** 04/12/2026, on trial. The fourth of the trial games kept
after the mock-ups (Adrien, 03/12/2026).

_Sillages_: every seat steers a line that never stops on one board every
screen shows; touching a line or the edge is out, and the last line on the
board wins. The rule on screen: « Ta ligne avance toute seule. Tourne à
gauche ou à droite pour ne toucher ni une ligne ni le bord : le dernier en
piste gagne. »

The direction is the mock-ups in `C:/git/wt-territory/.mockups/`,
`trails-*`, `trails.css`, `trails.js` (git-excluded; served by
`python -m http.server 4780 --bind 127.0.0.1` from that folder).

## The question it strains: real time is a press, never a steer

The catalogue (_Games that act on each other_) holds that a phone on Wi-Fi
is fifty to a hundred and fifty milliseconds from the server, so a game
steered in continuous time is decided by that gap. Trails is steered, and
is made to fit the rule rather than bend it:

- **The board moves on steps, and a step is a fact of the round's clock.**
  Move `k` happens at `opensAt + k × TRAILS_STEP_MS`, read off the round's
  own clock exactly as Lights reads its window (`lightsWindowOf`), so a
  pause or the console away stops the board and it resumes where it was.
- **A turn is a press, stamped on arrival.** `trails.turn` carries the
  round and a side, `-1` or `1`, and no step and no timestamp (rule 2). The
  server reads which move is next on its own clock and files the turn on
  **the move after that one**: a press arriving while move `m + 1` is due
  turns the line on move `m + 2`. The step between is the publish's: the
  turn reaches every screen before the board turns on it, on a room's
  ordinary Wi-Fi, so no screen draws a line and then takes it back.
- **The board is deterministic.** Starts, sizes and the filed turns decide
  every move, every crash and the round's end; `core/trails/` plays them,
  and the server and every screen run the same function. A snapshot is the
  whole of it — the starts and every turn filed so far — published on a
  short tick after a turn (rule 3), never a frame a step.
- **The end is a deadline, not a tick.** With no further turn every line
  runs straight into something, so the step the round would end on is known
  the moment the last turn is filed: the round's open phase is that step's
  time, recomputed on every turn. The room needs no alarm a step.
- **The seat's own screen turns at once.** It files its own press on the
  move its clock estimate predicts, and takes the server's step from the
  next snapshot when the two disagree.

Nothing in the round is withheld: there is no answer, and every screen
draws the same board (rule 1 has nothing to strip).

## Shape

- **Its own kind while on trial**, `trails` in `gameKinds` and
  `trialGames`, translation prefix `trails.*`, answer mode `steer`, a frame
  of its own, `trails.turn`, in the game's namespace like `puzzles.slide`.
- **Paid as Lights pays**: the `count` verdict, a seat's steps on the board
  over the round's longest. The last line in banks the whole round, a line
  out halfway banks half, two lines out on the same step tie. The clock
  pays nothing — time on the board _is_ the count.
- **Waves past eight.** A board holds `TRAILS_WAVE_SIZE` (8) lines. A room
  of more plays in waves: the seats split in turn order into
  `ceil(n / 8)` waves as even as they come, a round each in turn, and the
  seats not on the board watch it on their screen. A duel puts two lines on
  the board and nobody else.
- **The board grows with the wave**: `24 + 2n` columns, two thirds as many
  rows, so two lines are not lost on a field made for eight. Starts sit on
  an ellipse, each heading clockwise along it, so nobody opens nose to
  nose; which seat takes which start is drawn.

## Rules

Opening guesses, every number a named constant in `core/trails/`.

- **A step** is 200 ms (`TRAILS_STEP_MS`): the mock-ups' 180 slowed for the
  grandparents, the turn's own step of slack on top.
- **A crash**: entering the edge, any line's cell, or the cell another head
  enters on the same move. Two heads swapping cells crash too. A line out
  stays drawn.
- **Turns queue**: a second press before the first is applied files on the
  move after it, so a double tap is a U-turn with a lane between; past two
  waiting the press is dropped.
- **The end**: one line left on a board of two or more, none left on a
  board of one, or `TRAILS_MAX_STEPS` (90 s) with lines still running, who
  then share the top.
- **Rounds**: six by default, which two and three waves both divide.
- **The pause** holds the board; a seat whose screen goes away runs straight.

## Steps

1. **The engine** — `core/trails/`: the board size, the starts, the play of
   starts and turns to any step (crashes and causes), the end step, the
   wave split; with tests.
   **Done 04/12/2026.** `trails-board.ts` (size, starts, waves) and
   `trails-play.ts` (`playTrails`, `trailsEndStep`, `trailsLastedOf`,
   `trailsStepForPress`), fifteen tests.
2. **Served** — `trails` in `gameKinds` and `trialGames`, its settings arm,
   content and view, the `steer` mode, `trails.turn` filed on the step after
   its arrival, the publish tick, the open phase ending on the end step, the
   pay. A socket test plays a round to its reveal. Playable by a settings
   frame.
   **Done 04/12/2026.** Protocol 86. The lines are put on the board after
   `openRound`, once the duel is known (`seatTrails`); the roster is the
   board's seats, so the wave watching is refused `not_your_turn`. A filed
   turn commits the room every time, since it moves the deadline, and arms
   the shared `publish` wake. `trails-game.test.ts` files a turn, plays a
   round of two to its reveal and checks the pay against `playTrails`, and
   seats nine in two waves; the refusal seen red under mutation.
3. **The screens** — `/impeccable` first, the mock-ups as the direction: one
   board component every screen shares, the seat's two turn buttons and
   keys with the cells they would send it to, the wall's roster in words,
   the crash stamps, the reveal; the waves card past eight. Filmed, checked
   at 2, 8 and 24 seats with long names at phone width. Pushed, so _Banc
   d'essai_ plays it on staging.
   **Done 05/12/2026.** `TrailsBoard` is the one SVG every screen draws,
   moved by refs on each frame from the server clock (`useTrailsFrames`), a
   seat's own press played at once and dropped once the snapshot carries it.
   Every board room is a **size container** and the board takes
   `min(100cqi, 100cqb × ratio)`: given only `aspect-ratio` and a
   `max-width`, the board had no width of its own and drew at zero on every
   screen. The reveal sizes its room by the board's shape instead, because
   a phone's reveal scrolls and has no height to give. Checked at 2, 8 and 24
   seats with twenty-character names, at 390 px and on a 1920 wall; past
   eight seats the colours repeat inside a wave of eight, told apart by the
   head shape, as the mock-ups drew it. The driver showed one trap for later
   bots: a turn sent again before the snapshot returns is a second filed
   turn, a U-turn into its own line — which is also what a double press
   does, on purpose.

Then it waits for Adrien's evening with friends; promotion to production is
his word alone (`game-catalogue.md`, how a game is promoted or deleted).

## How to tell it is done

- On staging, _Banc d'essai_ deals it; a frame naming `trails` is refused
  on production.
- A turn carries no step; the server files it on the step after the one it
  arrived during, and every screen draws the same crash on the same step.
- A round of eight ends on the step the seventh line goes out, without a
  frame a step.

<!-- cspell:locale en,en-GB,fr -->
