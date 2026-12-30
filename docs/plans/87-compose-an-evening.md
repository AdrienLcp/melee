# 87 — Compose an evening

**Done** 10/12/2026: the server, the words, the page, its route and the home
lid.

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

## The page as it landed

`features/compose-evening/`: `use-composition.ts` holds a draft
`RoomSettings` (the defaults under the host's remembered room settings) and
one stable id per card; `runningOrder` is `composedOrder` — `passesOf(tours)`
through the card order — and `roundCount` is `null`, so the board, the host or
_Ensuite_ ends a composed evening. A ready-made start is
`savedEveningOfReadyMade` with its deals reset; the cards of a saved one are
`cardsOfOrder`.

- **A card's fold** is the lobby's `SettingsPanel` and `PlaylistPicker`, fed
  `movedToEntry` and written back the way `EveningEntryPage` does.
- **The order** is a `GridList` with `useDragAndDrop`, `usePointerReorder`
  and `useRowsTravel`, as `OrderedRounds` lays it; tours are a react-aria
  `NumberField`; _Ajouter un jeu_ is a `Modal`.
- **_Table_** is `TeamsSetup`, `BoardSetup`, the order's own _Ensuite_ control
  and the speed `Switch`, written straight to the host's preferences: they are
  the host's, never the evening's. Teams answering aloud take games out, and
  the cards are laid again from the order.
- **_Jouer_** saves, tears the ticket and goes to
  `newTablePathForEvening(evening)`. The route is `/host/compose`, beside the
  new-table page, because a host's page carries no locale.
- **The lid** sits second in the home bento (`compose-lid.tsx`) and shares the
  `compose` view-transition name with the ticket.
- **A file**: the footer's glyph exports the ticket as the lobby's host
  export holding this one evening, and _Importer_ among the starts reads any
  host export through `useHostImport` (shared with the lobby's transfer),
  keeps its evenings and its lines written ahead, and opens the first.
- **A link**: _Copier le lien_ beside the export copies the ticket as it stands,
  saved or not (plan 64).
- **_Retirer_** waits for the card's slide-out (`getAnimations`, settled, not
  resolved: the arrival it replaces is cancelled) before the entry goes.

The motions were checked in the browser pane by the animations each press
starts, name and duration; the pane's frames were throttled too far for a
filmstrip, and the Playwright MCP the filming helper needs was down. Seen at
phone width, where a card hides its glyph and narrows its steps
(`@container composed-card`).

<!-- cspell:words Partir Ajouter façon Variante Enregistrer Enregistrée Jouer Équipes Ensuite hasard vitesse -->
