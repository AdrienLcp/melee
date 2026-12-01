# Family evening, deeper child pools

Follow-up of `4b848fee` (easy is a child of eight's level). Content only; no
screen changes.

## What Adrien said

> ajoute un handoff pour faire le chantier d'ajouter ce qu'il faut dans les
> bibliothèques qu'il faut et tout pour grossir ces chiffres que tu donnes
> dans les points faibles

The two weak points named in that session's report:

- **Timeline**: 66 events `knownToChildren` of 227, and a child's table gets
  5 to 11 rounds (median 8) before `easy` falls back on adult events.
- **Five clues, films**: 19 easy ladders (characters 23, animals 24).

## Where the numbers come from

- Timeline: `apps/server/src/infrastructure/questions/timeline-bank.json`
  (`knownToChildren` per row), dealt by `packages/core/src/timeline/deal.ts`:
  at `easy`, five child events at least thirty years apart, greedy, then any
  events that far apart, then the usual five. The thirty-year rule and the
  greedy pick spend the pool fast, so the round count is low even with 66
  rows: count it by dealing, not by rows. A child's events cluster in the
  last 150 years; what is short is dated events a child knows before 1800
  and spread across the 20th century.
- Five clues: `five-clues-film.json`, `five-clues-character.json`,
  `five-clues-animal.json`, loaded by `five-clues-authored.ts`; each row a
  tier and five clues, hardest first, in fr/en/pt.

## Direction

- Write new rows a child of eight knows, in all three languages, with a date
  that is not disputed (timeline) or five clues the last of which a child
  always gets (five clues): children's films and series, cartoon and game
  characters, animals. Add rows rather than lifting medium ones a child
  does not know.
- Look at `deal.ts` too: if a less greedy pick (or a shorter gap at `easy`
  when the pool runs low) gives more rounds from the same pool without
  making two dates too close for a child, it counts as much as new rows.
- Targets: a child's table plays at least 20 timeline rounds before the
  first fall-back, and each five-clues subject holds at least 40 easy
  ladders. A test pins each target (existing tags `[timeline]`,
  `[fiveclues]`), broken once on purpose.

## Also measured thin (proposals, not asked)

- Higher-lower with a French side at `easy`: 11 to 13 rounds
  (`QUANTITY_NAMES_KNOWN_TO_CHILDREN` in `famous-quantities.ts`, 82 rows).
- Rebus in Portuguese: 47 easy rows, against 53–55 in English and French.

## Verify

Deal each game at `easy` from the server's own code a few hundred times and
print what a child's table sees, in French; read it as a child of eight.
Update `docs/plans/62-difficulty.md` (part 6) and `CHANGELOG.md`.

<!-- cspell:locale en,en-GB,fr -->
