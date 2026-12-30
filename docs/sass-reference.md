# SASS reference

The cases behind `.claude/rules/sass-architecture.md`: what each rule cost, how
it was measured and the exact recipe. The rule names the section to open.

## What the reset owns on a touch screen

Two defaults the browser applies to a _document_ and this is not one:

- **`user-select: none` and `-webkit-touch-callout: none` on the screens a
  round is pressed on** — `.player-page` and `.host-console-page`. A press
  that lands on a control the browser will not act on — a buzzer disabled
  because you already buzzed — falls through to a text selection, and Android
  answers it with a "search for SALON" sheet over the game. Every other page,
  the wall included (nothing is pressed on it), keeps text selectable: on
  `body` it stopped a host copying a line from the legal page or the
  composer (Adrien, 2026-12-16). On those two screens, what is genuinely
  worth lifting off a screen opts back in with `user-select: text` where it is
  styled: `.room-code`, `.join-url`, `.join-reminder .code`, the player
  header's own `.room`, and every input. The list grows with every surface that
  puts the room code somewhere new — a code you cannot lift is a code somebody
  retypes.
- **`-webkit-tap-highlight-color: transparent`.** The grey flash follows the
  element's box and ignores its radius, so on the buzzer — the one round object
  in the product — it drew a rectangle. Nothing is lost: every control answers a
  press through react-aria's `[data-pressed]`, in its own shape.

Neither shows up in a screenshot. They surface by playing on a phone.

## What `globals.sass` sets

`html` reserves the scrollbar's gutter (`stable`), so **a page held to the
window that scrolls inside itself gives it back** —
`html:has(.its-page) { scrollbar-gutter: auto }`, as the wall, the pairing
page, the console's desk, the podium and the composer do — or the field shows
as a stripe down its right edge. In development the app shell says so in the
console (`use-gutter-stripe-warning.ts`) on any page that leaves it, which is
why a new page's console is read on a desk-width window, not only its
screenshot. Every scrollbar is a
pill drawn by `scrollbar.pills-everywhere` in `--rule-strong`. A scroller
recolours or thins its own with `scrollbar.bar($thumb, thin)`, never a bare
`scrollbar-color` / `scrollbar-width` (`stylesheets.test.ts` refuses one):
Chromium drops the
`::-webkit-scrollbar` pseudo-elements, and the round thumb with them, on any
element where either is set; `body` sets `caret-color: var(--ink)` and
`font-synthesis: none`, so a weight the face lacks shows as missing in review
rather than faked; `::selection` is `--selection` under `--ink`, a pair in
`tokens-contrast.test.ts`; `#root` fills `--shown-height` and clips both axes, so a page
entering with a `transform` or a drawer parked off-screen never scrolls the
document. Both faces load `swap`, never `optional`: a room's screens land on
the `index.html` shell, which preloads nothing, and an `optional` face missed
its window there for the whole evening. Each face the first screen reads is
preloaded at the default priority by the prerender's `addFontPreloads`, in the
prerendered pages only — the shell also serves the redirect and the not-found
page, where a preloaded font sits unused while the browser warns. A
prerendered page holds its arrival under the board for those faces
(`data-fonts-pending`, at most 1.2s) and starts the app once it is laid —
`landing-sequence.ts`, because no fallback is as narrow as a condensed
Bricolage.
The fallback faces are written per weight band in `_fonts.sass`
(`fonts.fallback-faces`, skipped in fontaine): with `font-synthesis: none`,
fontaine's one regular Arial face would set every bold title regular. The font
tokens name each `… fallback` family themselves, since fontaine adds it to a
`font-family` declaration and never to a custom property. `metricTwins()` from
`@adrienlcp/styles/metric-twins`, right after fontaine, widens Arial and Arial
Bold to their metric twins; no copy of it lives here.

## A component answers its container

`globals.sass` makes `body` a container (`layout.container`, forwarded from
`@adrienlcp/styles/containers`), so a component no one wrapped still matches
`container-wide` / `container-narrow` against the page. A query reads `width`
and `aspect-ratio` in range syntax, thresholds in `rem`. The viewport keeps what
is positioned against it — the framed screens held to `--shown-height`, which
is `100dvh` until an iOS keyboard covers part of it — and what is not
a width.

