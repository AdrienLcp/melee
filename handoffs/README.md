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
| 3   | `03-neo-brutalist-polish.md` | Shadows on small pieces, buzzer hints, Atlas, tiles, Prêt | `main`                     |
| 4   | `04-lights-redesign.md`      | Lumières: mockups behind one index                        | Adrien's pick, then `main` |

They touch disjoint files and may run side by side. **Nothing heavy runs
locally — no `pnpm validate`, no e2e** (Adrien, 20/12: six sessions
validating at once bring his machine to its knees and none passes): run the
targeted tests of what changed, push, then read the CI run (`gh run view`)
and fix a red job before calling the work done.

Every UI session follows the standing rules: `impeccable` first, every
proposal behind one index page (a plain `<a href>` per mockup, served on
`127.0.0.1`), a motion filmed before it is called done, the volume at `0`,
a list checked at `MAX_PLAYERS_PER_ROOM` seats with long names, and **every
case Adrien did not play checked too**: no wall (the console is the stage),
a seated console, a phone lying down, both palettes.
