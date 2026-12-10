# 87 — Compose an evening

**Half done.** One branch (`custom-evening`), committed locally, pushed once
at the end. The server and the words have landed on the branch; the page has
not been written yet.

An evening of one's own was built only by opening a table first, then setting
the line-up in the lobby. A lid on the home page, _Ta partie / Composer_,
opens a page that composes one **before** any room exists, saves it and plays
it. The approved mockup lives outside git, in the main checkout:
`apps/game/.impeccable/directions/custom-evening/c-ticket.html` (with
`home.html` for the lid). Read it for behaviour, never port it.

## The page (the spec Adrien approved)

One paper ticket, no wizard. Its left edge is the whole evening, one band per
round in play order, in each game's spine colour.

- **The name** heads the ticket, a field that looks editable: a dashed rule
  and a pencil, always shown. Placeholder _Ma partie_.
- **An empty ticket** offers _Partir de_: the host's saved evenings (paper),
  then the ready-made lids with a strip of their rounds, _ou_, then
  _Ajouter un jeu_. A ready-made one fills the cards and names the ticket
  _« <name> à ma façon »_; a saved one keeps its name and starts as saved.
  They hide once a card exists, and come back when the ticket is empty.
- **The cards are the line-up, and their order is the running order.** A card
  moves by its grip: dragged by mouse or finger, or with the arrow keys.
  - Head: spine, game name, and a **tag** when two cards share a game (their
    themes or sources shortened, else their rank), the answer mode under it.
  - A **pattern** (stripes, dots, bars) on the 2nd, 3rd, 4th card of one
    game, repeated on the edge.
  - **Tours**, `− ×1 +`, default 1: how many passes of the list the card
    plays in. Pass 1 plays every card top to bottom, pass 2 every card on two
    or more, and so on (`passesOf`).
  - The fold: the answer mode, the themes or the music (blind-test sources
    behind a skeleton), then _Variante_ (two fanned cards and a plus, not the
    copy icon) and _Retirer_.
- **_Ajouter un jeu_** raises a sheet of the shelf by family; each press adds
  a card and the sheet stays, a count on each game; _OK_ closes it.
- **_Table_**, folded under the cards with a one-line summary: teams, board,
  what comes after the order, whether speed pays.
- **Footer: _Enregistrer_ and _Jouer_.** _Enregistrer_ turns to _Enregistrée_
  and back on any edit. _Jouer_ saves as well, tears the ticket away, and the
  new-table page's opening sequence runs.

## What landed

- **`lineUpTours`** (`packages/protocol/src/room.ts`, core
  `room/line-up-tours.ts`): how many rows of the running order each entry is
  owed, parallel to `lineUp`, `[]` reading as one each, `LINE_UP_TOURS_MAX`
  is 9. Remapped with its entry everywhere `lineUpModes` is (add, copy, take
  out, skip), carried by saved evenings, recent tables, links, storage and the
  MCP evening tool.
  - Why a field and not repeated rows: `dealtOrder` dropped a second row for
    one entry on purpose. Every round played, drawn ones included, is written
    into `runningOrder`, and a replay (`rewoundToFirstRow`) must not play the
    draws again. The count is what tells the host's repeats from the draws:
    the deal keeps that many rows of an entry (`rowsWithinTours`), and a
    loop (`repeatsRunningOrder`) plays every pass, finding which of an
    entry's rows just played from the rounds before it (`rowLastPlayed`).
- **The words**, settled with Adrien on 2026-12-10, under `compose.*` in the
  three dictionaries. _Équipes, Plateau, Ensuite, En boucle, Au hasard, La
  vitesse compte_ are the lobby's own controls and keep their own words.

## What is left: the page

Everything below reuses what the lobby already has, rather than copying it.

- **The model**: a draft `RoomSettings` (the defaults under the host's
  remembered room settings, `readStoredHostPreferences`) holding `lineUp`,
  `lineUpModes`, `lineUpTours` and `lineUpName`, plus one stable id per card
  for React keys and the drag. `runningOrder` is `passesOf(tours)` remapped
  through the card order, so it never needs storing apart.
- **A card's fold**: `SettingsPanel` and `PlaylistPicker`
  (`features/host/`), fed a `movedToEntry` copy of the draft and written back
  the way `EveningEntryPage.changeEntry` does (`withEntryMode` only when the
  mode was pressed). _Variante_ is `withEntryDuplicated`, _Retirer_
  `withoutEntry`.
- **The order**: `GridList` and `useDragAndDrop` with `usePointerReorder`
  and `useRowsTravel`, as `OrderedRounds` in `evening-rounds.tsx` does.
  Tours: react-aria `NumberField`. Folds: `presentation/components/disclosure.tsx`.
  The sheet: `Modal`/`Dialog`.
- **The table**: `TeamsSetup`, `BoardSetup`, `EveningEndChoice` and the
  speed `Switch`, as `TableTab` in `setup-tabs.tsx` lays them; the summary
  from `useSetupSummaries`. These are the host's own settings, never the
  evening's: on _Jouer_ and _Enregistrer_ they are written to the host's
  preferences, which the console lays over every table.
- **Saving and playing**: `savedEveningOf({ decks: [], name, settings })`,
  kept through `useSavedEvenings().save`; _Jouer_ saves, then navigates to
  `newTablePathForEvening(evening)`, whose page runs the opening sequence. An
  edit of a saved evening (a ticket on the home row) opens this same page.
- **The route**: a localized path (`/:locale/compose`) in
  `infrastructure/router/navigation.ts`, its page in `routes.tsx`, the feature
  in `features/compose-evening/`. The lid goes into the bento of
  `features/home/ready-made-row.tsx` (it became a bento on 2026-12-10), with
  the `compose` view-transition morph into the ticket.
- **Motion**: cards drop in staggered, _Retirer_ slides out, folds open on
  `grid-template-rows`, the order travels (FLIP), the tours figure rolls, the
  sheet rises, the edge bands grow, a template fills through a view
  transition, the ticket tears on _Jouer_, the lid morphs into the ticket.
  Filmed before it is called done (`docs/browser-driving.md`).
- **Checks**: muted, full (many cards, long names), at phone width;
  `pnpm validate` and the touched e2e specs; a CHANGELOG entry; this plan
  closed.