**A size container has no size of its own**, so whatever holds one must hand it
a definite box. `container-type: size` in an `auto` grid row is 0px tall, and
`inline-size` in a shrink-to-fit parent (`align-items: center`, an `auto`
column) is as wide as its siblings: black square's reveal grid collapsed to
slivers under a podium rule written `minmax(0, 1fr) auto` for answer-then-list
panels, and the player's map and timeline shrank to the payout line under a
centred reveal. A shared rule that assigns rows by position names the panels it
fits, or lists the ones it does not. Inside a box of fixed height — the
podium's round card — a floor written against the viewport (`38dvh`, a
`--stage-unit` multiple) is not the box's floor: it pushes what follows out of
the card. Where the row has to stay `auto` — a block centred with what stands
over it — the container takes a real `block-size`, written from what its rows
take at their cap, with `max-block-size: 100%`, and a `minmax(0, auto)` row
hands it no more than is left: the wall's standings. Not
`contain-intrinsic-block-size`, which lays the box out as well and leaves
`cqh` at 0 in Chromium for a list in two columns, its rows at the text floor.
Two parents misread that height. A `minmax(min-content, 1fr)` row counts it
whole, and pushes the next block off the screen: the item takes
`block-size: 0` and `min-block-size: 100%`. A grid held by `max-height` alone
does not shrink a `minmax(0, auto)` row: it needs `minmax(0, 1fr)`.

**A grid item that is a grid itself names its columns.** With no template its
one implicit column is `auto`, sized to its widest word or multi-column list,
and that column overflows the item's own `minmax(0, …fr)` track: think alike's
narrow piles on the console ran their cards and names into the next pile's.
`grid-template-columns: minmax(0, 1fr)` holds it to the track.

**A container added inside another takes over its unnamed queries.**
`@container (height < 6.5rem)` asks the nearest ancestor able to answer a
height, so making black square's cells size containers turned the sheet's
queries into queries on each cell, and every found line went `display: none`.
A container another rule queries is named, and queried by its name.

