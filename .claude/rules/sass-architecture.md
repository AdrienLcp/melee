---
description: Layers, the index.html cascade order, tokens and units, the two palettes, the text voice, react-aria's state attributes, motion between states
paths:
  - "**/*.sass"
  - "apps/game/index.html"
  - "apps/game/src/presentation/theme/**"
---

# SASS architecture

Indented `.sass`, one file per component, co-located with the `.tsx` that
imports it.

## The cascade order stays in `index.html`

```html
<style>@layer reset, tokens, base, components;</style>
```

A layer's position is fixed by where its name **first appears**, and Vite
injects component stylesheets in module-graph order — so a single component
imported before the global sheet registers `components` first and pushes `reset`
after it. The reset then beats every component rule, and the symptom is bizarre:
`max-width` applies but `padding` and `background` silently do not, because
those are the properties the reset sets. It cost real time once. Declared in the
document head the order cannot depend on the import graph, so **do not move it
into a `.sass` file.**

## Two kinds of style file

**Side-effect modules** emit top-level CSS and are loaded exactly once, from
`globals.sass`: `_reset.sass`, `_tokens.sass`, `_fonts.sass`. A component that
`@use`s one reprints the whole block into its own `<style>` tag.

**Pure modules** declare only mixins and functions, and any component may `@use`
them: `_typography.sass`, `_layout.sass`, `_focus.sass`, `_control.sass`,
`_strip.sass`, `_text-box.sass`, and the motion modules below. Each says which
it is on its first line; a file that would be both is split.

A motion seen twice is a mixin, never retyped:

- `mark.pops-in-line` — a mark that grows into a line, its room opening first.
- `fold.opens-in-column` — a block of a flex column, its row going `0fr → 1fr`;
  `$closed` where the state names the closed side, `$trades-places` for two
  folds swapping places. A react-aria `Disclosure` closes on its root's missing
  `data-expanded`, never on the panel's `hidden`, which lands an effect late.
- `fold.opens-in-line` — a word of a line, its column going `0fr → 1fr`;
  `$trades-places` for two pieces of a line swapping places.
- `fold.opens-row` — one row of a grid among rows that stay.
- `fade.fades-in-place` — a piece laid over the page, travelling a little as
  it fades, hidden once gone; `fade.stepped-aside` is its leaving half alone.
- `fade.shows-in-place` — a piece held where it stands, gone in half a beat
  and back after it, with no travel; `gone-in-place`/`shown-in-place` its halves.
- `swap.swaps-in-one-cell` — two pieces stacked in one grid cell that a state
  trades, the cell sized to the larger; `swap.trades-in-place` the same trade
  where the pieces are already laid one over the other.

A keyframe seen twice is one, in `globals.sass`, and what differs between its
sites is a custom property it substitutes whole:

- `page-enter` — arriving with a fade from a little below; `--travel-offset`
  and `--travel-scale`, set on the element itself, say from where: a page
  sideways, a popover or a landing pawn from above, a seat set down, the
  reveal struck from a little large.
- `page-leave` — leaving with a fade, on the spot unless the same two
  properties say where to: a notice taken down upward.
