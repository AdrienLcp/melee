<!-- cspell:words mêlée générale -->

# Handoffs — feedback round of 20/12/2026

Adrien's notes after a _Mêlée générale_ for two (a 100-case track won on
arrival, a laptop console beside a 65" 4K television wall, two phones). One
session per subject, each landing on `main` from its own worktree
(`.claude/rules/worktrees.md`). A session deletes its own file here once its
work is on `main`, and this README with the last one.

The photos are git-excluded in the main checkout:
`C:/git/melee/.handoff/table-2026-12-20/` — `2.jpg` to `6.jpg` the wall and
the console, `7.jpg` to `9.jpg` a phone (`1.jpg` is unrelated).

| #   | File                         | Subject                                                   | Ends on                    |
| --- | ---------------------------- | --------------------------------------------------------- | -------------------------- |
| 1   | `01-countdown-beeps.md`      | The 3-2-1 beeps, scheduled on the audio clock             | `main`                     |
| 2   | `02-wall-boards.md`          | Final board, pawns on the track, clipped text on the wall | `main`                     |
| 3   | `03-neo-brutalist-polish.md` | Shadows on small pieces, buzzer hints, Atlas, tiles, Prêt | `main`                     |
| 4   | `04-lights-redesign.md`      | Lumières: mockups behind one index                        | Adrien's pick, then `main` |
| 5   | `05-bricks-exit.md`          | Briques: the red brick stuck at the door                  | `main`                     |
| 6   | `06-accessible-evenings.md`  | Ready-made evenings a new table understands               | Adrien's yes on the words  |

They touch disjoint files and may run side by side. Each one pushes on its
own, checked by `pnpm validate` and the e2e specs it touches **in CI, never
locally** (Adrien, 20/12: « Ne lance jamais les e2e en local, valide en CI et
surveille la CI avant de merger »): push, then read the run (`gh run view`)
and fix a red shard before calling the work done.

Every UI session follows the standing rules: `impeccable` first, every
proposal behind one index page (a plain `<a href>` per mockup, served on
`127.0.0.1`), a motion filmed before it is called done, the volume at `0`,
a list checked at `MAX_PLAYERS_PER_ROOM` seats with long names, and **every
case Adrien did not play checked too**: no wall (the console is the stage),
a seated console, a phone lying down, both palettes.