**A word breaks at a syllable or not at all.** Text in a narrow column — a
heading over a sheet's column, a name in a grid cell, an answer in a card —
takes `hyphens: auto` (the document's `lang` is the locale, set by
`i18n-provider.tsx`), so a word too wide breaks with a hyphen where the language
allows. `overflow-wrap: anywhere` is only a net under that, and it is what
printed petit bac's _Marqu e_: French will not split _mar-que_. Where nothing
can hyphenate, the column must be allowed to hold the word — `overflow-wrap:
normal`, an `auto` table layout and a box that scrolls — or the text is cut
whole: a line-clamp or an ellipsis on a screen that cannot scroll (the wall), a
size scaled to the text's length where it must show whole (black square's
`--name-scale`). Containment skips table cells, so a cell that must not size
its column contains what it holds, not itself. A timeline event is the
exception: its sentence is proper nouns (_Zi-dane_), so it wraps at spaces
and never hyphenates. So are the printed choices (`PrintedChoices`), read from
across the room: `hyphens: auto` split _populaire_ across a line that held the
word, so they never hyphenate and their type gives way to the longest word
(`--longest-word-width` over the tile's own `cqi`); `choice-fits` fails a word
of a printed choice drawn across two lines on the wall.

## A state change moves, both ways

Every change a user can see — a tick, a mark, a stamp inked, a label pushed
aside — travels from one state to the other and back. An abrupt swap is a
defect like a wrong colour: the product is meant to feel smooth everywhere
(Adrien, 2026-11-03).

- **A mark a state shows stays mounted, and the state opens it.**
  `{isSelected && <CheckIcon />}` can only pop in and vanish — what has left
  the tree cannot fade out. Render it always and let the attribute
  (`[data-selected]`) transition it: `mark.pops-in-line`.
  A block a choice shows and hides is the same mark at block scale:
  `fold.opens-in-column` under `[data-open]`, `inert` while closed, in a
  _flex_ column — a grid keeps the gap of a closed row open. A fold first in
  its column takes no room closed either: its negative margin eats the gap
  after it (`.tab-column`'s `.held`). A fold that must stay a _grid_ row
  hands the gap over instead: the row before it gives it back with
  `margin-block-end: calc(-1 * gap)`, and the open fold takes it again as its
  `padding-block-start` (the seated console's `.notice`). A column's rule
  names its own folds `> .fold`: a bare `.fold` also reaches the folds of a
  component nested in it — `TextField`'s, inside `PlayRightAway` — and hands
  them its gap. A refusal is `RefusalNote`, which keeps saying the last one while it folds;
  any other fold keeps its last words through `useLastShown`.
- **The room it takes moves with it.** Text a mark pushes aside slides: the
  mark sits folded at no width (`inline-size: 1em` over
  `margin-inline-end: -1em`) and the margin transitions. A piece of a line a
  snapshot adds and takes away — the wall's header and the console's — is
  `LeavesInPlace` (`presentation/components/`): a
  `display: contents` wrapper keeps it the line's item and still hears its
  `animationend`, and its width goes to and from `auto` under
  `interpolate-size: allow-keywords`, its height with it, and one line held
  in both keyframes (`white-space` and `flex-wrap`) or the text wraps as the
  room narrows — a rule outside them loses to the piece's own `text-wrap`.
  The reset's `text-wrap` on a paragraph inside would refuse the inherited
  line, so the piece's descendants take `text-wrap-mode: inherit` at no
  specificity. A piece whose settled layout is two lines stacks them for good
  (the narrow console's black-square turn), or it jumps as the hold ends.
  A piece arriving over a centred block opens its width only: the console
  sets `--piece-height-closed: auto` on the header's pieces while a countdown
  is on the stage, or the header growing under the swap slides the token.
- **A block laid over the page is positioned, never left in its flow.** The
  wall's _host away_ band, a flex item between header and stage, became a
  grid row on every phase laid out as a grid and pushed the round under the
  screen's edge. Laid over the top, it covered the round index and the join
  square at 9:16, so the page reserves the band's measured height
  (`--host-away-height`) while it shows, the room opening before it fades in.
- **A toggled mark leaves the way it arrived, played backwards, and each
  direction is written in the state it ends on** — a transition is read off
  the state being entered. Arriving opens the room on `--transition-base` and
  fades the mark in after a delay written over a token; leaving fades it on
  the same duration and closes the room after the same delay, on `--ease-in`,
  which is `--ease-out` reversed. A quicker exit on `--ease-out` was gone in a
  few frames: the check blinked out where it had grown in (Adrien, 2026-11-03).
- **What truly leaves the tree plays its exit first**: `[data-exiting]` on a
  react-aria overlay (`action-menu.sass`), a leaving state ended on
  `animationend` (`react-components.md`), a view transition for a page. A
  list laid out anew in another shape — the planned games going from one row
  to an ordered list — has nothing that travels: `useCrossFadeOnReshape`
  fades a copy of the old list out over the new while the box eases to its
  height — to `auto` where the box allows `interpolate-size: allow-keywords`,
  because new rows still unfolding as they arrive measure 630px of a 4600px
  list on the commit. Its box takes `reshape.cross-fades-on-reshape`: the
  copy is a clone, and every entrance keyed inside it would play again and
  blank what is meant to fade out. A box whose text is replaced in place —
  one refusal by another — eases both axes from the size painted last
  (`useSizeGlideOnSwap`, read by a `ResizeObserver`: the size measured on a
  commit was the fold's first frame). A whole stage a snapshot swaps lands through `replaceScreen`
  (`useRoomView`, given what counts as a swap): on the console and the wall,
  every change of phase and a pause taken or lifted (`replacesTheStage`) —
  each stage arrives on a motion of its own and none had one for leaving, so
  the lobby, the countdown and the round all went in one frame. A seated
  console is the exception where the change opens the race — the round
  dealt, the floor given back, the pause lifted (`consoleStageLanding`): a
  swap would hold its first press, so a still copy of the stage fades off
  over the round instead (`fadeOffTheStage`), framed so the page's
  `:has(> .stage…)` rules never read it, the footer's presses beside it
  unframed so `> footer` still lays them out. Where the seated host's
  tiles take the screen or give it back (`seatedChoosingRound`, never while
  paused) the page is another tree that would take a copy laid inside it
  along on its first frame, so the whole page is copied, in the shell. A phase
  whose arrival has a motion of its own still owes one for leaving: the
  reveal's strike hid that it went in one frame. A copy laid over a
  box that holds a `position: sticky` press lifted by `z-index` sits above
  it, or the press shows through (the console's footer). A player's screen
  swaps on what `swapsThePlayerScreen` lists — the
  lobby, the reveal and the final board, a round paused or left by its host —
  and **never on a freeze lifted**, which reopens a race like the floor: the
  pause card fades off out of the flow (`LiftedNotice`) over the round come
  back, as the host-away card does when the host returns. The countdown
  giving way to the round it counted in is the player's one faded-over
  landing: a still copy of the whole shell fades off over the round
  (`fadeOffTheCountdown`), since a round held to the viewport is laid out
  wider than the countdown's column and a smaller copy left it cutting in. An answer form a
  press sends leaves on a still copy laid out of the flow from that press
  (`fadeOffACopyOfTheForm`); a clone keeps no running animation, so the copy
  never holds the round's clock — and every still copy holds what was moving
  at the values it stood at (`still-copy.ts`), or the countdown's numeral,
  half faded off, came back whole in it.

Reduced motion needs nothing more: the tokens collapse (_Tokens_).

## Single-line text in a box is trimmed, not squeezed

`text-box: trim-both cap alphabetic` takes the half-leading and the descender
room off a line, so symmetric padding centres the ink. It is above the build
targets (Vite's `baseline-widely-available`), so every use degrades to today's
rendering, and it **only reaches a block container** — the text of a flex
container is an anonymous item no selector hits, which is why `Button`, `Link`
and `ToggleButton` wrap each string child in a `.control-label` span.

- **A label in a box whose height is a `min-height`** (a control, the menu
  trigger): bare `text-box` on the label. Nothing moves but its centre.
- **A painted stamp, segment or error**: `text-box.trimmed-block($padding)` from
  `_text-box.sass`, which grows the padding by exactly
  `(1lh - 1cap) / 2` under one `@supports`. The block keeps its size to the
  pixel, so a reservation measured against it (`.banked`, `.yours`) stays right.
- **A figure on a line of its own**: `text-box.trimmed-figure`, with
  `line-height: 1` as its fallback. It shrinks the row, so a board whose type is
  a budget divided by its rows takes a smaller divisor under the same guard —
  `--standings-row`, `--tallest-row`, `--board-row`, each measured on the
  rendered rows.
- **Prose and wrapping display type** keep their line-height: it sets the gap
  _between_ lines, which `text-box` never touches. An `overflow: hidden` box is
  clipped to the trimmed height, so a trimmed line that ends in an ellipsis clips
  across only (`overflow-x: clip`).

## A keyframe two surfaces share lives in `globals.sass`

A component's stylesheet reaches the page only where the component is
imported, and an `animation` naming a keyframe the page never loaded runs
nothing, silently: a pawn landing, written in `final-board.sass`, did not exist
on the player's screen until it moved to `globals.sass` beside `page-enter`.

**An animated element a container query hides takes `visibility`, not
`display: none`.** Chromium applies a false query's `display: none` for a frame
on a nearby restyle, and leaving `display: none` restarts an animation: the
narrow final board's standings faded in every 140ms until hidden that way.
A media query and the `useMediaQuery` reading it flip a frame apart, too: a
rule hiding the console's stage under an attribute React writes on the same
query (`:not([data-screen='stage'])`) matched the frame the attribute was not
written yet, and a reveal narrowed past the desk turned its piles over again.
Such a rule requires the attribute present (`[data-screen]:not(…)`).
**A screen hidden to be shown again is skipped, never `display: none`.**
Toggled on the stage it held, `display: none` replayed every reveal and arrival
in it on the way back from a console tab. `content-visibility: hidden` keeps
each animation where it stood (measured in Chromium: a finished one stays
finished, a running one runs on), takes the contents out of focus and the
accessibility tree, and `position: absolute` out of the flow; `interactivity:
inert` and `pointer-events: none` stop its own empty box taking presses. Not
`visibility: hidden`: a descendant setting `visible` shows through, and a piece
transitioning `visibility` with a delay came back that much late. A screen
that must still lay itself down as it returns renames its animation
(`page-lay` to `page-lay-again`): a new name restarts that one element's
animation and nothing inside it.

**A row React moves in the DOM plays every CSS animation it holds again** —
a reorder is a remove and an insert, and the subtree loses its style. A list
that reorders (react-aria's `GridList`, which cannot lay out by `order`)
holds no entrance on a row once its first draw has played, and keys a row's
entrance on `useLeavingRows`' `isArriving` and `isChanged` instead: the
regroup list's rows faded in again as they travelled, and a row opening its
room collapsed to nothing. A WAAPI travel survives the move, a CSS one does
not. A zero-length animation that only ends an exit fills `backwards`:
filling `both`, `row-closes` closed a lone card's cell under its column's
cards and dropped them a card's height at once.

**A grid's columns move by their template, and a track holds no identity.**
`column-gap` cannot close for one column, so the piles side by side write
each gap as a track of its own (`columnsTemplateOf`) and a leaving pile shuts
its track and its gap to nothing under a `grid-template-columns` transition —
which interpolates only between lists of the same length, so removal comes
after and changes nothing. Two piles trading places trade tracks, and so
their widths, at once: `useRowsTravel` carries a row's width to `auto` for a
row allowing `interpolate-size: allow-keywords`, so it follows a track still
transitioning under it. Rows trading places pass one over the other
(`arcsWhenPassing`) or slide through each other, names on names. A list laid
out by CSS `order` passes `isOrderedByStyle`: the piles one a line reverse
their `order`, and a travel waiting for the order to stand in the layout never
ran. A track floored at `min-content` follows its widest
word, and moved every column a frame after that word left: the lone column is
floored on its cards' least width.

**Focus given back after a row's own press removed it goes to a row in
view**, with `preventScroll`: react-aria scrolls a row focused from the
keyboard into view at once, 261px in a frame on the regroup list, so the
merged-into row takes it only when shown, else the row beside the one leaving.

## A keyframe substitutes a custom property, it does not compute with one

`var()` in a keyframe is fine on its own. **Wrapped in a `calc()` it is never
interpolated** — Chrome holds the declaration unresolved for the whole run, so
the animation sits on its `from` value from the first frame to the last, and
the property only appears to move when something else rewrites the element.
`--stage-unit` follows the same rule: a keyframe that needs a size reads a
token computed outside it.

```sass
// Never: the animation does not run.
@keyframes drain
  from
    stroke-dashoffset: calc(1 - var(--left, 1))

// Do the arithmetic where the value is produced, and substitute it whole.
@keyframes drain
  from
    stroke-dashoffset: var(--drained, 0)
```

Measured on three keyframes of one 10s animation, read at 1.5s:
`calc(1 - var(--f))` came back as the string `calc(0.3px)`, while a bare
`var()` and a literal `0.3` both read `0.406176px`. The floor dial is where it
cost a stage — the ring looked like it stepped once a second, because a
snapshot re-keying the circle was the only thing moving it at all.

## A `:has()` on the root never reaches past it

`:root:has(.home-page) .app-menu` costs every change on the page, not the
change it names: Chromium restyled the whole document on any attribute or
node written anywhere under the root while one such rule applied — the
console's 666 elements five times over for one open of the menu, its two
segmented strips' four reads each a full restyle. A page's state that
something outside it answers is a custom property the root carries
(`:root:has(.home-page)` sets `--app-menu-position`, and `.app-menu` reads
it with its own value as the fallback), so the root alone is matched again.
A `:root:has()` that styles the root itself is fine — `board-track` and
`player-page` set tokens that way. A value resolved on the root resolves
there: check nothing between the root and the reader overrides a token it
names. `e2e/menu-opens.spec.ts` refuses a root `:has()` followed by a
combinator — bare or inside the `:is()` Sass writes for a list of them — in
every stylesheet under `apps/game/src`, each compiled by the dev server
(`?direct`): reading the front door's sheets alone left every room screen's
rules unchecked. A sweep on 15/11/2026 found none left there.

<!-- cspell:words Marqu populaire animationend WAAPI -->