- `row-closes` — a row leaving a list handing its room and the gap after it
  back once `page-leave` has faded it, and ending the exit
  (`useLeavingRows`' `exitAnimation`): taken out at full height, a list
  scrolled to its foot jumped by the row. A flex column, never a grid, which
  keeps a closed row's gap.
- `row-opens` — `row-closes` played forwards, for a row arriving in a list
  already drawn, on the same timing as the row leaving beside it: a merge grew
  the row taking an answer in before the row giving it closed, and the rows
  under both went down a row's height and back up. Keyed on
  `useLeavingRows`' `isArriving`, never on the row's mount (below).
- `letter-turns` — a letter turned over on its top edge, back face up.
- `tick-stamp` — a mark stamped in place, from `--travel-scale`.
- `pawn-hops` — a pawn set down on a case, on `transform` and with no fade.

`_control.sass` is how `Button` and `Link` end up identical, and `_strip.sass`
does it for the two choice strips. The rules are printed into both stylesheets,
which is the point — a route that only uses `Button` does not download `Link`'s
CSS.

## Tokens

CSS custom properties on `:root`, not SASS variables — visible in DevTools,
overridable, inherited, and settable from JS through the `style` prop when a
value is computed at runtime. A `$var` earns its place only for compile-time
work: maths, `@if` / `@for` inside a mixin, a value another SASS file reads
while compiling.

**`tokens.defaults` from `@adrienlcp/styles/tokens` comes first** in `:root`, so
`_tokens.sass` declares only the values it changes — `--stroke-thin`,
`--stroke-bold`, `--hairline` — and reads the shared names for the rest:
`--stroke-hair`, `--target`, `--tracking-tight`, `--measure`, `--ease-out`.
The durations keep the shared names `--transition-fast`, `--transition-base`
and `--transition-slow` with the game's own values; a value equal to the
default is not redeclared. A shared name keeps its one meaning: a control's own boundary is
`--rule-strong`, never a parallel name, and a drawn control's height is
`--control-height`, raised to `max(var(--target), 3.25rem)` and never below the
target. No other name joins a shared family (`--control-*`, `--outline-*`,
`--ring-*`, `--target-*`): a control's foreground is `--on-control`, like
`--on-primary`. The ring is `var(--ink)` on purpose, the
one colour guaranteed against whatever the phase or the reflex flip painted, so
there is no `--focus` colour.

A duration falls back to `0s` — `transition: opacity var(--transition-base, 0s)`.
A bare `0` is no `<time>`: the whole declaration goes invalid and every other
transition in its list dies with it. A literal duration there would animate for
someone who asked for no motion. A duration of the game's own — a keyframe
animation, a stagger's delay — is written over a shared one,
`calc(var(--transition-fast, 0s) * 5)`, so the reduced-motion collapse reaches
it too; a radius is a `--radius-*` token. Non-duration tokens take their real value as
the fallback (`var(--space-m, 1.25rem)`).

**A `@starting-style` loses to a later declaration of the same property** in
its own rule: it joins the cascade at its position, so `opacity: 0.55` written
after it is the starting value too, and the piece cuts in. Write it first when
the rule leaves that property at its default, last when the rule declares it
(À l'échelle's ghosts stood at full ink from their first frame).

**Reduced motion is `reduced-motion.css`'s job**: it collapses the
`--transition-*` tokens and ends every keyframe animation at once, looping ones
included. A component writes its own `@media (prefers-reduced-motion)` only to
hold a state the end of its animation would get wrong — a draining bar paused
at its level — and a looping animation carries its meaning without motion too:
the reconnecting dot is half full before it pulses.

## Every size answers the user's font size

Text, spacing and boxes are `rem` — `--space-*`, `--text-*`, a control's
height, a box's width, height or offset, a `translate`, a layout width, a
breakpoint or a container threshold — so a raised browser font size or a zoom reaches them.
Strokes, outlines, radii, shadows and the touch target stay `px`, and a zero
length is `0rem`. A threshold that follows the shell reads
`layout.$wide-screen`, never a copy of it. `stylesheets.test.ts` beside the
tokens runs `findUnitFailures`, `findTypeLiterals` and `findUnnamedValues` from
`@adrienlcp/styles/audit` over every stylesheet, and `findTokenFailures` over
every source, scripts included: no literal radius, duration or font size, no
`var()` of a name declared nowhere. It passes `{ provided: REACT_ARIA_TOKENS }`
for the names react-aria sets at runtime and carries no exclusion of its own: a
name built by interpolation (`var(--pawn-${n})`) is not read. `validate` holds this section and the text voice below.

**The game grows with the screen through one unit, `--stage-unit`** (`1vmin`):
the same page is read at forty centimetres and at four metres, so a size that
follows the shorter side of the screen is written `calc(var(--stage-unit) * 4)`,
never a bare `vmin`, and a text size keeps rem bounds around it. The token is
the named opt-out of the container-first rule; nothing else uses viewport units
for a size.

## A component writes values by name

`_tokens.sass` and the pure modules name every value that carries the look or
comes back twice, and a component picks from them: `--space-*` for margin,
padding and gap; a `_typography.sass` mixin for the text voice, and a `--text-*`
step for a size set on its own; `--stroke-*` for a line's weight (colour and
style stay at the call site) and `--hairline` for the board's rule whole;
`--radius-*`; `--target` / `--control-height`; `--measure` or a
`--measure-<role>` for a line length, in `em`: no size is written in `ch`,
whose zero the fallback face draws at another width, so a measure is the zero
of its line's face measured in Chromium and written in `em`; a soft shadow is a
`--shadow-<role>` layer whole (`--shadow-piece`, `--shadow-pressed`,
`--shadow-recess`…, coloured `--shadow-ink`, which is `transparent` in this
world so the layers draw nothing), the hard shadow beside it staying the
piece's own depth, `--edge`, in `--chipboard` — the ink of the ground the piece
lies on, `--board-ink` on the table and `--card-ink` on paper; a card's own
shadow on the table is `--table-ink`, which no paper re-points. Every hard
shadow is diagonal, its x offset its y offset (`var(--edge) var(--edge) 0 0`),
and a press, a lift or a pull reads its travel from `--edge` on both axes as
well as its shadow's offset (`translate(calc(var(--edge) * 0.75), calc(var(--edge) * 0.75))`
against `calc(var(--edge) * 0.25)`), since a rem travel against a px shadow
stays in step at one root size only. A small piece — a chip, a tile, a mark
the size of a word — takes `--edge-small` (`piece.small-edge`), and a chip
that only informs takes no edge at all. A step the scale lacks joins it. A value that changes with the screen is a **role token** beside the
scale — `--space-stage-split`, `--space-stage-rows`, `--space-framed` — rather
than the same `clamp()` typed into each component.

