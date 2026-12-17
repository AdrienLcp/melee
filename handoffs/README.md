# Handoffs — feedback round of 17/12/2026

Adrien's notes after a table, then the neo-brutalism audit. Six sessions, one subject each, each landing on
`main` from its own worktree (`.claude/rules/worktrees.md`). A session deletes
its own file here once its work is on `main`, and this README with the last
one.

| #   | File                         | Subject                                                                       | Depends on                        |
| --- | ---------------------------- | ----------------------------------------------------------------------------- | --------------------------------- |
| 1   | `01-petit-bac-done-locks.md` | "J'ai fini" locks the seat's votes, on screen and on the server               | none                              |
| 2   | `02-reveals-show-why.md`     | À l'échelle prints the answer; Timeline shows the swapped pairs               | none                              |
| 3   | `03-ready-press-in-reach.md` | The Ready press stays on screen when the page scrolls                         | rebase on 2 if 2 landed first     |
| 4   | `04-map-pinch.md`            | Pinch and pan on the map (and À l'échelle) feel native                        | none                              |
| 5   | `05-quiz-words.md`           | The emoji rubric's name, and a question that does not say what it asks        | Adrien's words, below in the file |
| 6   | `06-neo-brutalism-audit.md`  | Audit every screen against the neo-brutalist system, mockups behind one index | none — produces no code           |

All six touch disjoint code (6 writes none) and may run side by side; 2 and 3 both edit
`player-round-stage.tsx`, in different blocks, so the second to land rebases.

Every UI session follows the standing rules: `impeccable` first, every
proposal behind one index page (a plain `<a href>` per mockup, served on
`127.0.0.1`), a motion filmed before it is called done, the volume at `0`,
a list checked at `MAX_PLAYERS_PER_ROOM` seats with long names.
