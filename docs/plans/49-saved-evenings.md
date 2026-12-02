# 49 — Saved evenings

**Done 25/10/2026.** Asked 25/10/2026: keep a whole evening — up to thirty
entries, each game with its own settings — under a name, and run it again on
another night.

## What landed

- **`packages/core/src/room/saved-evening.ts`**: `SavedEvening` is the line-up,
  the round count and the running order, under a name, and since 2026-12-02 its
  `flow` — the _Flow_ tab's `hostOpensNextRound`, `autoAdvanceMs` and
  `countdownMs`, `null` on one kept before, a ready-made one or a recent table,
  which then run on the host's own. Who starts each round belongs to the
  occasion the line-up is named for: a works party the host runs alone, a
  table at home that goes on every ready. The teams, the board and the judge
  are not part of it: they are `HostPreferences.room`, laid over every table
  already. `withSavedEvening` puts a room on one — the order kept
  while it still points into the line-up, the room on the entry it opens with,
  a table answering aloud fitted the way ticking would. A name is matched case
  and edges aside, so keeping _soirée raclette_ replaces _Soirée raclette_.
  At most `SAVED_EVENINGS_MAX` (20), newest first.
- **`melee:saved-evenings`**, in `preferences-storage.ts`, listed on `/legal`.
  Read entry by entry: an entry whose settings no longer parse keeps its game
  (`SavedEntry` is `GameSettings | GameKind`) and opens on what the host last
  left that game at, else its defaults; an entry naming a game this build does
  not serve is dropped, and the order with it, since every index after it
  moved.
- **`LINE_UP_MAX_ENTRIES` 12 → 30**, `PROTOCOL_VERSION` 57: an old tab would
  refuse a view of more than twelve entries. The cap was the old strip's; the
  console now lists one row per entry.
- **UI** (`saved-evenings-page.tsx`): a _Saved evenings_ row under the planned
  games, also in a lobby with no game yet once one evening is kept, opens a
  page in the Games tab's place — the field that keeps this one (_Replace_
  when the name is taken), then one row per kept evening: its entries as
  spines, its name, its games and length, a press running it (lobby only) and
  a ✕ forgetting it.

## Decisions

- **Run in the lobby only.** Past the first round `lineUpPlayed` counts the
  current entries by index; swapping the evening under it would misplace them.
- **No confirmation before running one.** In the lobby the evening it replaces
  costs a few ticks to rebuild, and keeping it first is one field away.
- **The order is kept as saved**, past rounds included: an evening kept
  mid-way runs again from its first round in the order it was dealt.

## Follow-up: export and import by file

Under the kept evenings, _Exporter_ downloads one JSON — the evenings and the
host's own challenge lines, under `kind: 'melee-host-export'`
(`infrastructure/storage/host-export-file.ts`) — and _Importer_ (react-aria's
`FileTrigger`) folds one in: `withEveningsImported` replaces a same-name
evening in place and appends the rest up to `SAVED_EVENINGS_MAX`, never
pushing a kept one out; `withOwnLinesImported` skips a line already written.
Each entry is read through the stores' own schemas, so a file costs what the
build cannot read entry by entry. No key and nothing sent, so `/legal` is
unchanged; sharing by link stays a later, larger idea.

Found on the way: an entry kept as its bare game (`SavedEntry`'s string arm)
was dropped on the next read, so an evening whose every entry had lost its
settings vanished. `entryKindSchema` reads both shapes.

## Done when

Seen muted at 1280 and 390: an evening of three kept, _Replace_ on a
case-changed name, the quiz taken out and the evening run back with its
capitals and 60 s; a stored evening with a broken timeline entry and the order
[2, 0, 1] run on the timeline first at its 45 s default; twenty entries
accepted by the server. `validate` green.
