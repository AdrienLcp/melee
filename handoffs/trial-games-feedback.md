# Handoff — trial games feedback (05/12/2026)

Adrien played every game on the staging test bench (build `07c999d2`) and
came back with the notes below. This session settles each point with him,
then lands the fixes. Every path is on `main` as of that build.

Order of work: discuss and decide the open points first (one message, a
recommendation for each), then land the decided ones, then the rest as they
are settled. Every fix is on trial games, so staging is where it is seen.

## 1. Casse-tête: shorter rounds, 60 s by default, 30 s offered

> « Après avoir testé toutes les variantes du jeu "casse tête", je trouve
> qu'ils sont tous trop long. Ok pour laisser les options de 180s mais par
> défaut ça devrait être 60s non ? et pour du défi ajoute la possibilité de
> mettre 30s peut être. »

> « Pour le casse tête "briques", je pense qu'une minute suffit amplement pour
> les plus rapides. On avait mis "3 casse brique" en une manche justement
> pour que les plus rapides ne s'ennuient pas trop pendant que les autres
> finissent. »

**Decided by him:** default 60 s, 180 s kept as an option, 30 s added.

- `packages/protocol/src/puzzles.ts:53-55` — `MIN_PUZZLES_ROUND_MS` (60 000 →
  30 000) and `DEFAULT_PUZZLES_ROUND_MS` (180 000 → 60 000). A schema bound
  moving is a protocol change: bump `packages/protocol/src/version.ts`
  (`realtime-protocol` rule).
- `apps/game/src/features/host/settings-panel.tsx:187` — `PUZZLES_ROUND_MS`
  gains `30_000`.
- A host's remembered setup (`HostPreferences`) still holding 180 000 keeps
  it; that is the remembered-setup contract, not a bug.

**To weigh:** 30 s for three boards only works if the boards get easier. The
pay already covers a board in hand at the bell by its way covered, so a short
round still pays the slow seat. Check whether each puzzle's easy board
(`packages/core/src/<puzzle>/`) is solvable in ~20 s by a first-timer.

## 2. Casse-tête « Pièces » (tiling): too hard, struggling is not fun

> « Pour le jeu "pièces", idem, trop long. Il vaut mieux mettre plus court
> par défaut, je n'arrive pas à terminer le premier, mais le fait de galérer
> ne me fait pas plus apprécier le temps passé dessus. »

He could not finish the **first** board. The fix is the difficulty, not only
the clock: fewer pieces or a smaller shape on board 1, the hard boards kept
for 2 and 3. Tiling's generator and difficulty bands are in
`packages/core/src/tiling/` (plan `docs/plans/81-puzzles.md`, step 4).
The same check applies to every puzzle's first board.

## 3. The reveal replays the wrong board

> « En plus le résultat montre la solution du dernier des 3 de la manches
> alors que j'étais bloqué sur le 1er. C'est peut être à revoir. »

`apps/game/src/features/host/puzzles-reveal.tsx` replays the solution of the
third board (the replay, lines 40-60 and `boardsAlong`). To debate, my
recommendation first:

- **The wall and the console replay the board the table got stuck on most**
  — the earliest board fewer than half the seats cleared — because that is
  the solution the room wants to see.
- **Each player's own screen shows the solution of the board it was stuck
  on** (`apps/game/src/features/player/` outcome for puzzles), since it is a
  private screen and the replay costs nothing there.

## 4. Casse-tête « Un seul trait » (one stroke): not fun

> « Le jeu "un seul trait", je suis pas fan. Déjà j'aurais préféré que ce
> soit plutôt par les points qu'il ne faille pas passer deux fois, mais bon,
> y a pas beaucoup de fun là dedans je trouve. »

To decide with him: drop it from the card (`puzzleKinds` in
`packages/protocol/src/puzzles.ts:19`, its module `one-stroke.ts`, core,
board component, dictionary keys), or rework it into the dot version he
describes (a path through every dot, each dot once). He says the fun is low
in both, so **dropping it is my recommendation**: the card keeps five
puzzles, and a dot puzzle can come back later as a puzzle of its own if he
wants one. Removing it is a protocol change (version bump).