A value a token already names is read through it — the wide column is
`var(--column-wide-max-width)`, never `900px` — and derived geometry is `calc()`
over the tokens it is made of, as `--menu-inset` adds `--layout-padding` to
`--menu-width`, or the switch's thumb travel subtracts its strokes and inset from
the track, never the total typed out. A parent's placement override written
twice for its children becomes a variant in the parent's stylesheet. An audit
lands in two commits: exact tokenisation, which changes no pixel, then the snaps
to the scale.

A literal is the element's own geometry: `0`, `100%`, a grid template, an
`em` tracking its font. A font size taken against its line
— a rank beside a fitted name, a score above it — is a `--text-em-*` step
(`--text-em-s`, `--text-em-l`, `--text-em-xl`); only `1em` stays a literal. **Fitted display type is geometry
too**, written on the component inside its own container and floored on the
scale — `clamp(var(--text-xs), calc(100cqh / var(--rows) / 2.3), 1.75rem)`,
or `max(var(--text-xs), …)` — never a `px` floor and never a floor variable
beside the scale. `--text-xs` (0.875rem) is the smallest a question, a choice or
a fitted board is drawn: the floor `e2e/choice-fits.spec.ts` holds every word
to. The scale is a range, not a cap: it grows at either end in the same
pattern (`--text-3xs`). A spacing `clamp()` takes its
floor and its cap from the scale. What stays a literal is a few pixels of
joint: a pip gap, a strip's seam. The same value written a second
time for the same purpose is promoted: `question-card.clock-margin` is where
the sand lies on a card, wherever a card is drawn.

A shorthand token that reads another (`--hairline` reads `--rule`) freezes
it where it is declared, so it is declared again wherever its input is — the
lid redeclares `--rule`, `--rule-strong` and `--hairline`. Nothing in the build
notices: a token resolved on `:root` inside a lid prints the board's colour on
paper.

## The text voice lives in `_typography.sass`

`font-weight`, `line-height` and `letter-spacing` are declared only in a
`_typography.sass` mixin. A component includes one — `typography.caption-strong`,
`typography.score`, `typography.solid` — and sets at most its own size; a
variation becomes a new mixin named for its role, never a declaration beside the
include. Why the registers are sized as they are, and what they were measured
on, is in `apps/game/DESIGN.md`.

