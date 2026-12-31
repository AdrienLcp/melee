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
stays in step at one root size only. A travel written by hand takes
`piece.keeps-pointer` with it, and says how far in `--reach-end` (a lift) and
`--reach-start` (a press), `--reach-rim` being the contour: without it the edge the box leaves no longer clicks.
Such a piece never hides its own overflow, which would clip that reach. A small piece — a chip, a tile, a mark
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

## A state change moves, both ways

Every change a user can see travels from one state to the other and back; an
abrupt swap is a defect like a wrong colour. The recipes are in
[`docs/sass-reference.md`](../../docs/sass-reference.md), under this heading:

- A mark or block a state shows **stays mounted and its attribute opens it**
  (`mark.pops-in-line`, `fold.opens-in-column` with `inert` while closed, in a
  flex column, never a grid). A refusal is `RefusalNote`.
- The room it takes moves with it; a piece a snapshot adds to a line is
  `LeavesInPlace`.
- A block laid over the page is positioned, never left in its flow.
- Leaving is arriving played backwards, each direction written in the state it
  ends on.
- What leaves the tree plays its exit first: `[data-exiting]`, a state ended on
  `animationend`, `replaceScreen` for a whole stage.

## Traps that build green

Open the section of [`docs/sass-reference.md`](../../docs/sass-reference.md)
before working on one of these:

- **A size container has no size of its own**: its parent hands it a definite
  box. A grid item that is a grid names its columns (`minmax(0, 1fr)`), and a
  container another rule queries is named. Queries are in `rem`, on the
  container, never the viewport (_A component answers its container_).
- Narrow text takes `hyphens: auto`; `overflow-wrap: anywhere` is only a net
  under it (same section).
- A keyframe two surfaces share lives in `globals.sass`: named from a
  stylesheet the page never loaded, it runs nothing. An animated element a
  container query hides takes `visibility`, not `display: none`, and a row
  React moves plays its CSS animations again (_A keyframe two surfaces share_).
- `calc()` around a `var()` in a keyframe is never interpolated (_A keyframe
  substitutes a custom property_).
- `:root:has(…)` is never followed by a combinator: set a custom property on
  the root instead (_A `:has()` on the root_).
- A page held to the window that scrolls inside itself gives the scrollbar
  gutter back; a scroller is styled with `scrollbar.bar` (_What `globals.sass`
  sets_).
- A new surface showing the room code opts back in with `user-select: text`
  (_What the reset owns_).
- One line in a box is centred with `text-box` through `_text-box.sass`
  (_Single-line text in a box_).

## The page runs edge to edge

`index.html` declares `viewport-fit=cover`, and every surface that reaches an
edge pads by the larger of its own space and the inset, never the sum:
the sides pad by `--gutter-left` and `--gutter-right` from `tokens.defaults`,
computed on `:root` from `--gutter` (set there to `--layout-padding`), and
`--layout-padding-block-*` and `--framed-padding-block-*` are `max()` of the
padding and the `--safe-area-*` tokens, which carry the `0px` fallback and read
Android's static bottom inset first. `#root` is not padded, or
every page would pay the inset twice. A raw `env()` is never written.

## Class naming

Semantic names scoped by nesting, not BEM. The root class matches the file name
(`player-page.tsx` → `.player-page`); everything inside takes a plain semantic
name (`.roster`, `.blocker`). Prefer `.join-url` over `.url` — a bare generic
name collides with a shared component's class. **Nothing sits at the layer's
root but the root class**: the home shelf's `.spine` stood beside
`.game-shelf` rather than inside it, and every other `.spine` in the app — the
next-round press's — took its `width: 100%`, its grid and its piece edge, and
spilled over its neighbours on a television.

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