## 5. No clock on the console or the wall

> « Et pour tous ces jeux on ne voit pas le chrono passer sur l'écran de
> l'hôte / le wall j'ai l'impression. à corriger. »

**Decided:** fix it. `apps/game/src/features/host/room-stage.tsx:334`
renders `PuzzlesTable` with no `clock`, and `:368` the same for
`ScaleTable`. The seat screens use `RoundClock`
(`apps/game/src/features/player/player-round-stage.tsx:369`) over
`currentDeadline` (`apps/game/src/presentation/timing/last-seconds`). Check
every trial game's table (rush, puzzles, scale, trails, pairs) on the wall
and a seatless console: each one with a deadline shows it, the way the
other games' wall shows their round clock. Trails has no deadline (the last
line in wins) and needs none.

## 6. Sillages starts too fast

> « Pour Sillages, ça part beaucoup trop vite, je n'ai pas eu le temps de
> comprendre ce qui se passait, comment jouer, etc... »

`TRAILS_STEP_MS = 200` (`packages/core/src/trails/trails-board.ts:7`) from
move nought, right after the countdown. To debate, my recommendation first:

- **A lead-in before move one**: each seat's line drawn still with its
  head and colour marked, the two turn buttons shown with what they do, and
  the countdown run over that board, so a seat sees where it is before it
  moves.
- **A slower opening**: the step starting at ~350 ms and closing to 200 ms
  over the first seconds. The board is deterministic from the turns and the
  step formula (`opensAt + k × stepMs`, `packages/protocol/src/trails.ts:62`),
  so a variable step changes that formula on both ends and the tests in
  `packages/core/src/trails/trails-play.test.ts`.

## 7. À l'échelle: the figure lags and steps behind the slider

> « c'est très sympa, mais j'ai l'impression qu'il y a des "steps" ou un
> petit retard sur la silhouette qu'on agrandie par rapport à nos
> mouvements sur le slider »

Two likely causes, both to measure in a real browser before fixing:

- **Lag:** `.scale-figure` transitions `block-size` and `inline-size`
  (`apps/game/src/presentation/components/scale-figures.sass:76-78`), so
  every slider move eases in over `--transition-fast` instead of following
  the finger. Drop the transition while the seat drags; keep it for a press
  of an arrow key.
- **Steps:** `LOG_STEP` is one per cent of size
  (`apps/game/src/presentation/components/scale-handle.tsx:10`, `:43`). A drag
  wants a continuous value; the 1 % step can stay for the keyboard.

## 8. Durations still printed as "157.6s"

> « Et je vois encore des résultats de temps genre "157.6s" dans l'écran de
> résultat du device joueur, alors que j'avais demandé que tout soit en mode
> "2 min 37s 6ms" ou un truc du genre (fais au mieux à ce niveau je sais pas
> trop c'est quoi le mieux). »

That one is Sillages: `trails.lasted` and `trails.youLasted`
(`apps/game/src/presentation/i18n/dictionary-fr.ts:3228`, `:3246`, the same
keys in `-en` and `-pt`), fed by `trailsSecondsOf`
(`apps/game/src/helpers/trails-frame.ts:143`). Others print bare decimal
seconds too, for example the `took` key (`dictionary-fr.ts:2772`).

**Format (he left it to us), my recommendation:** under a minute,
seconds with one decimal (« 37,6 s »); a minute or more, minutes and whole
seconds (« 2 min 37 s »). Milliseconds only where a race is decided by them
(Reflex's reaction, already « 245 ms »): « 6 ms » on a 2-minute line means
nothing to a table. One helper for every duration a screen prints, beside
`clockReadingOf` (`apps/game/src/helpers/clock-reading.ts`), and a grep of
every dictionary string holding `{seconds` or `{milliseconds` to move them all
onto it.

## Checking

Each fix is seen muted in a real browser (`docs/browser-driving.md`), the
wall at full seats for the clock (point 5), and the motion of a changed
screen filmed (rule 0). Point 7 is felt on a drag, so drive it with a real
pointer, not a value set by script.
