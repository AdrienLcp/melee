# Child pools, part two: Plus ou moins and the Portuguese rebuses

Follow-up of `18921cf1` (the timeline and five clues now hold a whole child's
evening at `easy`). Adrien said go on the two pools that commit measured thin
and left out. Content only: no screen changes.

## Asked

1. **Plus ou moins at `easy`, French table.** A pair at `easy` holds the
   table's country on one side, and a French child's table runs out of pairs
   it can rank after 11 to 13 rounds. The pool is
   `QUANTITY_NAMES_KNOWN_TO_CHILDREN` in
   `apps/server/src/infrastructure/questions/famous-quantities.ts` (82 rows).
   Several families are empty for a child (`area.city`, `area.region`,
   `area.department`, `population.region`, `population.department`), and the
   mountains, towers and rivers are short. Target: at least **20 rounds** at a
   French table before a pair falls back to rows a child does not know. Add
   only names the bank already holds: the test `[higherlower] names no famous
   row the bank does not hold` refuses the others. A name must be one a French
   child of eight has heard of and can rank by reasoning, never a region or a
   town's area they have never seen. Measure the borderless table (`null`) the
   same way and keep it at 20 or more too.
2. **Rebus in Portuguese.** `rebus-pt.json` holds 47 `easy` rows against 53 in
   English and 55 in French (205 rows: 103 medium, 55 hard). Bring `easy` up to
   at least 55, either with new rows a Portuguese child of eight knows or by
   moving a medium row that a child does solve. Each rebus is two to eight
   emojis every phone draws, with three decoys, and no line written twice
   (`rebus-questions.test.ts` checks all of this).

## Pin each target

- `quantity-bank.test.ts`: the easy tests from line 236 on (`[difficulty]` …
  `at easy`) and the `TABLES` constant at line 36 are where a "twenty rounds a
  child can rank" test goes. Its comment on line 36 already claims 32 to 38
  rounds for a French child's rows; check it against the real measure and fix
  whichever is wrong. Tag the test `[higherlower]`.
- `rebus-questions.test.ts`: tag `[rebus]`, at least 55 easy rows in each
  language.
- Break each new test once on purpose and watch it fail.

## Verify, then land

Deal each at `easy` from the server's own code (as in `18921cf1`) and read
what a French child's table sees, and a Portuguese table's rebuses, as a child
of eight. Add a few lines to the "deeper child pools" paragraph of
`docs/plans/62-difficulty.md` (part 6) and a `CHANGELOG.md` entry. Run
`pnpm validate`, commit with `git commit -F msg -- <paths>`, push to `main`,
and delete this file in the same commit.

Known noise: `[broadcast] stamps every press of a full heat as it arrives`
fails locally under load (drift of 49 to 522 ms against 25) and passes in CI.
It is not this work's.

<!-- cspell:locale en,en-GB,fr -->