**The lines under a title take `typography.description`**, after any size or
voice mixin: leading 1.25 and a quarter em above, so the gap to the title is
always wider than the gap between its own lines. Body's 1.45, inherited by a
short text, read as one paragraph cut under the wrong line — Adrien raised it
about ten times. A class named `.description`, `.hint`, `.blurb`, `.tagline`,
`.pitch` or `.caption` (or `-hint`, `-description`…) is held to it by
`stylesheets.test.ts`; a class with that suffix that is not a description —
an icon — takes another name (`sliding-board`'s `.exit-arrow`), and a
paragraph standing on its own includes its own register after it (the game
page's `.pitch`).

## Colours come in two palettes

Every colour token in `_tokens.sass` is one `light-dark()` — or a single value
for a printed piece that does not change colour when the lights go down — read
off `color-scheme`, which `@adrienlcp/theme-preference/color-scheme.css` sets
from the system and from an explicit `data-theme`. The pair a component reads is
only ever `--field` / `--ink`: the phase decides which tokens they point at, and
a component never names a phase. **A hex in a component breaks one theme
silently**, because nothing type-checks CSS.

`@adrienlcp/theme-preference` stamps `data-theme` **only for an explicit
choice** and removes it for `system`, from a pre-paint script its Vite plugin
inlines in the head and live from `themeStore`. That is what keeps the first
paint correct: a theme decided after the first paint is the flash of the wrong
ground. Do not "simplify" it into always stamping.

**Adding a colour is writing both its values**, then adding the pair it is drawn
on to `tokens-contrast.test.ts` — 4.5:1 for text, 3:1 for what is not text. The
light palette is where this usually fails, because the muted greys that read
well on dark are too pale on light. The `theme-color` meta tags in `index.html`
are the two board grounds: if `--board` changes, they change.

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

## The page runs edge to edge

`index.html` declares `viewport-fit=cover`, and every surface that reaches an
edge pads by the larger of its own space and the inset, never the sum:
the sides pad by `--gutter-left` and `--gutter-right` from `tokens.defaults`,
computed on `:root` from `--gutter` (set there to `--layout-padding`), and
`--layout-padding-block-*` and `--framed-padding-block-*` are `max()` of the
padding and the `--safe-area-*` tokens, which carry the `0px` fallback and read
Android's static bottom inset first. `#root` is not padded, or
every page would pay the inset twice. A raw `env()` is never written.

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

## Class naming

Semantic names scoped by nesting, not BEM. The root class matches the file name
(`player-page.tsx` → `.player-page`); everything inside takes a plain semantic
name (`.roster`, `.blocker`). Prefer `.join-url` over `.url` — a bare generic
name collides with a shared component's class. **Nothing sits at the layer's
root but the root class**: the home shelf's `.spine` stood beside
`.game-shelf` rather than inside it, and every other `.spine` in the app — the
next-round press's — took its `width: 100%`, its grid and its piece edge, and
spilled over its neighbours on a television.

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

## State comes from react-aria's data attributes

`[data-hovered]`, `[data-pressed]`, `[data-selected]`, `[data-disabled]`,
`[data-focus-visible]`. Never compose a state class by hand, and never style
`:hover` where react-aria offers `[data-hovered]` — the latter does not fire on
a touch device that merely scrolled past. A native element react-aria does not
drive — a `<details>` summary, a plain `<a>` — has only `:hover`, which a touch
screen leaves stuck after a tap, so it goes inside `@media (hover: hover)`.

**Read the attribute off the rendered DOM before styling a state**, because it
is not always on the element the interaction is on. `Disclosure` stamps
`data-expanded` on its **root**, never on the trigger inside it, so
`.trigger[data-expanded]` matches nothing and the chevron never turns. A split
primitive is the same trap one level up: `isHovered`, `isPressed` and
`isFocusVisible` belong to `SwitchButtonRenderProps` and not to
`SwitchFieldRenderProps`, so those selectors go on the button. Left on the field
they match nothing, the build stays green, and the control has stopped answering
the pointer.

**A parent's state written `[data-x] &` prefixes the whole nested chain**:
under `.board-track` › `.number` it compiles to `[data-x] .board-track .number`,
an ancestor of the track, and matches nothing — the board's start, finish and
fives went undrawn that way. Write `&:is([data-x] > *)` instead.

Visually hidden text is `accessibility.visually-hidden` from
`@adrienlcp/styles/accessibility`, and the ring is `_focus.sass`'s — neither is
written by hand. **Hidden text is positioned absolutely**, react-aria's
`VisuallyHidden` included, so the element holding it inside a box that scrolls
sideways is `position: relative`: otherwise it lays out against the page, past
the scroller's clip and `#root`'s, and widens the document to where it sits —
the score track's "(you)" at the far end of 24 seats took a 320px console to
795px wide. A ring drawn on a descendant of the focused element passes it
as `$on` — the switch rings its track with `@include focus.ring('.track')` —
and a box around a field takes `focus.ring-within`. Every focusable rings by
default: `globals.sass` includes `focus.ring-focusables` once in `@layer base`,
so a component includes `focus.ring` only where its ring differs or where the
focused element is not one that list matches — a `Radio`'s label over its
hidden input, a slider's thumb — and a ring
closer than the configured offset passes `$offset` rather than an
`outline-offset` written after the include.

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
