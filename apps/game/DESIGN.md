---
name: Melee
description: A shelf of party games on one table — every screen is a piece cut from the table's card, inked round its edge, its shadow hard and diagonal.
colors:
  board: "light-dark(oklch(93% 0.028 165), oklch(24% 0.035 290))"
  board-ink: "light-dark(oklch(23% 0.05 290), oklch(95% 0.02 165))"
  board-muted: "light-dark(oklch(42% 0.04 285), oklch(80% 0.03 170))"
  track-a: "light-dark(oklch(99% 0.006 165), oklch(30% 0.04 290))"
  track-b: "light-dark(oklch(88% 0.03 165), oklch(21% 0.03 290))"
  track-five: "light-dark(oklch(81% 0.06 165), oklch(40% 0.06 290))"
  track-ink: "light-dark(oklch(26% 0.05 290), oklch(90% 0.02 165))"
  chipboard: "{colors.board-ink}"
  chipboard-dark: "{colors.board-ink}"
  shadow: "transparent"
  table-ink: "{colors.board-ink}"
  card: "oklch(99% 0.006 165)"
  card-ink: "oklch(23% 0.05 290)"
  card-muted: "oklch(42% 0.04 285)"
  socket: "light-dark(oklch(88% 0.03 165), oklch(20% 0.03 290))"
  socket-line: "light-dark(oklch(50% 0.05 170), oklch(62% 0.05 290))"
  socket-ink: "light-dark(oklch(26% 0.05 290), oklch(92% 0.02 165))"
  tile-ink: "oklch(21% 0.05 290)"
  tile-1: "light-dark(oklch(69% 0.18 33), oklch(66% 0.18 33))"
  tile-2: "light-dark(oklch(85% 0.155 84), oklch(81% 0.155 84))"
  tile-3: "light-dark(oklch(74% 0.13 245), oklch(70% 0.13 245))"
  tile-4: "light-dark(oklch(77% 0.155 148), oklch(73% 0.155 148))"
  tile-mark-1: "oklch(30% 0.12 30)"
  tile-mark-2: "oklch(45% 0.11 75)"
  tile-mark-3: "oklch(40% 0.14 255)"
  tile-mark-4: "oklch(42% 0.12 155)"
  spine-blindtest: "oklch(50% 0.16 345)"
  spine-quiz: "oklch(50% 0.15 262)"
  spine-buzzer: "oklch(48% 0.18 20)"
  spine-reflex: "oklch(82% 0.15 85)"
  spine-slate: "oklch(50% 0.09 185)"
  spine-atlas: "oklch(48% 0.11 140)"
  spine-challenge: "oklch(42% 0.09 52)"
  spine-innerclock: "oklch(44% 0.08 235)"
  spine-matchsticks: "oklch(45% 0.14 305)"
  spine-timeline: "oklch(46% 0.09 100)"
  spine-blacksquare: "oklch(40% 0.12 8)"
  spine-petitbac: "oklch(46% 0.13 285)"
  black-word: "oklch(21% 0.03 255)"
  on-spine: "oklch(99% 0.005 95)"
  on-spine-light: "oklch(20% 0.03 255)"
  pawn-1: "oklch(58% 0.19 28)"
  pawn-2: "oklch(55% 0.15 258)"
  pawn-3: "oklch(84% 0.15 90)"
  pawn-4: "oklch(64% 0.14 152)"
  pawn-5: "oklch(56% 0.16 310)"
  pawn-6: "oklch(74% 0.15 58)"
  pawn-7: "oklch(76% 0.12 355)"
  pawn-8: "oklch(67% 0.1 200)"
  pawn-9: "oklch(86% 0.17 128)"
  pawn-10: "oklch(50% 0.085 55)"
  pawn-11: "oklch(54% 0.22 345)"
  pawn-12: "oklch(80% 0.09 235)"
  party-best-of: "oklch(80% 0.14 22)"
  party-grand-mix: "oklch(86% 0.15 88)"
  party-international: "oklch(82% 0.1 300)"
  party-calm: "oklch(88% 0.07 70)"
  party-first-game: "oklch(85% 0.11 160)"
  party-music: "oklch(81% 0.12 350)"
  party-general-knowledge: "oklch(83% 0.09 240)"
  party-quick: "oklch(83% 0.13 50)"
  party-ink: "oklch(22% 0.035 255)"
  primary: "oklch(69% 0.18 33)"
  primary-edge: "{colors.board-ink}"
  on-primary: "oklch(21% 0.05 290)"
  good: "oklch(74% 0.15 150)"
  good-edge: "oklch(38% 0.1 155)"
  good-soft: "light-dark(oklch(86% 0.09 155), oklch(75% 0.11 155))"
  ticked: "light-dark(oklch(89% 0.055 32), oklch(38% 0.095 28))"
  ticked-ink: "light-dark(oklch(45% 0.17 30), oklch(87% 0.075 35))"
  danger: "oklch(48.3% 0.1958 25.03)"
  danger-ink: "oklch(97.13% 0.014 17.4)"
typography:
  monument:
    fontFamily: "Bricolage Grotesque, Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "clamp(3.5rem, calc(var(--stage-unit) * 17), 15rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "'opsz' 96, stretch 80%"
  billboard:
    fontFamily: "Bricolage Grotesque, Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, calc(var(--stage-unit) * 6), 4.5rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
    fontVariation: "'opsz' 96, stretch 85%"
  title:
    fontFamily: "Bricolage Grotesque, Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, calc(var(--stage-unit) * 3), 1.75rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.005em"
    fontVariation: "stretch 90%"
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "clamp(1rem, calc(var(--stage-unit) * 2), 1.125rem)"
    fontWeight: 400
    lineHeight: 1.45
  caption:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "clamp(0.875rem, calc(var(--stage-unit) * 1.8), 1rem)"
    fontWeight: 500
    lineHeight: 1.35
  label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "clamp(0.875rem, calc(var(--stage-unit) * 1.7), 1rem)"
    fontWeight: 700
    letterSpacing: "0.005em"
  numeric:
    fontFamily: "Bricolage Grotesque, Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontWeight: 800
    fontFeature: "tnum"
rounded:
  s: "0px"
  m: "0px"
  l: "0px"
  full: "999px"
spacing:
  2xs: "0.25rem"
  xs: "0.5rem"
  s: "0.75rem"
  m: "1.25rem"
  l: "2rem"
  xl: "3rem"
  2xl: "4.5rem"
components:
  button-filled:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.title}"
    rounded: "{rounded.m}"
    height: "3.25rem"
    padding: "0 1.25rem"
  button-outlined:
    backgroundColor: "{colors.track-a}"
    textColor: "{colors.board-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.m}"
    height: "3.25rem"
    padding: "0 1.25rem"
  button-disabled:
    backgroundColor: "transparent"
    textColor: "{colors.board-muted}"
    rounded: "{rounded.m}"
  text-field:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.m}"
    height: "3.25rem"
  answer-tile-1:
    backgroundColor: "{colors.tile-1}"
    textColor: "{colors.tile-ink}"
    rounded: "{rounded.m}"
    padding: "0.35em 0.7em"
  question-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-ink}"
    rounded: "{rounded.l}"
  room-code-token:
    backgroundColor: "{colors.tile-2}"
    textColor: "{colors.tile-ink}"
    typography: "{typography.monument}"
    rounded: "{rounded.l}"
  socket:
    backgroundColor: "{colors.socket}"
    rounded: "{rounded.m}"
---

# Design System: Melee

Recorded from the world built in December 2026, over the game box of October,
not from the intention that preceded either. The tokens live in
`src/presentation/styles/_tokens.sass`; where this file and that one disagree,
the code is right and this file is stale.

## Overview

**Creative North Star: "Cut From the Table's Card"**

Melee is a shelf of party games on one table, and every screen is a piece cut
from the table's card: a flat printed face, square corners, a contour in the
ink of whatever it lies on, and a hard shadow of that ink offset down and to
the right. Paper cards for what is read, cut pieces for what is pressed, a
pawn per seat, a spine per game on the shelf. Nothing is an app panel — no
rounded card floating on a blur, no glow, no gradient, no soft shadow. The
table is pale mint by day and deep violet by evening, with hand-drawn doodles
scattered over it; paper stays light when the lights go down.

The world was chosen by Adrien on 2026-12-17 from the neo-brutalist mockups
(_maison_ palette, _gribouillis_ ground); the mockups gave the system, never
the layouts, since the app had moved on since they were drawn. It replaced the
game box of 2026-10-04, whose structure — board, paper, pieces,
sockets, spines, pawns — it keeps whole and redraws. Two looks are ruled out
by `PRODUCT.md`: the party-game app (near-black, one neon accent, glows) and
any period costume.

Density follows the reader. The console is read by a group from up to four
metres, so it carries one idea at a time and lets it grow into the field; a
player's screen is read at forty centimetres in glances, and the round on it
never scrolls.

**Key Characteristics:**

- One flat table colour on every screen at every phase, under a scatter of
  doodles; the phase is said by the ink of the round's own marks — its sand
  and its pips.
- Every piece is inked round its edge and casts a hard shadow on the diagonal,
  in the ink of the ground it lies on; a press sinks into that shadow, a lift
  grows it.
- Information is **printed flat** — a seat's chip, a standing, a count — and
  only what is pressed is a piece: one contour and one shadow per level, so a
  field on a card is a recess pressed into it, never a third frame. Where
  the screen has the height, two stacked pieces stand at least two shadows
  apart and keep their padding whole; a short one still pays the contour out
  of the padding, because every row of a reveal on it comes first. Print that sits straight
  on the felt sits on **plain felt** (`piece.quiet-felt`): the doodles step
  aside under a standing, a podium or a count.
- _Yours_, or won, is a card **pulled forward** — twice its shadow, the piece
  shifted up and left. Unpaid, empty or absent is **dashed**: the same shape,
  unfilled, its contour broken.
- Four answer inks, each with a printed shape, so colour is never the only cue.
- Twelve pawn colours and three heads; the same piece names the same player
  on every screen, and no two seats ever hold the same one.
- Two faces: Bricolage Grotesque condensed for what is printed on the box and
  stamped in capitals on every control, Atkinson Hyperlegible Next for what is
  read and for everything a person typed.
- A question and its four choices never scroll, measured at twenty-three viewports.

## Colors

A cool mint table under warm, saturated printed inks, every value one
`light-dark()` pair read off `color-scheme` (set by
`@adrienlcp/theme-preference/color-scheme.css`).

### Primary

- **Go Coral** (`--primary`, edge `--primary-edge`, label `--on-primary`): the
  one colour that says _go_ — the `filled` button, the player's buzzer. Same
  value in both palettes, its label in the dark table ink; its shadow is the
  ink of the ground like every piece's (`--primary-edge` is `--board-ink`,
  re-pointed at `--card-ink` on paper).

### Secondary

- **The four answer inks** (`--tile-1` coral, `--tile-2` saffron, `--tile-3`
  sky, `--tile-4` leaf), in dealing order, each with its shape mark ink
  (`--tile-mark-1..4`) and one text ink (`--tile-ink`). Saffron `--tile-2` is
  also the room-code token and the slate's _collected_ token — the one saffron
  piece on the board.
- **Spines** (`--spine-blindtest` magenta, `--spine-quiz` indigo,
  `--spine-buzzer` vermilion — deeper and redder than the coral `--primary`
  it once equalled, so the one press that says _go_ is never read as a game's
  box — `--spine-reflex` saffron, `--spine-slate` teal,
  `--spine-atlas` leaf, `--spine-challenge` walnut — the game played at the
  table, off every screen, in the table's own wood, and far enough from magenta
  and indigo that the three never read as one family; `--spine-innerclock`
  dusk — a muted night blue for the game played in silence, dark enough
  beside the light sky tile and grey enough beside the indigo that neither
  reads as its family; `--spine-matchsticks` plum — a matchbox, far enough
  round from indigo and magenta to sit between them; `--spine-timeline`
  bronze — an old atlas's olive-gold, halfway round from walnut to leaf so it
  reads as neither; `--spine-blacksquare` wine — an ink-black spine vanishes on
  the dark board, and every other free hue sits within twenty degrees of a
  neighbour's; `--spine-petitbac` violet — a school ink, the colour of the pen
  the paper game was played with, twenty degrees short of the plum and as far
  again past the quiz's indigo; `--spine-fiveclues` fir — a deep green ten
  points darker than atlas and estimate, which it would otherwise read as,
  on-spine ink 4.5:1 and over, held in `tokens-contrast.test.ts`;
  `--spine-lights` electric violet — measured the farthest in OKLab from
  every other spine (0.116, where two neighbours already stand 0.10 apart),
  where no warm hue clears 0.08 with pale ink on it): each
  game's box colour, on the shelf, the band across a game's lid, the player's
  _up next_ lid. Names print in
  `--on-spine-<game>`: pale `--on-spine` everywhere but reflex, which takes
  the dark `--on-spine-light`. A spine laid as a piece stands on
  `--spine-edge-<game>`, the spine at 62% over black.

### Tertiary

- **Pawns** (`--pawn-1..12`). Twelve because the four added to the original
  eight — lime, brown, magenta, sky — keep the closest pair in OKLab as far
  apart as the eight's closest already was (green / teal, 10.8); a thirteenth
  hue fell under it. Colour-blind simulation already merged pairs among the
  eight (pink / teal under protanopia), so a pawn is never told apart by its
  colour alone: a team is named beside its pawn, and a seat's piece wears a
  **head** beside its colour — round, square or pointed (`PAWN_HEADS`).
  Twelve colours times three heads is thirty-six pieces for at most
  twenty-four seats, so every seat holds a piece nobody else holds and twelve
  are always free to swap into. An arriving seat takes the piece its device
  asks for when it is free, else the colour the fewest seats hold, lowest
  first, in its first free head (`pawnPieceForArrival` in
  `@melee/core/board/pawn-piece`): a table of twelve stands in twelve round
  heads, and the thirteenth seat is the first square one. A team's pawn always
  wears the round head. A pawn's colour is never a ground text is printed on.

- **Party lids** (`--party-best-of` coral, `--party-grand-mix` saffron,
  `--party-international`
  lavender, `--party-calm` sand, `--party-first-game` mint,
  `--party-music` pink, `--party-general-knowledge` sky, `--party-quick`
  peach, all printed in `--party-ink`): each ready-made line-up's lid on the
  front door. Light and chromatic (80–88% lightness), so a lid never reads
  as a game's deep spine, and one value in both palettes because a lid is a
  printed piece. `--party-ink` on each is a text pair in
  `tokens-contrast.test.ts`.

### Neutral

- **Board** (`--board`, `--board-ink`, `--board-muted`): the table, the ground
  of every screen — mint by day, violet by evening, doodled over
  (`/backgrounds/doodles-*.svg`, two tiles at two sizes per scheme). Components read the aliases `--field`, `--ink`, `--ink-muted`, which
  point at the board on `:root` and are re-pointed by a lid or a flip.
- **Printed blues** (`--track-a`, `--track-b`, `--track-five`, `--track-ink`),
  named after the score track they were printed for and kept when it went.
  `--track-a` is the face of an `outlined` button and a roster chip;
  `--track-five` / `--track-ink` are the phase ink at rest.
- **Paper** (`--card`, `--card-ink`, `--card-muted`, `--card-rule` the keyline
  inside a lid): question cards, the QR card, cover mounts, notices, text
  fields. Paper stays light in the dark palette and its ink is one value in
  both. A card's own shadow falls on the table in **`--table-ink`**, which no
  paper re-points, so by evening a light card casts a light shadow; what is
  laid on the paper casts `--card-ink` (`paper-inks`).
- **Chipboard** (`--chipboard`, `--chipboard-dark`): the hard shadow under a
  piece — the ink of the ground it lies on, `--board-ink` on the table and
  `--card-ink` on paper. The name is the die-cut box the table was before.
  **`--shadow-ink`** is `transparent`: the soft `--shadow-*` layers stay in
  the code, named by what a piece is doing, and draw nothing.
- **Selection** (`--selection`): a tint of the track's blue that the board's ink
  reads on, so selected text never shows the browser's own colour.
- **Socket** (`--socket`, `--socket-line` the dashed die-line, `--socket-ink`
  what is printed at the bottom of a recess, such as a marked slate item's
  numeral): the recess a piece sits in when it is absent, spent or disabled.
- **Derived lines**: `--rule` (22% ink into the field) separates regions and
  owes no contrast; `--rule-strong` (60%) is a control's own boundary and owes 3:1
  (WCAG 1.4.11).

### Feedback

- **Good** (`--good`, `--good-edge`, `--good-soft`): a right answer, the
  _revealed_ phase, the payout token.
- **Danger** (`--danger` ground, `--danger-ink` text): always a stamped block,
  never tinted text, so its contrast is fixed in both palettes.
- **Wrong** (`--wrong-ink`): a wrong mark drawn straight on the board, where
  a danger block would be a slab — a timeline's swapped thread. Always drawn
  heavier than its neighbours as well, so the colour is never the only cue.
- **Focus**: no colour of its own. The ring is drawn in `--ink`
  (`_focus.sass`), the one colour guaranteed against whatever ground is current,
  since the phase and the reflex flip repaint the ground under it. Every
  focusable rings by default through `focus.ring-focusables` in `globals.sass`;
  a component includes `focus.ring` only where its ring differs.

### The phase ink

`usePhaseField` stamps `data-phase` on `<html>`; `_tokens.sass` turns it into
`--phase-ink` / `--phase-on-ink`, which the round's own marks read — the
draining sand, the current pip, the hold groove under the console's stage:

| Phase                                                              | `--phase-ink`                      |
| ------------------------------------------------------------------ | ---------------------------------- |
| `lobby`                                                            | `--track-five` — the printed blues |
| `countdown`                                                        | `--spine-reflex` (saffron)         |
| `playing`                                                          | `--spine-quiz` (indigo)            |
| `buzzed`, or `playing` while the slate is marking (`data-marking`) | `--primary` (coral)                |
| `revealed`                                                         | `--good`                           |
| `finished`                                                         | `--track-five`                     |

`data-flipped` (the reflex stimulus, `use-flip-field.ts`) swaps `--field` and
`--ink`: the largest luminance jump either palette holds, at the cost of no new
colour.

**The Board Never Repaints Rule.** The ground is the board at every phase. A
phase changes the marks' ink, never the room's colour; the flip is the only
time the field changes, and it changes by inversion.

**The Printed Piece Rule.** Paper, tiles, spines and pawns are the same in both
palettes (or shift a few points of lightness): a card does not change colour
when the lights go down. Only the board, its printed blues, socket and chipboard follow the
scheme.

**The Shape Beside Ink Rule.** No two things are told apart by hue alone: tiles
carry a shape, a seat carries a name beside its pawn, a state carries a word.

**Contrast, measured.** `tokens-contrast.test.ts` checks every ink on the ground
it is printed on, in both themes: every text pair clears 4.5:1 (worst: the
muted board ink on the dark `--track-a`, 5.93:1) and every shape mark 3:1 (worst
3.37:1, on the dark coral).

## Typography

**Display Font:** Bricolage Grotesque (`--font-display`, width axis 75–100%,
weight 200–800), falling back to Atkinson Hyperlegible Next
**Body Font:** Atkinson Hyperlegible Next (`--font-base`, weight 200–800), then
the system stack

**Character:** Bricolage, condensed, is the lettering printed on the box — a
lid title, a room code, a score, every figure. Atkinson is everything read up
close, chosen for the grandparent at the table. Both are SIL OFL, self-hosted
in `public/fonts`, subset latin / latin-ext, each latin face preloaded at the
default priority by each prerendered page — party Wi-Fi is the reason for all
three — and `font-display: swap`, because a player joins on `/play/…`, which is
the SPA shell: no preload, stylesheets injected by JavaScript, and an
`optional` face there missed its window on every phone for the whole evening. Each face has a fontaine fallback scaled to
its metrics, listing Arial and its metric twins (Liberation Sans, Arimo, Roboto)
so the swap moves no line on Linux or Android either; `font-synthesis: none`
keeps a weight the face lacks from being faked.

### Hierarchy

The mixins live in `src/presentation/styles/_typography.sass`, and they hold
every weight, leading and tracking in the game: a component includes one and
sets at most its own size. Sizes grow with `--stage-unit` (`1vmin`), the one
unit through which the game opts out of sizing on its container: the same page
is read at forty centimetres and at four metres, so a phone upright and a
television lying down both land on something readable, and every clamp has a
rem floor and a ceiling so a projector stops it growing.

**Past a short side of 1080px, `rem` itself grows** (`font-size: max(100%,
100vmin / 67.5)` on `html`): a 4K panel at 100% scaling is a 1080p one with
smaller pixels, read from the same sofa, so it draws exactly the 1080p stage at
twice the size instead of floating 1080p's ceilings in the middle of the wall. A
media query in `rem` still reads the browser's own size; a `px` border does not
grow, which is the one thing a 4K wall draws thinner.

- **`monument`** (800, stretch 80%, `opsz` 96, line-height 0.9): the room code,
  the countdown numeral.
- **`billboard`** (800, stretch 85%, line-height 0.95): a revealed title, the
  name of whoever buzzed, a winner, a notice's title. A line with a French
  grave (`à`) set in it needs line-height 1.2: the accent rises past 0.95.
- **`title`** (700, stretch 90%, line-height 1.05): control labels, roster
  names (in the read face, through `typed`), and every block's ruled heading (`SectionHeading`): _Cette manche_,
  _Classement général_, _Classement final_.
- **`body`** (400, line-height 1.45): the default on `<body>`.
- **`caption`** (500, line-height 1.35): reasons, details, strip segments.
- **`description`** (line-height 1.25, a quarter em above): the line or two
  under a title — a lid's caption, a spine's tagline, a setting's reason, a
  field's hint — tighter than a paragraph on purpose, so the gap to the title
  stays wider than the gap between its own lines. `stylesheets.test.ts` holds
  every `.caption`, `.tagline`, `.hint`, `.pitch`, `.description` and `.blurb`
  class to it, so a detector flagging 1.25 as tight leading is reading a rule,
  not a slip. A paragraph standing on its own keeps a paragraph's leading: a
  game page's pitch, set apart from its headline by the lid's gap, stays at 1.4.
- **`label`** (700, tracked 0.005em, sentence case): form labels, menu items.
  Never tracked capitals — at 12px they are the hardest line on any screen.
- **`numeric`** (Bricolage 800, tabular figures): every score and count, so a
  score going from one digit to two does not jolt the row.
- **`code`** (`--font-code`, the system's fixed-width face, 500, a label's
  size): an address or a command pasted as is, on the assistant page.
  Atkinson draws `--` as one long dash at every weight, which a reader
  retyping `--transport` copies wrong. The one face not self-hosted, because
  nothing is downloaded for it.
- **`typed`** (Atkinson, stretch and optical size reset, the weight left to
  the register around it): **everything a person typed** — a seat's name
  wherever it is printed, a Petit Bac word, a typed answer or guess, a
  slate or think-alike word, black square's typed line, and the text field
  itself. Bricolage draws a capital I and a small l as the same bar and has
  no alternate for either, so _Ilan_ and _llan_ read as one name; a word we
  wrote can be told from its context, a name somebody chose cannot. Atkinson
  serifs its I, tails its l and foots its 1. What we print stays Bricolage —
  titles, the letter tiles, scores, the room code, game names — and a bank
  answer sharing a list with typed ones takes `typed` with them, so one list
  never mixes two faces. A sentence carrying a name marks it
  (`buzz.theyBuzzed`) and only the name changes face. Atkinson is wider than
  condensed Bricolage: a name in a fixed box loses about one character to
  its ellipsis, which is the trade. `aside` is `typed` set regular.

`body`, `caption` and `label` carry a `--stage-unit` term because a player's
column widens from 343 to 828px and the faces above them double over the same
span, so a flat `rem` there is the phone screenshot enlarged that the `screen`
mixin already refuses one level up. Measured on the player's lobby at 1440×900:
`blindtest.name` went 35px → 72 while the French `player.upNext` held 12,
taking a ratio of 2.9 to 6. Their floors are the phone values, so a viewport
whose shorter side is under 750px renders exactly as it did; their ceilings
land between a shorter side of 875 and 900px, where the column stops widening —
the two grow together, and then both stop.

Two trims from `presentation/styles/_text-box.sass`, both guarded by
`@supports (text-box: trim-both cap alphabetic)`: `trimmed-block($padding-block)`
for a painted block of short text (a stamp, a segment, an error), whose padding
grows by what the trim takes so nothing measured against it moves;
`trimmed-figure` for a figure on its own line. A board that sizes its type by
dividing a height by its rows takes a smaller divisor under the same guard —
`--standings-row`, `--tallest-row`, `--board-row` — measured on rendered rows.

**The question** is sized by the square root of its length:
`clamp(var(--text-xs), min(k / sqrt(length), cap × yield), cap)`
(`_question-card.sass`), the caller setting `--question-k`, `--question-cap` and
`--question-yield` so a question yields room to long choices. Answer tiles and
every board fitted to its box size the same way. `--text-xs` is 0.875rem —
14px at the default size, the floor the e2e spec enforces.

**The No Kicker Rule.** No label sits above a heading to frame it. Every kicker
the old world had — _La réponse_, _Tu vas jouer à_, _Tu finis_, _En ce moment
au mur_, the console reveal's title prefix, the reflex time's label — became a
`VisuallyHidden` prefix of the heading it framed, so a screen reader still hears
the sentence and the eye lands on the payload. The final board's _WINNER_ went
outright: the name never needed it.

**The Rubric Exception.** The quiz category stays visible above the question
(`.category`, `order: -1`, `--tile-mark-3` ink, on the question card): it is
content the table reads aloud, not a label restating the heading.

**The Typed Text Wraps Rule.** A nickname, title or search set at `billboard`
or above takes `overflow-wrap: anywhere` inside a parent that will not grow
(`min-width: 0` is half the fix). A fixed-height row ellipsises instead.

## Layout

**One split, at 56.25rem** (900px, `$wide-screen`, from `@adrienlcp/styles/breakpoints`,
forwarded by `_layout.sass` with `wide` and `narrow`). A second width,
`$poster-screen` 75rem (1200px), is where a front door splits into poster and actions
(`poster`, columns 1.35fr / 1fr).

**Three page shapes** (`_layout.sass`, `_framed.sass`):

- **`screen`** — the player's column: 38.75rem (`--column-max-width`), widening
  to 56.25rem past the split, gap `--space-l`. It widens because the type grows
  with `--stage-unit` and the measure has to grow with it.
- **`stage`** — the console and the wall: the whole field to 112.5rem
  (`--stage-max-width`), never centred in a column. Past that the type has
  stopped growing (the root follows the screen's height), so a wider screen
  leaves a band on each side, `--stage-overhang`: the stage does not spread
  into it, and the host's panel and its corner stand in it (_On a desk_), the
  room's invitation in the other one once a round is on (_Room invitation_).
- **`framed.page`** — a screen held to `100dvh` with `overflow: hidden`: the
  player choosing, the seated host choosing, the player's buzzer. A grid of
  chrome / round, and a size container (`choosing`) the round's queries read.
  Upright: four tile rows, 2×2 when the box is ≥560px wide. Lying down
  (`min-aspect-ratio: 13/10`): the chrome and the question card on the left,
  the tiles the whole right column (0.82fr / 1.18fr), the menu moved to the
  line's start. Choices over 60 characters (`data-long-choices`) are four
  full-width rows at every ratio and widen the right column to 1.45fr.

**Padding** is `--layout-padding` (`clamp(1rem, calc(var(--stage-unit) * 4), 3.5rem)`), resolved per
side against the safe-area insets (`--layout-padding-block-start` etc., `max()`
of the two over the `--safe-area-*` tokens of `tokens.defaults`, which carry the
`0px` fallback and read Android's static `safe-area-max-inset-bottom` first).
`#root` is not padded: every surface that reaches an edge pays the inset once,
through these. A framed screen uses the tighter
`--framed-padding-block-*` (`clamp(var(--space-xs), calc(var(--stage-unit) * 2), 1rem)`).

**Console stages are size containers.** Above the split each console stage
(playing, reveal, countdown, floor, final, slate, reflex) is a three-row grid —
header, stage, footer — whose stage is a size container, and every list divides
its own box by its rows. Under 576px of height the header goes; under 352px the
answered pawns go too. Past about fourteen players a list scrolls in its own
box, never the page — teams' trays and the track's steps too, which no row
count divides.

**The map's reveal keeps a floor on the console**, the wall's excepted:
`min(max(50cqi, 16rem), 80cqi, 42cqh)` — never flatter than the world (2:1; a
flatter frame draws ocean beside it), 16rem where that stays under 5:4, never
past 42% of the stage. What the table said gives way first, in whole chips;
under a 30rem stage the podium stands down to its winner, and under 23rem the
zoom presses lie in a row. Beside a wall the round's card grows for the map to
what the screen has above the next round's press (`--podium-atlas-height`).
Measured 2026-11-01, 24 long names in French: 783×325 at 1920×1080 with no wall
(was 783×208) and 840×313 beside one (was 840×128, over the podium); 422×139
at 1280×720 (was 0); 343×189 at 390×844, over a podium it used to cover.

**Grids are dealt, not guessed.** `useFittedGrid` (`helpers/fitted-grid.ts`)
tries every column count against the board's own box and pays for its rows; a
square root of area per cell picked grids that ran a row past the box. Rosters
use `seat-grid` (one, two, then three columns at 22rem / 30rem of container),
with an `EmptySockets` socket for every pawn still in the box. Result chips are
dealt down then across in one to three columns (`dealtRows`).

**Strips choose one shape.** `SegmentedControl` and `ToggleGroup` share the
`strip` mixin: one row or one column (`stacks-below($width)`), or an even grid
(`tiles-below($width, $columns)`), never a ragged wrap — chosen by a container
query, because the same control is drawn in boxes the viewport cannot tell
apart. `$width` is measured in the longer locale and given in `rem`. The round
count's row is 290px in French with its six stamps and about 326px with a
seventh (a count off the steps, twelve for three games), so it stacks below
18.5rem and 21rem. The blind test's _where the tracks come from_ is 489px in
French and stacks below 31rem; its strands are 507px with all three ticked,
checks included, and stack below 34rem. _Chanson française_ ticked wraps to two
lines in the genres' two-column step, a 163px cell: accepted, the genre grid
letting a cell's label wrap (`white-space: normal`) where a strip's row does not.

**A strip holding one answer moves its piece.** The chosen stamp of a
`SegmentedControl`, or of a `ToggleGroup` in `single` mode, is one piece
(`SelectionIndicator`, inside the chosen stamp) that Motion's shared layout
carries to the next choice on the `glide` spring, the stamp's ink turning over
the same stretch — a press, or the server echoing another console's change. A
second press mid-travel bends the path instead of restarting it. Only a new
choice glides: a strip changing shape under its container query, its first
placement and a choice made where there was none are set down in place. A
strip holding several has no piece at all: each ticked stamp is inked where it
lies (_Strips_, below), so nothing travels where nothing left.

**The stake step.** A `staked` round puts three presses in the choices' box
before any candidate: _Deux propositions_, _Quatre propositions_, _On tape_,
least help first — the names of the modes they play, so _Au choix_ reads as
picking one — each a piece carrying its mark, its name and its worth in figures — cash on
the saffron tile, the one who dared. Three rows at every shape, and the duo's
two tiles two rows: abreast on a desktop, each was a tall column of paper
around two words. The press taken, the three shrink where
they stand and the two tiles, the four or the one-try field rise into the
same cell half a beat later, so nothing beside them moves. A stake is drawn
everywhere else as **its mark**, never a word: two shapes for the duo, the
four for the square, an empty field for cash (`StakeMark`) — stamped at the
foot of a seat's pawn on the wall and the console as it is taken, and beside
the figure on each row of _This round_.

**The No-Scroll Rule.** A question and its four choices never scroll.
`e2e/choice-fits.spec.ts` stubs the socket and measures twenty-three viewports —
320×568, 360×640, 390×844, 430×932, 568×320, 667×375, 812×375, 768×1024,
1024×768, 900×900, 1280×720, 1440×900, 1920×1080, 2560×1080, 3440×1440,
1080×1920, and folding phones, near square or short and wide (382×580,
594×368, 385×571, 669×867, 951×585, 840×345, 859×840) — across a player, a seated host and the room (which also takes
3840×2160 and 2160×3840, a 4K panel either way up), over the bank's worst
rows (the 192-char prompt, the 158-char choice, the most choice text, a long
prompt over long choices): no document overflow, every tile and the card in
the viewport, no word spilling its box, no pawn, press or menu laid over a tile, nothing
under 14px. The same spec
holds the console's reveal, countdown, floor, final board, slate and reflex,
and every player screen, across all of them as well — a console held in a
hand included. The wall itself is opened on its lobby, a round, a team's turn,
the map's round and the final board over a track, at every one of those whose
short side is 720px or more — a wall is a television or a tablet hung up, never
a hand — and a `[scale]` test holds 4K to exactly twice 1080p. A word's slack
past its box is a twentieth of its size rather than a pixel, because a line set
tighter than the face's ascent reaches past it by a sliver that grows with the
type. Any change to a round screen is checked against it.

**Candidates with no question fill the box too.** The blind test's four
once stood as tall as their two lines and sat centred, which left two fifths
of a 390×844 phone empty, and lying down they kept the right column beside an
empty one. They fill now, four rows upright and two by two from 35rem wide,
capped where filling turns into posters: two abreast a tile is no taller than
it is wide (`--square-tile`), and the four no wider than
`--column-wide-max-width`. At 768×1024 that leaves 100px above and below a
square block; at 1440×900 and 1920×1080 a 900px block, two by two, full
height. Lying down the page keeps one column, the chrome over the tiles.

**A keyboard is half the screen.** Chrome and Firefox on Android shrink the
layout viewport under it because `index.html` asks for
`interactive-widget=resizes-content`, so `dvh` follows the keys. Safari on iOS
lays the keys over a page that keeps its height: there the shell publishes
`visualViewport.height` (times its scale, so a pinch is not a keyboard) as
`--visual-viewport-height`, and every screen held to the viewport takes
`--shown-height`, the smaller of the two. That alone broke it: the engine pans
the shown band down a page that cannot scroll until the field clears the keys,
and the page then shrank to the top of the screen, out from under the band — a
black square's field sat 16px above what the screen showed. So the shell also
moves `#root` down by `visualViewport.offsetTop` (`--visual-viewport-pan`)
while the page is no taller than the screen, and opens the rules a short
screen opens (`layout.shown-height-below`) off the shown height, since a media
query reads the layout viewport the keys never touch. The shrink and the move
are one decision: a page held to the band's height but left at the top of the
screen while the band is panned down is drawn wholly above what the screen
shows — every piece gone, a blank board: the symptom a phone reported on Petit
Bac, whose low lines are panned to furthest. So the viewport is
read again a little after each of its events (WebKit reads its pan as 0 inside
the event, and every engine pans again once the page moves under the field),
and a page the band cannot hold keeps its whole height, where the browser's own
scroll keeps the field. That scroll moves nothing stuck to the foot of the
screen, which is where the keys are: the shell publishes what they hide there
as `--keyboard-cover`, and the lobby's ready band — the one stuck piece
holding a field, a guest's name — takes it as its `inset-block-end`, so it
stands on the keys wherever the band is panned. A field's round is a size container
and its form another, so what gives way is decided by the box the question
leaves the form, never by the device: the hint and the count, then the press's
height, then the press beside the field, then the label into the field. A
seated console standing upright also lets its tab bar, its reveal press and
Petit Bac's host stop wait while its own field is focused: at 320×284 the stop
left the sheet's list 55px, less than the line being typed. That line is
scrolled back into the list whole, its category with it. A phone resizing
the page under its keyboard is wider than 13 to 10 at 390×300 and still
upright, so lying down also asks for `layout.$phone-upright-width` (28rem):
the ratio alone laid Petit Bac's sheet in two columns of five-letter fields
and pushed the console's tab bar into a rail beside a 24px field. The spec
holds the question, the field and the press in view at 320×284, 360×320,
360×400, 390×300, 390×422 and 390×450, with the field focused before the
screen shrinks as a tap does and after it, and again under a 336px keyboard
laid over a 390×664 page that keeps its height.

Nothing of the round sits under the corner menu with a keyboard up, its
paper included: the menu's line goes to the table or to a piece of its own.
Petit Bac's sheet ran its card on under the menu with the clock squeezed
beside it, and a seated console's question card did the same. Where 24rem is
shown, which a 390×422 keyboard leaves and a 390×300 one does not, the player
keeps the round's line beside the menu and the sheet its whole head, and the
console's card starts under the menu with its sand across it — a line of
the list traded for a clock read at its length. Under 24rem the letter and the clock
leave the sheet for a strip of paper on the menu's line, as tall as the menu
(the letter drawn to that height) and stopping short of it, and the list
takes a card of its own (`petit-bac-head.on-the-menu-line`). The strip's sand
runs two thirds of its length on the sheet; its seconds keep their size.
A place to name on a short upright console sends its sand to the same strip:
the map is the question, and a line of sand across its card left the map
92px tall at 320×568, under the 104px its zoom column takes. On the strip the
map is 113px.

A card beside the menu stands on its line or clears it, never a few pixels
under its top: a seated console's strip stood 12px under the trigger at
320×284, 360×320 and 390×300, pushed by the empty row the score track keeps
over a seat's sheet, whose gap the sheet's margin now hands back. A rule the
keyboard opens on the console keys on the shown height, not the window's: under
a keyboard laid over a 390×664 page, the seated console kept its header and
drew its sheet as a 24px sliver beside the round's index. The nickname form
under 30rem shown starts its card under the menu's line, its block padding cut
to `--space-m`, its gaps to `--space-s` and its press to the control height
(323px of card to 251px): centred on what a 336px keyboard left, its corner
and the end of the question sat under the menu.

An Android app hosting the page in a WebView may resize it (the layout follows,
as in Chrome) or, targeting Android 15 without handling the keyboard's insets,
lay the keys over it and tell the page nothing at all — no viewport moves, and
no page can answer that.

### The console held in a hand

Below the split the console's stages are drawn to fit the screen like the
round in play, nothing behind a gesture. The page may still scroll
(`screen-roles`), but what the room reads — the podium, the head of the
standings, the next-round press — sits in the first viewport. The page is a grid of header,
score track, stage and footer (`host-console-page.sass`); under 576px of
height the header goes and the track keeps the menu's corner clear
(`--menu-inset`). Lying down (`aspect-ratio >= 13/10`) the track heads the
stage's column, as wide as its pieces, and the presses take a column of their
own beside it under the menu: on a phone, Ready stands over the next-round
press, each the column's width and a control's height. Upright they share
one line in halves. The countdown, the
floor and the reflex race keep their footer under the stage at every ratio.

- **The score track** (`ScoreTrack`) stands in for the ruled standings: one
  flat cell per seat on `--track-a`, ruled round its edge, the pawn and the
  score in display type and no name — cut to three letters at a full table
  it named nobody, so it is read out and the pawn names the seat (a team's
  piece prints its name); ranked, the own seat in the keyline, a gone seat
  dashed. Cells keep their width and start the line rather than stretch
  across it. A piece is as wide as the longest figure needs
  (`--figure-length`), so a table scoring in thousands deals over two rows. On
  the slate it carries each sheet's `n/26` over a groove inked as far as it is
  filled, in seat order.
- **The reveal** opens the round's block under the answer with its ruled
  heading, the seated host's own line (pawn, _Toi_, `+35`, _3e de la manche_)
  at the rule's end so it costs no row; the heading sits a `--space-2xs` over
  the podium, and the note gives way first on a short stage (two lines under
  a 30rem stage, one under 22rem); a phone under 45rem drops the heading over
  the reflex race's order, which needs every row. It folds what the table said
  to one chip per distinct answer (`.tally`), the right one on `--good-soft`
  with a check, each with the pawns of who said it; the note is clamped to
  three lines, two under 576px.
- **The slate** deals its items as a fitted grid down to 2rem pieces, which
  drop their words for `n/8` and the numeral under 5.5rem; the marking prints
  each answer on one line with its pawns.
- **The final board** keeps the ruled standings while its box is 26rem tall
  and takes the track under that — but a seat-by-seat board, its height spent
  on the steps, draws neither, the console's roster ranking the rest; a team
  evening drops its best seats' steps there, which pushed the board over the
  replay press — skipped by `content-visibility`, never `display: none`,
  which Chromium applied for a style pass on a 875px wall and restarted the
  pawns' entrance six times a second. Under 20rem the titles under the cards and
  the legend naming their marks go the same way.
- **The hold strip** is not drawn; the panel's table tab carries it, and the
  games tab the slate's key and item names while the sheets are open.

### The setup

The host's controls live in one panel the room never sees (`HostPanel`,
direction D of `.impeccable/directions/host-panel/`, local, approved
2026-10-24). Four tabs, each a `TabPanel` of `setup-tabs.tsx`: **Games** (the
lobby's shelf and, while one game is planned, its scoring line, then the planned games, each
opening its own page in the tab's place — hoisted above the shelf once two
are ticked, under a heading carrying the round count, each row's number
printed in its spine band and the rounds drawn at random one socket row of
the list; no _First_ stamp, because the number says it), **Table** (the teams, the board,
the judge and the round count), **Room** (the room drawn from above, then the hold
and the countdown) and **Players** (the roster with its ✕).

A seat of the Players tab is one line at every width — rank, pawn, name,
then one control: the ✕ in the lobby, and once the game runs the seat's
standing as an outlined pill (figure and chevron, 2.75rem) opening a
leaflet of its name, the points pad and _Retirer de la table_ (never on the
console's own seat). The pad (`PointsPad`) holds `−1` and `+1` either side of
the standing, which stay open to be pressed again, then a field typed on its
own keys or a computer's, sent by _Enlever_ or _Ajouter_, which close it. It
counts in points, or in cases on a track, and never types past the track's
length. On a phone held sideways its keys stand beside the rest. The two trade places on `fold.opens-in-line`'s `$trades-places`:
opened and folded on the same curve, the name between them keeps its width
(199px at 390px, 24 seats), where the ✕ fading before its room closed
squeezed every name to an ellipsis for 200ms. A room of teams keeps a plain
figure and the ✕: the pills are the teams', on rows of their own under the
seats, and open the same pad.

The Room tab draws the room as a selector, one `ToggleButtonGroup` of three
shapes: the room's screen on top (dashed while none is paired), the table in
the middle with the other seats' pawns round its rim (drawn, not pressable),
and the host's side under it — _Your seat_ and _This screen_, marked _Here_.
A pick rings the face in `--primary` and underlines the name, no box; what it
does opens in a well under the drawing: pairing a screen by its code or
letting it go, the seat's form, this screen's volume. The hand-over stays the
menu's folded `HandOverDoor` there too, never an open square — this tab is
often open on the screen the whole room faces, and the square hands the table
to whoever scans it. The phase's presses are never in it: they stay in `HostActions` under
the stage, so a folded panel or another tab never hides what the room waits on.

- **Saved line-ups** (_Parties enregistrées_) are one more row under the planned games, the same
  ruled box as the add row, opening a page in the tab's place: the naming
  field with its press under it at the panel's width (the seat's form), then
  a ruled list whose row is the evening's entries as a line of spine ticks,
  its name and a caption of its games and length, a ✕ beside it. Once one was
  run or kept, the page opens on its name in a strong caption over an outlined
  _Save over it_, the name kept out of the press because forty characters do
  not fit the display face.
- **Ready-made line-ups** (_Des parties toutes prêtes_) lead the games tab
  while nothing is chosen: the home page's own lids (`PartyRack`, `PartyLid`),
  as buttons and without the compose box, whose cell the last lid takes. The
  games a line-up holds are listed once it is on the table, never on its lid.
  Then _One game at a time_ in the heading face over the prompt and the shelf,
  which ends on the games the host judges, under a line saying the host sits
  them out. A
  lid runs exactly as a saved line-up is run. Once one is on the table — from
  a lid, or from a home page box on the console's first lobby frame — a ruled
  note above the planned games names it beside an underlined _Change_, which
  takes the line-up off and puts the choice back. The note goes once a game
  is added or taken out (`isOnReadyMade`); retuning one keeps it.
- **The draw** (_Au hasard_) is the socket row under the planned games,
  pressed like the add row: a page in the tab's place under a lid edged in
  `--socket-line` (no game owns it), then a ruled list of every entry whose
  game may be drawn. A planned one carries a _Drawn_ switch and sinks into the
  socket when it is off; one in the draw alone says so in its caption and
  carries a ✕; the last row adds a game to the draw from the shelf, which then
  lists only the games a draw may land on. While every entry holds a planned
  round, _Then_ sits on the socket above it: a strip choosing the draw or the
  order again (_From the top_), and choosing the order folds the draw's row
  away — it fades, then its track closes — and opens it again the way it left.
- **On a desk** (`layout.desk`, 80rem) the panel is behind a press of its own
  in the corner, _Settings_, before the menu's trigger (_App menu and
  connection_). It is one piece of paper, `--host-panel-width` (25rem,
  `box-lid.paper`, `--radius-l`, a hairline and a chipboard edge), scrolling
  inside itself. The tabs run across its top, the chosen one in `--well` with
  a chipboard edge; the players' tab carries the head count. Beside them, two
  tools: the pin and the cross. A machine that never chose finds it as the
  room needs it on the first view: open on the games where the table waits
  for one, put away where the game is already set. A panel the lobby left
  open goes as the game starts, unless pinned, and a table sent back to
  choose its game (_Change game_) finds it open on the games again, grown
  out of its press as the lobby makes room. It stands one of two ways:
  - **Over the stage**, in play: a sheet hung under its press on
    `--shadow-overlay`, from under the corner down to the phase's presses,
    which it never covers (`--presses-height`, published by
    `console-footer`). Nothing under it moves or reflows. The press, the
    cross, Escape, a press on the stage and the menu opening each put it
    away.
  - **Beside the stage**, before the game starts and wherever the host pinned
    it: the stage gives it its width and a gap, and it rests on
    `--shadow-card` down to the page's foot. The pin is offered from the
    first round on, and remembered on the machine (`melee:panel-folded`).

  Past the stage's cap the panel and the corner over it stand in the band
  the screen leaves beside the stage, out by the panel's width and its gap
  at most (`--app-menu-outreach`, `--panel-outside`), and the stage gives
  the panel only what that band cannot hold: at 3440×1440, 56px where it
  gave 576px, and 372px for 432px at 1920×1080. A panel over the stage then
  covers that much less of it, and the headers keep clear of only the part
  of the corner still on the stage (`--menu-width`, `--menu-inset`). No
  breakpoint: one length, so 1440px is as it was. Where the corner goes to
  the start — a ballot of seats — the two stand in the other band, mirrored:
  the corner then sits over the invitation that band holds in play, and the
  panel opened there covers it as it covers the stage.
  The seated host's tiles are no desk: their menu, alone, stays on the stage,
  since a lone press left in the true corner of a 21:9 screen sits hundreds
  of pixels clear of everything it is chrome for.

- **Below it** the tabs are a bar along the foot, `--panel-bar-height`
  (3.625rem, the measured bar: a tab at the touch target, its glyph at
  `--text-s` over a `--text-3xs` label) on `--track-b`, with a fifth tab
  first, **Play** — the stage and its presses. On a screen lying down the same
  bar runs down the right edge, `--panel-bar-width` (4rem, the widest label
  with no inline padding). Every rem of either is taken from the stage: at
  4.5rem the slate's board of 26 items fell under its floor at 320×568. A tab
  replaces the whole screen, native-style; nothing slides in over the stage.
  The stage's page pays for the bar in its `--layout-padding-block-end` (its
  right gutter, lying down), and the lobby's sticky launch stands on it. A
  console opened with no game chosen starts on Games. The seated host's four
  tiles are their own screen with no bar, so a question and its choices never
  scroll; the unseated console's four tiles, lying down, drop the side bar
  until the round ends (`data-stage-full`), because the column it takes is
  the one the longest choice wraps into — 568×320 ran 14px off the screen.
- **The board** is one strip on the Table tab, _Board_: _Points · 10 · 40 ·
  70 · 100_, the unit (_squares_) a `mark` under each number, the hint under
  the strip saying who walks a pawn. Measured over 2 000 simulated evenings a
  length, seats right seven times in ten, catch-up off, at 2 to 24 seats: a
  track of 10
  ends in 3 or 4 rounds, 40 in 15 or 16, 70 in 27 or 28, 100 in 39 to 41 — a
  quick game, the evening the room opens on (`DEFAULT_BOARD_LENGTH`), a long
  one and a marathon; 70 sits midway where 60 sat a third of the way. **The
  strip stays live once the game is under way**: a stamp is struck out
  (`data-disabled`) while what it asks is closed — every length a pawn
  already stands on or past, and the other way to play while a round is in
  play — and the final board says in one line what the game was played for.
  No sentence says why: the
  panel's line _changes apply to the next round_ is already there, and a
  struck length is under the leader's case on every screen. A track laid or
  taken up at a reveal comes in from the stage's edges as it does in the
  lobby, the standings come up anew (`swap-in`, keyed on the board's kind)
  and a phone's own standings cross-fade to the race's strip
  (`useCrossFadeOnReshape`). A long track closes into the loop round the
  whole stage
  on its own. With the unit beside each number four stamps ran 26.65rem in
  English, past the panel's 22.5rem; marked, the five run 23.5rem in one row
  in English, the widest (21.5rem in French, 22rem in Portuguese), so below
  24rem _Points_ takes a row of its own over the four lengths — two by two
  under 18.75rem, where four abreast ran _100 squares_ past a 320px phone's
  panel — rather than leaving _100_ alone on a second row: the two
  ways to play, then how far. _None_ stands as tall as a
  marked stamp, its word centred in it (`align-content: center` on every
  segment). A track laid at another length (a stored 20 or 60) joins the
  strip in its order rather than falling off it, and that strip of six,
  which tiles no way, wraps. Once a track is laid, its rules — how the pawns move, the
  help for whoever is last — open in a `--well` recess under the strip. A
  switch with the length behind it hid the one setting a host looks for.
- **The lobby's board preview is the track alone**: every pawn on the
  start, where the whole track does not already run round the page, and
  nothing where no board is laid. No label, no length, no _Change_: the strip
  says a board is laid, and it is changed on the Table tab like every other
  setting.
- **Past the lobby** the teams and the board, which the server no longer lets
  change, are one ruled line (_No teams · No board_, _Settled for this game_)
  rather than controls drawn dead. Under a round in play, Table and
  Room say the changes apply from the next round; the seat waits for the
  round to end, since taking it reopens the socket.

### The composer (`ComposeEveningPage`, `/host/compose`)

An evening composed before any table exists, on one paper ticket. On a phone
it is that ticket and nothing else: the cards in a column, each folding its
own settings open under it, the table's settings folded under the cards, the
foot's three presses under a centred count of games and rounds.

Past `$wide-screen` the ticket is the page (asked 2026-12-14: the 56rem
ticket left half a 1920 screen empty and opened every card as an accordion
that pushed the list). No board around it, no spine band down its edge, no
paper edge: the list already shows every game's colour.

- **Columns**, separated by the ticket's dashed perforation: the name and the
  cards down the start (22–28rem), the chosen card's settings in the middle,
  each scrolling on its own, the foot across the bottom. The middle's content
  is held to 72rem so a strip is still read along on an ultrawide, and it only
  ever scrolls down: its one grid column is `minmax(0, 1fr)`, since an auto
  column grew to the 72rem measure and scrolled the panel sideways.
- **A card is chosen, never unfolded**: a press shows it in the middle, a
  ring of ink round the card says which, and the chevron goes. Something is
  always shown — the card chosen, else the first; with no card, the evenings
  to start from, without the _or_ leading back to the add press beside.
- **The table's settings**: past `layout.broad` (100rem) a third column down
  the end, on `--card-well`, always open. Under it, a row of its own above the
  cards, with the summary the phone's fold shows, chosen like a card.
- **The change in the middle** is a layout move with only the middle named
  (`compose-middle`): the one going fades on `fast`, the one coming rises on
  `base`. The ticket's own `compose` name is dropped for it and the page's old
  picture hidden — a picture over the whole page hid the corner's menu for
  the move's length, and the old picture lifting off showed the ring on the
  card left.

### Measured traps

- On the podium (a wall connected) the round on now is a paper card read at
  arm's length: `--stage-unit` is `0.6vmin` inside it and the card is
  `clamp(24rem, 100dvh - 16rem, 34rem)` tall, so the running order shows under
  it at 1440×900. At `1vmin` and the column's height, the buzzer's pawn and
  the verdicts were drawn for four metres. The `--space-stage-*` role tokens
  are redeclared there, because they freeze on `:root`.
- The corner Menu is fixed, so anything held at the top of a scrolling page
  runs under it: the player's own standings row, sticky at that edge, hid
  the Menu whole until it stopped at `--layout-padding-block-start` plus a
  control's height. On a console lying down under 30rem tall, the verdict's
  answer card started under the Menu too; the answer goes under the
  buzzer's name there, and the four verdicts take the other side, padded
  down by a control's height.
- A podium column is `position: relative`: react-aria's visually hidden
  inputs inside it otherwise took the viewport as containing block, grew
  `html` to 1347px at 900, and focusing one scrolled the bar under the menu.

- The console's phase rules (`.host-console-page:has(> .stage.…)`) set the
  page's `display` at a weight no single class outranks, so the narrow panel
  hides the stage behind a tab by its id (`#main`).
- `.countdown` is the countdown token's class wherever it is drawn: a strip
  named that inside the panel came out as a 400px disc. The strip is
  `.countdown-choice`.
- A `position: fixed` element inside a page is fixed to the page, not the
  viewport: the entrance animation leaves a `transform`. Anything fixed renders
  beside `<main>`.
- `height` on the console's `<main>` does nothing: it is a `flex: 1` item of
  the app shell, and that is what holds it to the viewport.
- A folded `Disclosure` keeps its contents laid out under
  `content-visibility: hidden`; an overflow scan skips what
  `checkVisibility()` says nobody can see.
- A size container with `flex: 1` answers its queries against a zero-height box
  in Chromium. Use `flex: none` and an explicit height.
- A size container whose height a `min-content` grid row decides answers its
  queries against an earlier, shorter pass: the reveal's map at 229px matched
  `height < 152px`. Query a box the page sizes instead — the stage.
- A framed screen must not run the page entrance: its leftover `translateY` is
  a 1px scroll.
- An `auto` track centred by `justify-content` inside a size container is sized
  to its content, which is nothing: the reflex board was drawn 0px wide. The
  spec now fails a row whose contents run past its sides.
- `scrollWidth` never rises for text overflowing an `overflow: visible` box; a
  spill check must read the text element (`.nickname`) as well as its row.
- A framed page decides it is lying down by `framed.lying-down`, never a bare
  `aspect-ratio` media query: in the podium the window lies down while the
  card in its middle column stands up (1024 and 1440 both), and the tiles ran
  under the chrome. The podium wraps the seated round in `.framed-box`, a size
  container the mixin queries instead.

## Elevation & Depth

Depth is flat and graphic: a piece is printed on the table with its shadow
beside it. The shadow is **hard** — no blur, no spread — offset down and to
the right by the same distance, in the ink of the ground the piece lies on.
Nothing floats, nothing glows, and no soft layer grounds anything any more.

### A raised edge means a press

Only a press is a piece. What informs — a seat's chip, a team's tray, a tally
row, a readout beside a stepper, a duel or turn badge — is **flat**: its fill,
its contour, and where it is the reader's own, a bold keyline, with no shadow
and no lift. A printed card is the other quiet thing, never pressed. The one
chip on the lobby's roster that has the shadow is the reader's own, because it
opens their seat's sheet (`piece.own-seat-piece`), which is also why it leads
the list. A real button that looks flat by mistake is a bug the other way.

### Shadow Vocabulary

The shadow's offset is `--edge` (0.25rem on a piece, 0.375rem on a card,
`--edge-small`, 0.1875rem, on a piece the size of a chip or a tile —
`piece.small-edge` — because a full edge under a small piece outweighs what
it holds, and the big buzzer's is a fortieth of its diameter), and
every move reads it twice — the shadow's offset and the travel — so the two
stay in step at any root size: lifted, the shadow grows by three quarters of
itself as the piece rises up and left as much; pressed, the piece sinks three
quarters of the way into it and a quarter stays showing.

- **Piece at rest** (`border: var(--stroke-bold) solid var(--ink)`,
  `var(--edge) var(--edge) 0 0 var(--chipboard)`): every cut piece (`piece`).
- **Piece lifted** (shadow × 1.75, `translate(-0.75 edge, -0.75 edge)`): hover,
  fine pointers only (`pressable`).
- **Piece pressed** (shadow × 0.25, `translate(0.75 edge, 0.75 edge)`).
- **Card** (`border: var(--stroke-bold) solid var(--card-ink)`,
  `var(--edge) var(--edge) 0 0 var(--table-ink)`): paper, never pressed
  (`card`).
- **Card pulled forward** (shadow × 2 in `--table-ink`, the card shifted one
  edge up and left — `card-pulled`): _yours_ or won — the seat's own row, the
  pair turned, the winning reveal row, the chosen lid.
- **Coral piece**: the `filled` button and the buzzer, the same hard shadow in
  `--primary-edge` (the ground's ink). The buzzer is round, ringed in `--ink`
  with its keyline printed a margin in.
- **Inked chip** (`inset 0 0 0 var(--stroke-thin) <ink>` before the shadow):
  a piece drawn by a box-shadow rather than a border — a letter cell, a number
  tile, a puzzle brick, a mark on a board — carries its contour as an inset
  ring so its size does not move.
- **Dashed** (`var(--stroke-thin) dashed <ink>` as an outline at
  `-stroke` offset, or the border itself dashed, no shadow, no fill): unpaid,
  empty, refused or absent — a seat the round paid nothing, a blank Petit Bac
  cell, a false start, the voter's own seat on a ballot.
- **Recess** (`var(--shadow-recess-shallow)` to `var(--shadow-recess)`, an
  inset socket-coloured offset, with `inset 0 0 0 2px var(--socket-line)` or a
  2px dashed outline in it): a socket, a disabled control, a dead buzzer; a
  paper text field takes the `--shadow-field` well.
- **Put out** (`control.put-out`: the piece's own edge, solid in
  `--rule-strong`, on a `--well` fill, no shadow): a press that is there
  before it can act, on a screen that draws empty seats — the lobby's
  _À table !_, _Jouer_ and _Prendre place_, a guest's _OK_.
  Dashes there would read as one more seat nobody has taken.
- **Overlay** and **Sheet**: the menu's popover and the same leaflet below the
  split are cards like any other, over `--scrim` for the sheet.
- **Keyline** (`inset 0 0 0 3px var(--ink)`): _this one is yours_ where a piece
  cannot be pulled — the own seat chip, the line in hand, a selected strip
  segment while disabled.

**The Ruled, Never Dimmed Rule.** A state never lowers opacity. Disabled is
the empty socket, its label at full text contrast; a gone seat is muted ink plus
its `AwayMark` tag; a spent tile is a socket.

## Shapes

- **Radii**: none. `--radius-xs` to `--radius-l` are all `0px`, kept as names
  so a component still says which family it belongs to; `--radius-full` is
  the one round, for round tokens (the buzzer, countdown, payout, place,
  floor clock, a slider's handle), which are `card` or `piece` at 50%.
- **Spacing** is `--space-*` only — 4, 8, 12, 20, 32, 48, 72 — floors and caps
  of every fluid `clamp()` included. A size set outside a typography register
  is a `--text-*` step: 0.75, 0.8125, 0.875, 1, 1.25, 1.5rem.
- **Lines**: `--stroke-hair` 1px, `--stroke-thin` 2px (the board's rule, a
  keyline, a recess ring, a dashed socket), `--stroke-bold` 3px (an ink outline,
  the _yours_ keyline). `--hairline` is the board's rule whole, declared again
  by `box-lid` beside the `--rule` it reads.
- **Lid keyline**: a 2px `--card-rule` border inset `--space-s`, square
  (`box-lid`).
- **Tile marks** (`TileMark`): circle, triangle, square, diamond on a 24-unit
  grid, floated at the start of the tile's first line.
- **The pawn** (`Pawn`): head, body, base on a 24×28 grid, `fill: var(--pawn)`
  over a 1.5px `--chipboard-dark` drop. The head is the piece's second cue,
  measured on the round one (centre 12, 6.5, diameter `d` 11): the **square**
  is 0.86 `d` a side with corners of 0.12 `d`, on the same centre; the
  **pointed** head is an upright triangle 1.02 `d` tall and 1.1 `d` wide, its
  apex 0.56 of its height above the centre and its base 0.44 below, grown
  0.07 `d` all round with rounded corners — the outline a stroke in the
  piece's own colour gave the approved mock-up, drawn as a fill so a dashed
  outline follows it too (its apex stands half a unit over the box, which the
  SVG lets show). All three heads are drawn and the one worn shown, so a seat
  changing its head fades from one to the other, and the fill eases from one
  colour to the next. An absent pawn is the same silhouette dashed in `--socket-line`
  inside a socket, and a socket's pawn is always round. Drawn under 13px
  wide (`0.8125rem`, read off `.standing`, a container one pawn wide), the
  head runs into the body at 1x and 11–12px read as a blot, so the track
  draws a **dot** instead: the head alone, grown from 11 units to 16 about
  its centre and sat on the base at 19, in the same `--pawn` over the same
  drop and keeping its shape — a round, a square or a triangle dot — the
  `+N` count beside it unchanged. The square and the triangle are two of the
  four tile marks too, and a head is still never read as one: a pawn beside an
  answer keeps its body and base, the reveal's answer lines print no tile
  mark, and the head alone stands only in a crowd on the track (checked on a
  full quiz reveal at 1440×900 and 390 wide). At
  1440×900 a hundred-square track draws 36px cases: a pawn alone stands
  whole where it clears the number, and a huddle of two or more is dots.
  The phone's strip never draws one under 13.2px (a 2.75rem case ×
  0.3), so no silhouette anywhere is smaller than the threshold.
- **Danger and good stamps**: rectangular blocks, trimmed to cap height.

### Icons

`presentation/components/icons.tsx` is the one family: Lucide's geometry on its
24-unit grid, redrawn by `inFamily` at `1.25em`, 3.5 units of stroke, butt caps,
miter joins, `aria-hidden` — the library's own 2-unit round hairline reads as
another product beside lettering this heavy. Each game has a glyph (`GameIcon`),
printed before its name on the spine and on the host's box at `0.8em` and 2.75
units, where 3.5 closes up the question mark's counter. The two other-screen
cards on the front page carry one each, the screen and the QR code, and so
do the track's two ends on a case too narrow for their word. A glyph never travels alone: it sits
beside the word, or its control carries the name.

**The mark** (`public/favicon.svg`) is the four answer tokens in dealing
order — `--tile-1..4` faces with their `--tile-mark-1..4` shapes — as square
panels cut out of a square of the day `--board-ink`, which is their contour,
in hex since a favicon reads no token. The PNG icons
(`public/apple-touch-icon.png`, `public/icons/`) set that mark on a full-bleed
day `--board` with the hard shadow of its ink, inset so the maskable one keeps
its safe zone and iOS's rounding never reaches it. `og.png`, the share image,
is one for every language and holds no words beyond the wordmark, since the
link preview prints the page's title and description beside it: on the day
`--board` under its doodles, the mark over the wordmark on the left, and on
the right every game's glyph in the shelf's order on a square tile of its
`--spine`, inked round and casting the hard shadow. Twenty-four tiles are six
columns of 84px with 18px between, four rows; redraw it when a game joins the
shelf, and the icons with any change to the felt or the tiles.

## Components

### Buttons (`Button`, `Link`, `ToggleButton` — `_control.sass`)

- **Shape**: a piece, square. Sizes `small` (40px), `medium` (52px),
  `large` (72px), labels stamped in capitals (`typography.stamp`: the
  condensed display face, 800) and trimmed to cap height so only the centre
  moves. `large` sets its label on a steeper clamp
  (`clamp(1.375rem, calc(var(--stage-unit) * 3.3), 2.25rem)`) so it never falls under `medium`'s.
- **`filled`**: the coral piece, _go_. One per moment.
- **`outlined`**: a plain piece on `--track-a` in `--board-ink`.
- **`underlined`**: no piece, a printed line — 2px underline offset 5px in
  `--ink-muted`, `--ink` on hover or press.
- **Disabled**: the empty socket the piece would sit in — no fill, no edge, a
  2px dashed `--socket-line` die-line and a shallow recess, the label in
  `--ink-muted` at full text contrast. A flat fill read as one more slab in the
  dark palette; the ground showing through cannot.
- **Pending** (`data-pending`): the label goes `color: transparent` and the
  spinner paints over it in `--on-control`, so the button keeps its size and
  its accessible name.
- **The next-round press** (`NextRoundPress`, the console with no wall): one
  coral piece, _Next round_ on top and, on a smaller line under it in the
  press's own ink, the glyph and name of the game it opens — the game's name
  alone, the entry's only beside another entry of the same game
  (`useEntryName`), since _Buzzer · One try each_ was a setting the host had
  not asked to read there (`spine-name`,
  `clamp(var(--text-s), 2.2 stage units, var(--text-m))`). The game's colour
  stays off it: a spine at its start beside the coral read as a second piece,
  and the buzzer's vermilion beside the coral is 1.35:1. One press, one
  target: the line is `aria-hidden` and describes the press (and _As a duel_
  beside it). The line unfolds (`fold.opens-in-column`) when a name arrives
  and folds away keeping its last name when it goes; a change of entry rolls
  the name (`page-leave` up, `page-enter` from below) while the press eases
  to its new width (`useSizeGlideOnSwap`). It is at least `min(22rem, 100%)`
  wide, `min(100%, 24rem)` below the split, and its 4.5rem holds the two
  lines. Disabled, both lines take the socket's muted ink. Beside a wall,
  `NextRoundCard` names the game instead.

### Answer tile (`AnswerTile`)

A pressable piece in its ink (`--tile`), `--tile-ink` text 700, the shape mark
in `--tile-mark`. `touch-action: manipulation` so a press lands with the thumb.
Once chosen, the chosen tile keeps its ink and the other three go flat into a
socket. On the console the same faces are printed, not pressable
(`PrintedChoices`, an `<ol>`).

### Question card (`_question-card.sass`, `AskedQuestion`)

Paper, square, inked round its edge, the prompt in Atkinson 700 sized by the square root of its
length, the category (quiz rubric) above it. The round's clock lies along its
top (`.card-clock`, `RoundProgress`), its seconds in `--card-ink`; the card's
top padding is the clock's row. The reveal is the card turned over: the answer printed on the same
paper, a blind test's cover mounted on it.
Atlas's _name_ round mounts its map on the card the way the quiz mounts a
flag: the country filled from the screen's own outlines, or a dot for a town,
framed with its neighbours above the four names or the field.

### Text field (`TextField`)

A paper slot: `--card` ground, `--card-ink`, inset shadow plus a 2px `--edge`
ring, 52px — never taller than the button that submits it. Invalid: a 3px
`--danger` ring and a stamped `--danger` block under it.

### Strips (`SegmentedControl`, `ToggleGroup` — `_strip.sass`)

Stamps in a tray (`--ink` at 7% over `--field`, padding equal to the gap),
`caption` 700 uppercase, `flex: 1`. Selected is a piece lifted out of the tray:
`--primary` ground, `--on-primary` text, a `--primary-edge` edge under it — the
edge and the shape say which one is on where two options would leave the colour
alone ambiguous. The ink block it replaced read as a square frame against the
tray's rounded corner. Disabled keeps the selected one as a 3px ink keyline.
A strip holding several answers lifts nothing: each ticked stamp is inked flat
in the tray — `--ticked` ground, `--ticked-ink` text, a leading check
(`CheckIcon`) stamped on with `tick-stamp` on `fast` — because twelve lifted
pieces read as a wall, and as _the_ answer. On paper (`paper-inks`) it
re-points to `--card-ticked` and `--card-ticked-ink`, which stay light when the
board goes dark.
An option may carry a `mark`, a `--text-3xs` line under its label and never
beside it, so no strip widens past its measured `stacks-below`: _Host judges_
under every answer mode a verdict is owed in.

### Box lid, shelf and spines

- **`box-lid`**: a paper card with its keyline, re-pointing `--field`, `--ink`,
  `--rule`, `--edge`, `--ground` at the paper so any board component prints
  correctly on it. Every `piece.card` prints the same inks through
  `paper-inks` (`_piece.sass`), so a board component set on a card in the dark
  palette reads the paper's `--card-tint` and `--card-socket`, never the
  board's. The front doors, the nickname form and the slate's line in
  hand are lids; a game's own door is its lid banded in `--spine-*`.
- **`TickShelf`** (console lobby game picker): eleven lids,
  or a column when the names would not fit whole; the ticked ones pulled
  forward with a tick — one is a game, several an evening — and once anything is chosen the rest sit back on `--socket`
  with their band faded. A game judged however it is answered carries _Host
  judges_ as a `mark`: a keyline stamp on the lid under the description, at
  the row's end in the list layout — outlined because the filled pill on the
  band already says which box opens first.
- **Line-up rows** (`features/home`): the line-ups a press opens a table
  on, above the shelf — the host's own as tickets, then the ones the app
  ships as coloured lids. Neither row scrolls sideways any more: the
  carousels of paper lids banded in game segments, their arrows and their
  count pill went in November 2026, when the band and the game glyphs on a
  line-up read as noise beside the shelf's spines.
  - **Your line-ups** (`OwnLineUps`, `OwnLineUpBox`, `LineUpTicket`)
    comes first, and only once there is one, in two parts with no hint
    under the title (asked 2026-12-14: the host wanted a kept evening found
    at a glance, and edited without opening a table).
    The evenings the host **kept** come first as **boxes**: a `piece.piece`
    without nubs in the colour the host gave it (`--line-up-*`, nine aliases
    of the party lids' fills, ink always `--party-ink`), or `--card` paper
    while it has none, its chipboard edge the fill mixed 55% into the ink as
    a lid's is. A box carries a row of spine ticks (one per entry, the
    game's `--spine`), the name in `party-name` at `--text-xl` clamped to
    two lines, _Played yesterday_ under it when a table played it, an
    _Open →_ ink pill at its foot, and three 44px tokens at the foot's end:
    the **palette** (`LineUpColourPress`, a leaflet of nine discs and a
    struck-through paper one for _No colour_; a pick closes it), the
    **pencil**, a link to `/host/compose?evening=<name>` that opens the
    composer on that evening, and the **cross**. The whole box is the press
    that opens the table. They stand `repeat(auto-fill, minmax(min(50% -
    gap, 15rem), 1fr))`, so a phone shows two a row: under 13rem a box
    (a container query) drops its pill — the box is the press — and takes
    the name at `--text-l` on three lines, or twenty kept evenings scrolled
    nearly 4 000px before the ready-made row.
    Under them, _Played recently_ (caption-strong, `--ink-muted`) lists the
    tables this device played on a line-up nobody kept
    (`melee:recent-tables`, eight at most) as **tickets**: a recessed
    `--socket` pill holding a hollow **star**, the name in `lid-name`
    ellipsised with _Played 3 days ago_ after it, and a **cross** that
    forgets it. A star keeps the line-up and sends its ticket up to lead the
    boxes: one `ViewTransition` named per dealt line-up (`own-line-up-<n>`,
    `share='travelling'`) carries it across, and the tickets close up behind.
    A kept evening changed and saved again under its name takes the tables
    that played it along (`withTablesMovedTo`), or it would stand twice.
    A removed box or ticket keeps its place and fades its presses out on
    `--ease-in`, and a dashed socket laid over it reads _“Name” removed_
    with an underlined _Put it back_ — so it takes exactly its room (a
    ticket is 10rem at least, for that press to fit) and nothing moves. The
    focus lands on _Put it back_, and putting it back plays the fade the
    other way. While another table opens, every other one sits back.
    The served page is written at build time and knows none of them, so it
    carries the row **held**: its title over an empty list, shown only when
    the script `stored-shelf-marks.ts` inlines before the first paint finds
    a non-empty `melee:recent-tables` or `melee:saved-evenings`. The app
    remembers the height it drew both parts at, with the viewport's width,
    in `melee:own-line-ups-height`, and the same script sets
    `--held-own-line-ups` to it when the width matches. The held list is
    never shorter than one ticket (`--target`), the floor on a first visit
    or at a new width.
  - **Ready-made line-ups** (`ReadyMadeRow`, `PartyLid`), the ones the app
    ships, with no star, no game list and no round count. Each is a
    **party lid**: a `piece.piece` in its own colour (`--party-*`, below),
    its chipboard edge `--party-ink`, and everything on it in that ink — its
    name in `party-name`, a caption-strong caption, and a 2.25rem square
    **arrow** at its foot. The whole lid is the press, so no word is said ten
    times over the rack; the opening lid fades the arrow into the spinner,
    and the others sit back as tickets do. On a phone the arrow is not drawn,
    and shows as that spinner alone.
    They are laid as a **mosaic**: a lid's shape is the one its drawing asks
    for — the crowd wide, the globe, the bolt and the question mark tall, the
    die and the record square — and `RACK_PLACES` holds the order they are
    read and walked by Tab at every width, the first game leading because
    nobody has to explain it. Six columns from a 68rem row, four from 44rem,
    and under that the first two across and the rest in two columns whose
    joints never line up; one to a row under 16rem. Each width names every
    place, so **a new line-up is given its own** in `party-rack.sass`;
    until then it falls in the next free cell. Rows are a floor, never a
    height: a longer language grows its lid. The trial lid, on staging alone,
    is a band under the mosaic. The **compose box** (`ComposeLid`,
    _Your line-up · Compose_) comes last in that order, on the board's paper
    with a plus beside its arrow, a quarter turn under a pointer.
    The first game and the music special are **featured**: a square two cells
    wide, their name in `party-feature-name` at `--text-4xl`, held to the
    lid's own width.
    Each lid's **drawing** (`PartyMotif`, `PawnCrowd`) stands off its fill:
    the lid's colour lightened (40% of it in `--party-light`), cut out with a
    `--stroke-bold` contour of the ink and cropped by the corner. The rack sizes it for
    the lid's shape (`place`), and on a phone the words keep their room above
    it (`--picture-room`): dark text never runs over a contour. A star for the
    best-of, a die for the first game, a record for music, a question mark
    for general knowledge, a bolt for the quick one, a kite for the family, a
    hot cup for the calm one, a globe for the one without borders; it tilts a
    little on hover. The grand mix carries a **crowd of pawns**, thirteen of
    the product's own (`PawnShape`), wearing the three heads in turn, the
    tallest in front, never in the games' spines, which made it the one lid
    in colours. A few hop 0.375 to 0.625rem when the lid is hovered.
- **`GameShelf`** (`features/home`): the games as spines, each a toggle
  ticking it for the host's door — its spine colour, its name in the display
  face at `--text-l`, its tagline at `--text-xs`, a 1.75rem tick box, at
  least 3.75rem tall. The spines stand in **five families** —
  _Culture_, _Words_, _Logic_, _Instinct_, _About you_ — in the order and
  membership `gamesOfFamily` (`@melee/core/room/shelf-families`) gives,
  then the **host's tools** — Buzzer, Slate, Challenge, the games the host
  brings the questions to — on a row of their own under _You bring the
  questions_. Each row's heading is the reveal's block-heading step in full
  ink, ruled off by a hairline to a small design-system `ToggleButton`,
  _All_, raised to `--target` because a thumb aims at it, that ticks the
  family whole and unticks it once it is; the tools'
  row has none. A row is never wider than the shelf: where its name and the
  press do not hold on one line — a small phone at twice the text size — the
  press goes under the name, still at the row's end. A row's spines fill `auto-fill` columns of 17.5rem at least:
  one on a phone, two from about 40rem; from a 64rem container the families
  stand two across, `--space-xl` apart, each with its own two columns. Rows
  are `--space-l` apart. **No name is cut inside a word**: 17.5rem is the
  narrowest spine whose name column holds _chronologique_ between the tick
  and the rules token (at 16rem it was hyphenated on a 320px phone and on
  every window that dealt columns that narrow). A shelf narrower than that —
  a 320px phone, any phone at twice the text size — **stacks** each spine:
  the tick and the rules token on a first row, the name the whole width
  under them with its glyph on its first line, at a size its longest word
  holds on one line at, the line under it. Names are never hyphenated. A flat run of seventeen spines was too long to
  scan; five families of two to eight are read at a glance. _Letters and
  numbers_ once held the sliding blocks and pipes of _Casse-tête_, which hold
  neither: a row is named for what its games ask, not for the nearest one. Nothing re-sorts
  on a tick, so no spine moves under the finger. A ticked spine is pulled
  forward — twice the chipboard, `--shadow-pulled`, an inset ring of
  `--board-ink` and its tick box printed solid in `--spine-ink`; once
  anything is ticked the rest sit back on `--socket`. Two underlined presses
  over it, _Tick all_ and _Untick all_: the first ticks every family's games
  and leaves the tools as they were. Every family's game is ticked
  until the hand unticks it, so a first visit reads as a rule, a game shipped
  since arrives ticked and a tool is only ever the host's choice:
  `melee:shelf-changes` keeps what the hand unticked and the tools it ticked,
  written on every press and never by an evening the console ran. A tool ticked alone opens a table on
  it like any one game; beside games, it joins the line-up. A game with a
  page of its own carries a **rules token** at its spine's end: the book
  glyph in a `--target` square printed on the spine, flat like a kept
  evening's palette, pencil and cross — tinted on hover and press, its word
  _Rules_ a `LabelTip` — and the spine keeps that much room clear at its end.
  It was a second piece, a paper end 4px from the spine with its own contour
  and shadow, until 2026-12-18: under the neo-brutalist contour the two
  shadows ran into each other, and twenty-four _RULES_ stamps read as noise.
  Hovering the token never lifts the spine. The **game index** at the page's
  foot links every game's page too.
- **The game index** (`GameIndex`, `features/shelf`): _The rules of every
  game_ under the shelf, and _The other games_ on a game's own page — a
  heading ruled off by a hairline, then every card in the shelf's order as a
  small underlined `Link`, its name after a 0.75rem chip of its spine,
  `auto-fill` columns of 10rem at least: two on a phone, seven on a desktop
  home. Real `<a href>`s in the served page, so a crawler reaches every
  game's page from the front door and from each other; nothing on it moves
  but the page it sits on.
- **A game's rules** (`GameRules`, under its lid): _How to play_ ruled off
  like the index, a round in three steps each numbered by a 2.25rem token in
  `--spine` with its digit in `--spine-ink` (silent to a reader, the `<ol>`
  numbers them), then _Points_ and _What you need_ side by side from a 38rem
  column. Printed on the board, not on a paper lid: it is the leaflet inside
  the box, read once by a visitor from a search, and a second lid would
  compete with the one that opens a table.
- **A game page's masthead** (`features/shelf`): the home's, at the size of a
  way back, because a search or a shared link lands there first. The wordmark
  at `--text-3xl` is the link home, underlined under the pointer; the code box
  is the home's `JoinWithCode` on its lid — its name, _I have a code_ at
  `--text-s`, the field and _Join_ on one line where the box has 24rem and
  the code keeps its floor, the name over the other two otherwise — beside the wordmark from 46rem and under it
  below. Its type is flat (`--text-l`), since the box stops growing at
  30rem while `WWWW` would go on.
- **The first screen** (`features/home`, `.first-screen`): the wordmark,
  then **two doors** — the host's, `OpenTableDoor`, and the player's, the
  code box (`JoinWithCode`) on its lid. It has two states, told apart by
  `data-returning` on the root, which `stored-shelf-marks.ts` sets ahead of
  the first paint when the device carries any trace of a table — a seat, a
  name a room accepted, a host token, a console setting, a line-up played or
  kept — and the home sets again as it mounts, for a device that sat down
  since the document loaded. CSS alone reads it: both states are in the
  served page, so a returning device never paints a first visit's words.
  **What the device holds now is the test, never that it once held
  something**: a list left empty is no trace, since a stale invitation
  mints a seat and forgets it without anybody sitting down. A guest who
  gives their seat back, or whose table closes, is therefore greeted as a
  first visit again; a name typed, a table opened or a line-up kept each
  outlast the evening. The mark follows storage both ways: the home reads it
  again as it mounts and takes it off a root marked before the seat was
  given back. A seat is stored once the table answers with a view
  (`keepSession`), never as its socket opens: a page left before its code is
  refused leaves nothing, and the device still reads as a first visit.
  - **A first visit** reads one line under the wordmark, `door-statement`
    (the read face at 700, 1.15) at `clamp(--text-m, 3.4vmin, --text-2xl)` —
    _Games to play together, everyone on their own screen._ — and a muted
    `caption` under it, _Free · No account · Nothing to install_. The doors
    are **panels** filling what the wordmark leaves of the screen
    (`100svh` less the page's padding): one over the other, each 14.5rem at
    least, and side by side from 60rem, half the screen tall at most
    (`clamp(22.5rem, 100%, min(50svh, 34rem))`). The host's is the coral
    piece grown into a panel: its name in `door-name` (`party-feature-name`)
    at `clamp(--text-2xl, 17cqi, 5.5rem)` of its own width, a 3.5rem ink
    square holding the arrow at its foot, and in its corner **what the
    press gives** — a saffron code token and a QR card, the product's own
    pieces, tilted and cut by the door's edge as a lid's motif is, straightening
    a little under a pointer. The code is a constant of the right shape and
    the square encodes the site's own address; both are `aria-hidden`. The
    picture is sized from the door's width and held by the screen's height
    (`min(72cqi, 58vh)`), or a low, wide door let it climb over the name;
    a browser without container queries draws the panel without it. The
    player's is the paper lid with its heading printed in the same face —
    _I have a code_ — over a field in `door-code` (800, tracked 0.18em,
    centred, capitals) and the press under it, as wide as it.
  - **Short screens.** Under 46rem tall the doors tighten (padding,
    10.5rem floor, the code at `--text-2xl`, the picture at 60cqi) so a
    phone with its browser's bars showing still ends the second door above
    the fold. Under 40rem tall the doors stand side by side from 40rem wide
    — a phone held sideways — and under 37.5rem the code and its press
    share one row. A screen too short even so scrolls to the second door:
    a door is never shorter than what it holds.
  - **A device that has been at a table** sees neither the line nor the
    panels: the plain coral press and the ordinary code box, one over the
    other, and on one row from 60rem — the heading, the field and the press
    on a single line of a box 38rem wide at most, the name going back over
    the other two before the code is cut — with the lids right under them.
  - **Where the host's door leads**: a table ready to play, never an empty
    lobby and never the whole shelf — the ready-made _First game_ until this
    device has run a table to its first reveal (`melee:recent-tables` holds
    one; a host who forgets them all by hand is back on the first game), the
    best-of from then on. Both
    doors are in the page and the stylesheet shows one, on `data-ran-table`,
    set on the root ahead of the first paint beside `data-returning`: the
    served page is written before any device is known, and a host pressing
    before the app had loaded was sent to the first game.
  - **The code box** keeps four characters, drops the space or the dash a
    code read aloud is written with, and its press waits for a first
    character; a short code is still sent, to be told its length. Its label
    is visually hidden: the heading names the field. The error folds open
    under the field, over the press. The field is never narrower than four
    of the widest letters (`--code-floor`: 4.75em of its own type, 5.4em
    where the letters are spaced), measured with `WWWW` in the three
    languages: in a box under 20rem the press goes under the code, as wide
    as it — every phone upright — and on a first visit too low for that the
    two share a row, the press cut to its arrow in a door under 28rem. The
    press under the code is the rule and the row the exception, written
    inside the container query: a browser with no container queries then
    draws the one that cuts nothing, and every size read off a door stands
    behind `@supports (width: 1cqi)` after a plain one
    (`docs/browser-support.md`).
  - **At twice the text size on a phone** nothing leaves its piece: the
    code's letters follow their door down (18cqi at most on a first visit,
    19cqi in a box under 6.5rem), the press's word does in a box under
    10rem (11cqi), the press stays under the code in a door under 14.5rem
    however low the screen, and a door under 12rem drops its picture, which
    ran under the arrow. Under the first screen the ready-made lids go one
    to a row in a rack under 16rem, a name is held to its lid's own room
    over its longest word (2.9 of its em on the featured lid, 4.3 on the
    others), and the compose band lets its press — then the press's arrow —
    go under the name rather than squeeze it.
  - Under the wordmark while the last table this device opened is still
    open, _Back to table K7PX_ — an underlined link a `--target` tall, the
    code in the title face, its line held from the first paint wherever a
    host token is stored — by the served page on the same pre-paint mark, by
    the app while the server is asked — and kept for the page's life when
    every table turns out closed, the answer pruning the store so the next
    visit holds none.
  - The wordmark's line clears the menu at every width: the menu is anchored
    to the column, so no margin ever clears it. Unmeasured, that inset reads
    a 4rem trigger — the front door's word alone, 60 to 64px at every width —
    where the shell's 7.25rem fallback is a room's. The word is never drawn
    wider than that line leaves it (2.1 of its own em, dot included) and its
    line is never lower than the menu (`--control-height`): at twice the
    text size on a phone the word ran under the menu, and the sentence after
    it. The menu scrolls away
    with the first screen here instead of floating over the shelf.
- **The host's door** (`HostDoor`): _Open a table · 5 games_ (the count of
  ticked spines, _Open a table · no game_ when none is: the bare _Open a
  table_ is the first screen's door, whose table is ready to play, and two
  links of one name led to two places) as the coral piece at
  the **shelf's foot**, on a band of `--board` held to the bottom of the
  screen while the shelf is on it (`position: sticky`). The band is ruled in
  `--rule` and lifted by `--shadow-sheet` only while it floats over the
  spines — a `scroll-state(stuck: bottom)` query, the rule always drawn where
  that is unsupported — and pads its bottom by the safe area. The press
  grows with its label, which wraps at large text and keeps `--space-s` off
  its edges; on a screen under 21rem tall, where five lines of it would
  cover half the shelf, the band is not held and the door waits at the
  shelf's end. Band and lid
  rows bleed to the screen's edges at every width: the front page spans the
  screen and holds its content to `--stage-max-width` by widening its
  gutters, because a page capped there cut the band 190px short of a 2560px
  screen's edges. Full width on a
  phone, at least 18rem on the shelf's start edge from 60rem. It moved down
  from the masthead because a press at the top acting on ticks a screen and a
  half lower read as its own launch beside the lids' presses. The door of the
  first screen opens a line-up already set, which is what a press at the top
  can say it opens. The press keeps
  its label while pending, the spinner in its end padding. A refusal shows
  beside the press that met it: under the door, or under the rows.
- **The headings** — _Your line-ups_ and _Ready-made line-ups_ over the
  rows and _Or your own games_ over the shelf, none with a hint under it:
  a lid says _Open_, and the shelf's ticks and its door say the rest. While a table opens the
  rows are `aria-busy`, the spines and both presets are disabled, and a
  visually hidden status says _Opening the table…_.

### Room invitation (`RoomInvitation`)

The code on the saffron token (`--tile-2`, `monument`, a piece at
`--radius-l`), the QR on a white card in both palettes — an inverted square
fails half the cameras in a room — and the address. Its size is the stage's
business, through `--invitation-code-size` and a container. Below 25rem — any
phone's column — the caption and the address are centred under a square that
keeps its full size; above it they sit beside the square, from the left. Each
half carries its own instruction: the code's under the code, the square's
under the square. **The square is the largest object wherever it is drawn**:
it is what a camera across the room has to resolve, while the code is only
read aloud. Side by side, the token is never wider than the square — the
console lobby caps both at 37 `stage-unit` (400px at 1920) — and in a row too
narrow for that the square takes the larger share (55% on a held console, 1.4
parts of 2.4 on a narrow wall, 11 parts of 20 on a narrow table lid). The invite and
wall-pairing posters set the token to the square's width with the words under
the square. The invite is its screen's height and never scrolls: two halves on
a screen lying down, a stack on one standing up, the square giving way first. The address breaks between host and path (`<wbr>`), never
inside the code. On a screen somebody holds, the code carries _Copy the code_
and the address _Copy the link_ and — only where the device has a share sheet
(`canShareLinks`) — _Share_, small outlined pieces under the address. A wall
or a poster carries none of them.

**Once a round is on**, the way in stays on the console and the wall until the
table closes, the final board included — that is when somebody says _one more,
I'll call Marc_. It is one of two things, and the stylesheet trades them, so no
screen draws both:

- **In the header** (`JoinReminder`): a 64px square beside the code, read from
  a chair. Every 16:9 screen, 1920×1080 among them.
- **In the band beside the stage** (`BandInvitation`), where a stage at its cap
  leaves 18rem a side — the square at the 16rem the lobby gives it, and its gap
  (`layout.banded`). The root grows with a screen past 1080px tall while a media
  query's `rem` does not, so the threshold is a width and a shape: 2376px at
  1080 tall, 11:5 or wider above it. The invitation stands whole at the start,
  the host's panel mirrored — as wide, as far from the stage, up to 25rem — the
  words under the square, with no press on it: the copy and the share stay in
  the menu. The seated host's tiles hide their _Invite_ piece for it, and it
  holds its place from round to round under them. A board track's leg on that
  side pushes it in, between the leg and the stage.

  Its code is the lobby's — 25cqi of a token no wider than the square
  (`--invitation-code-size-over-square`) — so the token and the square are the
  same two objects at the band's width, which is what lets the game starting
  carry them there (_Motion_, _The invitation crosses to the band_). It is
  mounted beside the page from the room's first frame, so a screen that plays
  no view transition still has somewhere to bring it from: out of the stage
  on `slow` once the lobby's swap has played (`base`), and back towards it on
  `fast`, gone before the lobby lays its own down.

### Pawns and seats

`Pawn` names a player everywhere. The roster (`seat-grid`) is a chip per seat
on `--track-a` with the pawn and the name, a socket per empty pawn, the own
seat in a keyline. It never ranks (`Scoreboard`'s `isRoster`): its chips are
dealt across where a ranking is read downwards, and a rank, a case and points
in a chip a third of the roster wide left the name 0px. A name holds one line: wrapped,
the rows of one roster stood at three heights. Its size is the lower of the
chip's own (2.2 `stage-unit`, 3.3cqi of the roster) and what the chip's width
over the name's length allows (`--name-length`, a letter measured at 0.58em
in the read face), floored at `--text-xs`; only a name still too long at the
floor ends on an ellipsis, never one cut at full size after five letters
(two _Anne-_ read as one seat). At 1024 wide, 24 names of 17 to 20
characters keep about twelve letters each. `choice-fits.spec.ts` holds 24
names of 17 to 20 characters to this at its viewports, console and
player, and fails a name cut above the floor. The console's stage
carries no ✕ — the room reads that roster, and the Players tab holds the same
one with its ✕. The console's own seat is offered under the launch, where an
empty table's _Jouer_ stands, so it never pushes the seats; it
folds away (the offer fades, then its row closes) once the host sits or the
table is full, and the Room tab says the table is full in the form's place.
Above the split the side column scrolls inside itself when a full table is
taller than it, so the
launch under it never leaves the screen. `AnsweredPawns` on the console stands a pawn for an answer
in and dashes one owed — _that_, never _what_. Removing a player is a ✕ named
`Remove {nickname}`. A seat whose screen has gone mutes its name and carries
`AwayMark`: an outlined `--radius-full` tag, a wifi-off glyph and the word in
`--ink-muted` — a tag, never a bare word after the name, which reads as the end of
the name. The score track, too narrow for it, keeps the word for
screen readers alone.

### The board track (`BoardTrack`, `TrackStrip`)

Printed cases round the stage, a number in each corner, heavier every five;
the start and the finish spell themselves out, the finish over a band of
checks. Under 3.5rem of case width _Arrivée_ at the type's floor (43.8px at
12px, plus the corner's inset) runs out of its case — a hundred squares at
1440×900 draws 36px cases — so both ends print a glyph from the family
instead, a house for the start where the pawns wait and a flag for the
finish, the word kept visually hidden. A glyph has no type floor and follows
the case down (`min(--text-3xs, 30cqmin)`: 12px at 36px, 8px on a 390-wide
wall's 23px cases). A pawn on an end case that small stands over the glyph's
corner and leaves a sliver of it between the pieces, so the glyph goes while
a pawn is there, unless the case is a leg twice as tall as it is wide, which
holds both. Nothing directional: the loop's start sits beside its finish,
and a triangle or an arrow along the bottom row points at the finish. The
phone's strip keeps its words: its two ends hold 3.25rem whatever the rest
get.

**A case beside a name is drawn as a case** (`CaseMark`): a printed case in
miniature, sized by the font it stands in, its number in the middle, the
house at the start and the flag at the finish. A bare figure beside a name
read as a score; the console's list and the wall's heap of chips both print
the mark. The board's own cases keep the number in their corner, where a
pawn standing on the case leaves it readable.

**A crowd fits its case.** Past three other pawns a case prints `+N`, and
three pawns beside a two-figure count stand 4.25 times the pawns' size: on
the strip, whose pawns are sized off the case's height, that needs a case
29/20 as wide as it is tall, so a narrower one draws two pawns (under 7/6,
one) and a count that says so — at 390 wide a full table's start reads two
pawns and `+22`, and the whole ribbon's square cases one and `+23`. A case
narrower than tall sizes its pawns off its width (`30cqi`).

**On the wall the pawns huddle in the corner across from the number**
(2026-11-25): bottom right, each half behind the next (`$huddle-step`, 0.55 of
a pawn showing), so four pawns stand at 0.44 of the band where abreast they
stood at 0.34, and one alone at 0.6 — centred, it stood beside the number and
over it on a square case. Past four, three are drawn and the count is a pill
set on the huddle's shoulder, out of the flow, so it opens and closes on
opacity and scale without moving a pawn. The huddle is drawn at the band's
share, held inside its case, and shrunk until it clears the number one way or
the other: under it (`1.3` of the number's size, the inset and its line) or
beside it along the line (the number's reach, `0.45 + 0.62` of its size a
figure; the start's and finish's word `5.2`, `1.6` once a glyph). Each case
publishes `--number-font` and `--number-reach` for that. A case under 2.75rem
tall — a hundred squares on a 390-wide wall — has no room for the number, the
count at the type's floor and a pawn, so the count hides and the huddle alone
says a crowd: the number wins.

### Teams (`TeamRoster`, `PawnPiecesProvider`)

Every seat's pawn stands as the piece the seat picked, or in its team's colour
and the round head when the room plays in teams (`pawnPieceOf`), on every
screen, through one provider per page; a team's own pawn is its 1-based
`colour`. A team is a tray on `--track-b`, its colour a 0.5rem band printed
across the top — never a ground text sits on — its pawn and name in the head
(the host's name, or the screen's dictionary word for the colour), its seats as
chips under it. Ranked, the head carries the rank and the score; the seat's own
team takes the _yours_ keyline. Seats no team holds yet sit in a recess. The
score track, the standings and the final board rank teams in place of seats
whenever there are any; the phone's chrome spells the team in the lobby and
drops the word mid-round under 26rem, where the pawn says it.

On the host's table a team's pawn is picked from one press in its head
(`PawnPiecePress`): a small outlined control printing the palette glyph and
the word _Colour_, whose screen-reader name starts with it and says whose
(_Colour of the Reds_). A head's presses take a line of their own before its
name loses a letter. On a player's own screen in the lobby nothing is added to
the row: **the player's own chip is the press** (`OwnSeatPress`), with or
without teams, a chevron at its end that turns as the sheet opens, and the
chip keeps the height of every other — a press under the name grew the chip
and its neighbour on the row. Pressed or hovered, the chip darkens by the ink
at 12% and 7%. It opens one sheet, _Your name and pawn_: the rename field and
its _Change_ beside it, above a hairline, then the pieces. A new name taken by
the room closes it, and so does a pick. The pieces
(`PawnPiecePicker`) are: for a seat, the thirty-six pieces six
to a row and grouped by head — round, square, then pointed, two rows each, a
hairline between the groups — and for a team, the twelve colours in the round
head. The pawn's own piece sits in an ink keyline, and a piece another pawn
holds is struck through in ink rather than dimmed and out of reach, so the
sheet still says which pieces are on the table; the strike draws across as a
piece is taken and wipes back as it is let go. A piece is named by its colour
and its head — _Red, square head_ — in the menu's _My pawn_ row and to a
screen reader on the sheet.

### Duels (`DuelBadge`)

A duel says whose round it is with the **duel badge**: two teams' trays in
miniature, the band split between their colours, a pawn at each end and
_Anna vs Carl_ between them — in the console's and the wall's header and in the
phone's chrome; a duellist reads it under the _yours_ keyline. A phone watching
the duel gets a plain `NoticeCard` and no controls.

### Tokens: countdown, floor, payout

- **`Countdown`**: a round paper token; `--token-size` is the one dial, the
  numeral two thirds of it, and only the numeral re-keys, so each second strikes
  while the token stays put.
- **The floor**: the holder's pawn stood up oversize, the name, `FloorClock` on
  a smaller paper token (`billboard` counting down in ink, `title` counting up
  when the host judges).
- **Payout and place**: struck on a round token — green for a payout, a socket
  for nothing; a saffron token for the round's taker in the reflex race.

### Buzzer (player)

A thick coral token with a keyline printed a margin in and a chipboard edge that
sinks under the thumb, sized as the largest circle its `.press` size container
holds beside its line. Dead, it is the socket it sits in, the word in board ink.
The reflex buzzer is not in the box until the flip: the wait draws the empty
socket (`--socket`, recessed, sunk by its edge) holding _Attends que l'écran
change_ in the title face at 8.5% of its diameter, and the coral piece is in it
on the flip's frame, with no transition. The socket is still the live press, so
going early is still a false start. It replaced a paper-side-up piece reading
_BUZZ_, which a table pressed on sight. A false start is a piece in the danger
ink.

### Results chips

The reflex finishing order and the slate's marking use one chip per player or
answer: pawn, name, words, points. Right is filled (`--good` / `--good-soft`);
wrong or silent is an empty dashed outline; the player's own is in a keyline.
**The reveal** shows the round's podium instead (`RoundPodium`, shared by the
console, the wall and the player's screen): the seats the round paid, by
points, each with its place in the round (ties share one), what it said and its
`+N` with the speed half, then _Found: N of M_. It shows as many whole rows as
the panel holds, measured (`usePodiumRows`): three before the answer chips,
more only in room nothing else wants, down to the first alone and then the
count alone. A row a resize brings or takes fades, and what is under it
glides; the seat a screen holds
takes the _yours_ keyline. A seat's own screen lists every seat the round
opened on instead (`isEverySeat`) and never folds by height: the page scrolls
— its own column on a wide screen — and a race's time, count or lights stand on
the row beside the gain (`useRacePlays`), never in a list of their own,
so each row runs on two lines there — the name over as many lines as it takes,
the round's figure beside its first, and what the seat said and how long it
took on a line of their own under it (`.said`). A second line always shown
rather than a row that opens: twenty-four closed rows hid what the row is for,
and the page scrolls past them anyway. The standings' names on that screen wrap
the same way. A name breaks between its words only; a single word wider than
the row still ends on its ellipsis. The tally above it is cut in whole chips
(`useWholeChips`), never scrolled. Under the next-round press, _Wait_ and _End
the game_ share one quiet row of underlined presses.

**The rank stands against the pawn** (`styles/_rank.sass`): its column is
two tabular figures wide at the rank's own size (one figure measured 0.63em on
Bricolage Grotesque at 800, written 0.64em), the digit set right, and the gap
after it taken back to the pawn's own gap before the name — the pawn's ink is
inset 3 units of 24 on both sides — so rank-to-pawn measures what pawn-to-name
does, on every board (6.5px on a phone, 7.4px at 1440×900, measured).
On a track the case and the score stand in columns the same way
(`styles/_figures.sass`): the case's figure is two figures wide beside its
word, and every score as wide as the board's widest, counted in glyphs by the
component — one figure of the score face measured 0.533em at its 85% stretch,
written 0.54em.

**Two blocks, two anatomies.** Every reveal reads _Cette manche_ — the round's
pieces, filled — then _Classement général_ — ruled rows on the field — and no
row of the standings prints a figure of the round: rank, pawn, name, ready
mark, case, total, movement stamp. Each block opens on `SectionHeading`: an
`h2` in `title` at `clamp(--text-s, 2.2 × --stage-unit, --text-l)`, full ink,
then a `--hairline` running to the block's far edge, an aside at its end where
the reader has a figure of their own (the player's _7e sur 24_, the seated
host's round). Standings divide their own box under it
(`_boxed-standings.sass`, shared by the reveal, the final board and the
marking); a team's tray on a track prints the cases walked (`TeamMove`) and no
`+N`. The wall's list past twelve seats, and Reflex's and Inner clock's
finishing order beside it, take two
columns lying down, and so does the final board's on any stage standing up
40rem wide or more. On a track with seats and no teams the standings are the
`TrackPodium`: three steps and a heap of chips, in one column that scrolls.

**The final board is the same on every screen** — a phone, the console, the
wall. A seat-by-seat evening on points opens on one podium (`Podium`, through
`SeatPodium isWinners`): each of the best three is **one piece**, its pawn
standing on a paper card (`piece.card`) that carries the rank, the name and
the score, so a name can never sit apart from its pawn — on 30/11/2026 two
tied names ran in one line under two pawns and read askew. The first stands in
the middle; every card fills the row the tallest one sets and the second and
third stand 0.7em and 1.3em lower, so the first is the highest whatever the
names' lengths, and a tie keeps its cards the same height side by side. The
names go in a hidden `h1`; a name is sized from its own card (`11cqi`, the
card an inline-size container) and clamped to three lines — sized from the
podium's width, _Anne-Charlotte V 17_ took four lines of a wall's card. Rank
on the card's top, score on its foot, the name centred between, so two tied
cards print both on one line whatever their names' lengths. A team or a track
evening stands its winners on the same cards (a team's pawn, rank 1, its
points or its case), a tie side by side, the best three seats' podium under a
winning team. _This one is yours_ draws nothing on the card: an inset ring in
the paper's ink still read as a bigger card beside a tied one (02/12/2026);
the pawn's colour, the header's own pawn, and a screen reader's _(toi)_ say
it. Then every other seat ranked from the fourth (`skipsPodium`), on a
phone under _Final standings_ with its own place as the aside. Beside or
stacked is read off the stage (`@container finished`), never the screen's
width; with no row to rank beside it (two seats) the podium takes the whole
width. The cards take their em from the column and the stage's height —
`min(6.5cqi, 5.5cqh)` beside the standings, `3cqh` stacked over them, `2.6cqh`
for a team's two podiums, and `min(6.5cqi, 8.5cqh)` for a podium alone, which
held to the screen's short side stood two small cards in an empty box. A
console beside a wall draws no standings on a seat-by-seat board
(`isRankedBeside`): its players' column ranks every seat, and the board
repeated it. A team evening keeps its teams' standings, which that column
does not rank. Past twelve seats a lying-down board gives the standings
1.4 of the width to the podium's 1: over an even split a 960×540 wall cut
every long name in their two columns.

**Who played each game best is named where it was won, never a figure**
(`gameTitlesOf`). An evening of two games or more — a game counting once,
every rubric, mode, variant and replay of one kind folded into it — prints
under each card the games that seat topped. On the wall and the console they
are named: each `SpineMark` beside the game's name on a `--well` pill, while
the pills fit two lines of the card's width. Past that, or past its width, the
names fold away for the marks alone (`NamedTitles`, read off the chips' layout
boxes — a scroll size counted a chip still rising into place and folded for
good), as many as two lines hold, the rest counted `+n`; a row of the
standings carries two marks at most (`ROW_SHOWN_TITLES`). Every mark printed
bare is named once at the board's foot (`GamesLegend`), and only those: a game
named on a card is not repeated, and with nothing bare there is no legend.
Measured at 22 games with one seat topping 19, 24 seats with long names: 1080p
and 960×540 walls, 9:16, a 1366×600 console — never a scroll, never a cut name.
A phone prints the marks alone (`titlesShown='marks'`) and lists every game
below the standings under _Par jeu_ (`PerGameList`): one ruled line a game,
its mark, its name and who played it best, a tie naming every seat, _Toi_ for
the reader. The console's _Par jeu_ press opens the same list in a leaflet
that scrolls (`PerGameSheet`); the wall has nothing to press. No screen
prints a figure per game — _N par manche_, an average over the rounds, read as
a percentage and went on 01/12/2026. Under 20rem of stage (the console's card
beside a wall, 256px at 1366×600) the titles and the legend give their height
to the cards, skipped by `content-visibility`, and _Par jeu_ under the board
names them. The console's three presses stand in one row there and under
45rem of screen: stacked they took 204px and ran over the board.

**In a line-up the round's block is headed by what was played**
(`ThisRoundHeading`): the entry the round was stamped on, named as the console
announced it — _Quiz · Histoire_, _Buzzer · Un essai chacun_ — after its glyph
on a square of its spine (`--spine-*` under `--on-spine-*`, 1.4em, bled over
the heading's line by a negative block margin so the heading keeps the height
of _Classement général_: the mark had cost a phone's reveal 5.6px). A room of
one entry keeps _Cette manche_; it knows what it is playing.

**The same square heads every screen while a line-up plays** (`SpineMark`,
the glyph on its spine, shared with `ThisRoundHeading`). The console and the
wall print `RoundGame` beside the round's number, from the countdown to the
reveal — the game's mark and its name, the entry's own name only beside
another entry of the same game (`playingRoundName`, the next-round press's
rule). A player's `RoundChrome` carries the mark in its round line, and the
name too where the line has the room; a phone keeps the mark alone. The name
fades in with the countdown, cross-fades in place on a change of game
(`LeavesInPlace`), and fades out as the final board arrives. Nothing in a room
of one entry.

### Black square (`BlackSquareSheet`, `BlackSquareReveal`, `BlackSquareGauge`)

Direction A, _the grid_, chosen 2026-10-24 (`.impeccable/directions/black-square/`,
local). A seat's grid is one row per tier dealt, in cell order, and as wide as
its widest row (`blackSquareGridShape`, `_tier-rows.sass`): the default four
make a diamond of near-square cells, nine a 3 × 3, and a shorter row centres
on half a cell. A tier the round dealt none of takes no row — an empty band
read as a broken grid — and a tier past three cells spills three a row, the
pips alone then saying the tier. A cell's place says its tier:
an empty cell is a socket printing one to three pips, a found one a
`--good-soft` piece with the line the seat typed, read back by the server
(`yourLines`), never the answer's own name. Under 10rem of box — a small
screen with its keyboard up — the cells go to one row and print their pips
alone. The last line is echoed above the field in muted ink, a hit as
_found_ and never with a figure, since the sheet re-weighs what it found and
the seat's real pay is its own line on the podium; before the first, the line says one of them is the black word. **The
black word is an ink piece** (`--black-word`, `--on-black-word`,
`--black-word-muted`), never the danger stamp: a trap, not a fault. On a seat
it lies over the grid with the found cells voided under it, and the field
gives way to _the others are still looking_. The room's screen bands the
theme's card in the spine and counts the room's finds as a token per answer — a
gauge, never positions. The reveal is a paper card per answer (name and pips, never
a figure, the finders' pawns, _Nobody_ on a socket, the seat's own in the
_yours_ keyline) and the black word as an ink card beside them on a box wider
than 3:2, a strip under them otherwise. Nothing moves inside the round: a hit
lights its cell without the strike the comp drew.

**Team by team** (the spoken mode) keeps the same grid. The keeper's list is
the nine as paper presses — name, pips, a check once ticked on `--good-soft` —
and the black word an ink press under them that turns into its own question
(_did they say it?_) before it ends anything; the list opens hidden, the grid
printing its pips alone. Every other seat reads the grid lighting as the
keeper ticks, the guessing team told who to say its answers to, the rest
shown the **turn badge** (`BlackSquareTurn`): the duel badge's material, the
guessing team's band and pawn, the keeper's pawn and name beside it, also in
the console's and the wall's header.

### Five clues (`FiveCluesLadder`, `FiveCluesClimb`, `FiveCluesReveal`)

Direction B, _La montée_, chosen 2026-11-18: five rungs laid bottom up on a
chipboard rail, each printed with what finding on it pays. **Under a floor**
the wall keeps the ladder beside the buzzer's pawn (lying down the pawn takes
0.6 of the width, upright it stands over the rungs), the open rung's window
standing still; the judging console reads the country on the reveal's green
summit over the rungs, the two presses under it, and the ladder drawn again
there stays put (`isResumed`) — neither the clue nor the crowd lands a second
time, under the floor or once it is handed back. The judge's crowd shows five
pawns and the count; a console stage under 36rem tall, upright, drops the
ladder altogether (the wall has it). **The reveal on the room's screen** names
every finder while six or fewer found; past that every finder is a chip of
rank, pawn and whole pay, the names left to the standings beside — measured on
a 1280×720 wall, where 24 chips on one rung over four empty rungs fill four
columns of six rows at `--text-xs`, and six named rows are the most that fit.
A rung holding finders never shrinks below its rows; an empty one gives way.
Its worths and clues follow the ladder's height (`11cqh`, `3.4cqh`) and the
country the screen's (`6.4` stage units under `11cqi`), so a short wall sets it
on one line where its width allows; past twelve seats lying down the panel
takes 1.35 of the width, five chips abreast on a 1280×720 wall, and an upright
tablet's panel 0.6 of the height — measured on the Dominican Republic's ladder
at 1024×768, the tightest, where two rows of chips on every rung still clear the
round's heading.
**On a seat** every rung but the open one stands at its clue's height, the
open one growing into what they leave, and the open clue follows the ladder's
own height (`5cqh`, floored at `--text-s`) — measured at 320×568 on the
Dominican Republic's ladder, the bank's longest cities, where the climbed clues
sit at `--text-xs` and a city list keeps to two lines with its names `0.5em`
apart. Lying down the ladder takes the whole height of the start, and the
chrome and the answer stand at the end under the menu in every mode, the
seated console's footer press included. A seated console upright under 36rem
lets the menu stand on the top rung's end: the pawn's lane goes, and the last
rung, once open, runs its sand on the menu's line and starts its clue under
it. A seated console's choice round keeps the console's stage, since the
framed tiles screen has no ladder.
**On the wall** every rung climbed or open stands at least at its clue's
height and the worths and clues follow the ladder's own height (`11cqh`,
`8cqh`, `3.4cqh`), measured at 900×900 under the floor, where the floor's pawn
stands beside its name as on an upright console and the cities keep to two
lines. A rung's finders print as pawns alone wherever their named chips would
take more rows than the rung's height holds (a chip `10.5em` across, `2em`
down). **On the judging console with no wall** the same ladder sits beside the
summit and the presses; lying down under 26rem tall the seats go first — the
finders, the crowd, the seats out — and under 22rem the ladder, as it does
upright under 44rem and on a screen near square under 60rem (900×900), where
the summit and the name take the height.

### Challenge hand (`ChallengeLinePicker`, `ChoiceList`)

Direction B, _choose then launch_, chosen 2026-10-24
(`.impeccable/directions/challenge-hand/`, local). Between two rounds a
console that only runs the room shows the next challenge as a `ChoiceList`
above the one coral press: three lines on `--track-a` pieces, a die beside
each, the chosen row in the _yours_ keyline with a coral dot; the host's own
line carries a pen and _Yours_ in `--tile-mark-3`. Under them the typed line
(a paper field) and _I'll say it aloud_ on a socket. A seated console keeps
the single field and its die.

### Reveals that show why (`ScaleAnswer`, `TimelineThreads`)

- **À l'échelle** prints its answer the way the quiz does: the resized
  figure's real size as the reveal's headline, the reference's beside it a
  step quieter, both as a table knows them — _Bus 12 m de long_, never the
  drawn height a length becomes. The dashed truth line carries no label: the
  headline says it, and a label at the line's end ran off a phone.
- **Frise** threads the seat's order to the true one on its own screen: its
  cards in a column and the true years beside them (in a row under them past
  40rem), a thread from each card to its year. Every crossing is one swapped
  pair, so the count above is the number of crossings; a swap is a relation
  between two cards, so no single card is marked wrong. The threads draw in
  once the cards have landed.

### Slate

Every item is a piece: paper with a groove inked as far as the table has
written; the saffron token once collected and owed to the wall (a lock and the marking
press on the console);
the empty socket once marked. The marking is the item's token beside the key on
a paper card and a chip per distinct answer, the blanks as a last dashed chip.

### Lights (`LightsBoard`, `LightsRace`, `TallyMarks`)

The board is a noughts-and-crosses grid: the tray is filled with `--ink` and
its nine squares with `--field`, so the ink shows through the gaps as lines
running edge to edge with no frame. Nothing on it is a piece but the light —
a coral token, inked, on a doubled shadow, printing the seat's count in the
monument face — because a tray of inked sockets each with its shadow left
the lit one no louder than its neighbours (Adrien, 20/12, from the mockups
in `.impeccable/directions/lights-redesign/`). The trap is the grid's cross
in `--wrong-ink`, no fill; a hit leaves a nought stamped in place
(`lights-nought`, `--transition-slow`) then fading, on scale and opacity
alone: drawn in one stroke by a mask swept round it, it was repainted on
every frame of the race and cost a slow phone a third more work a hit
(measured 25/12/2026, report 66). It stands on `.hit-layer`, over the squares
and on a layer the board always holds: animated inside the square, it made
Safari on an iPhone show the light again for an instant. A trap shakes the
grid and hatches its lines with felt for its second. On a fine pointer each
square prints its key flat in its corner. The wall counts in tally marks,
one drawing per lane shrunk by its own viewBox, the bundle still open in
`--primary` while the race runs, in `--wrong-ink` under a trap.

### Matchsticks (`MatchstickRow`, `MatchstickBoard`)

Pine matches with red heads on paper, every empty place a faint groove. A held
stick is raised off its place with a shadow and a coral edge, and the grooves it
may land in take a dashed die-line; a move is drawn with its old place dashed in
coral and the stick ringed in green, travelling into place only on the reveal's
solution (`isStill` everywhere else). The board takes every pointer itself and
hands it to the nearest place, measured to the whole stick: a stick is picked
up within 24 drawing units (about half a stick) and dropped into the nearest
empty groove within 30 of its centre, so every place answers the whole of the
drawing closer to it than to any other — the largest press that collides with
none, which is what a small phone needs. Dragged, the stick rides under the
pointer with the grip it was taken by, its shadow falling further, and turns to
the groove it would land in, which inks its die-line in coral; the turn is the
one motion and takes `--transition-fast`, so reduced motion snaps it. The
react-aria presses are invisible boxes laid over the drawing in its own
proportions, there for the keyboard and a screen reader and ringing the focus,
so the sticks stay the only thing drawn. A
seat's move on a reveal chip is printed on a slip of `--card`, since a match is
always laid on paper.

### Shades (`SwatchChip`, `SwatchShown`, `ColourPicker`)

A paint chip: the colour on a card at a fan deck's 4 : 5, its field inset
rather than padded so it keeps its margins at any size, an empty dashed socket
once the colour has hidden. Every chip sits in a size container and takes
whichever of the row's height or width runs out first. The picker is a tone
square over a hue strip, thumbs at touch size, with the chip previewing the
colour beside the press; in a box wider than tall the press moves beside the
square. The reveal captions the colour, and each seat's row carries its chip.

**The comparison chip** (`SwatchChip` with `against`) is the same chip with
its field split across the middle: the colour shown on the top half, the
seat's on the bottom half, one rule round both so nothing seams a guess that
landed. A near guess reads as one block, a far one as two, at any size — which
a 30px chip beside a 480px one never did. The guess is laid up over the
bottom half once the chip has landed (`guess-laid`, a `clip-path` wipe dealt
in the order the chips land).

**The reveal is the table's colours** (`SwatchGuesses`). On the wall and the
console every seat that sent one stands as a comparison chip, nearest first,
its pawn and name on one line under it (cut on an ellipsis) and what the
round paid it under that. The name clears the chip's chipboard edge, a shadow
drawn under the chip's box, by `--space-2xs`: the bare 0.15em row gap set the
pawn's head on that edge, and the name read as glued to the chip. It replaces the podium and the tally: shades pays
nothing for speed, so nearest first _is_ the round's order, and the first
three carry their place before the pawn. The grid deals itself into the box
the colour and the heading leave (`useFittedGrid`, a cell 1.7 times as tall as
wide, capped at 9rem so no guess outgrows the colour); the wall takes the
columns it dealt and never scrolls — 24 seats measured from 52px cells at
1024×768 to 195px at 4K — while a console floors a cell at 4.75rem and
scrolls the grid inside its box (24 seats dealt 26px cells into the console's
round card at phone width). The colour's own chip shrank from 48 stage units
to `clamp(9.5rem, min(28 × --stage-unit, 30cqh), 20rem)`, and stays the
largest chip. A standing wall splits its height evenly between the colours
and the standings, a narrow one hands them as much as the standings, up to
52dvh. A player's own reveal chip is held to 18dvh so Ready stays in the first
screen at 360×640.

**A player's screen holds every guess against the colour** (`SwatchSheet`),
after the Ready press. One sheet in the colour shown replaces the podium and
the chips: the colour runs unbroken down its end, each seat's guess is a
square-edged block laid against it, and the place, pawn and name stand on the
row's green — paper for a seat paid nothing. Nothing is ever inked on a colour
nobody chose: the points and the word _La couleur_ stand on paper tags. A chip
in a row was a third colour and two thirds frame; here a guess is 44px wide at
320 and 64px at 390. The reader's row is ringed inside the sheet.

### Most likely (`SeatTile`, `MostLikelyTally`)

The line on a paper card, the seats under it as pieces on `--track-a` — pawn,
name, _You_ under the voter's own — in as many columns as 10rem fits. One
press votes: the seat pressed rises onto the saffron piece (`--tile-2`) in a
board-ink ring and the rest sink into their sockets, the answer tile's spent
state. The reveal counts: a row per seat somebody voted for, most first, one
dot a vote, the room's choice on saffron in the title voice, the reader's own
ballot in the _yours_ keyline with _Your vote_ under the name. A round that
chose nobody says so above the rows and draws no scoreline under them.

### Close enough (`QuantityField`, `EstimateQuestion`, `EstimateLine`)

The question on a paper card, the unit printed inside the end of the answer
slot so the number reads as a quantity while it is typed, digits grouped as
they land. The press is never disabled: a number field commits on blur, so a
press read off a stale value would send nothing. The reveal draws a ruler
centred on the answer, a tenth to ten times it on a log scale, solid inside
that range and dashed beyond it; a guess past either end stacks at the edge
rather than stretching the scale. Pins sit on lanes 5 % apart so close guesses
do not cover each other, a spot-on guess on the saffron piece (`--tile-2`),
and the nearest-first list under it carries each seat's figure. A country's
population or area mounts its outline above the name, as the quiz mounts a
silhouette, and it is the first piece any screen gives up for room. A
summit, a tower, a river or a price shows its photograph in the same place,
printed on the card like a flag, its frame at the file's ratio before the
file lands and the image fading in; a wall lying down sets it beside the
name, and a phone answering upright shows none. The display
face draws U+202F almost zero wide, so grouping uses U+00A0 instead.

### Waits: `NoticeCard`, skeletons, `WaitingStatus`, `Spinner`

**A wait is a paper card, never an anonymous spinner.** Every player-side wait
(host away, round not running, …) is a `NoticeCard` (`player-round.tsx`): a
`card` lying face up, the title in `billboard` sized down, an optional detail in
`body` / `--card-muted`. The reflex wait is the same card under the reflex lid's
saffron band, with no groove — this round must show no clock.

**The host away takes the round, never the result.** While a round runs, the
card replaces the round whole: nothing on it can be answered. On the reveal
and the final board it opens at the top of the first screen instead — first
in the round's block, or first on the final board — and what the round turned
out to be stays readable under it; the hold that counted to the next round
closes with it. It opens as a fold (`fold.opens-in-column`, first in its
column, so it hands the gap back below it), in place rather than as a swapped
screen.

The order of preference before any spinner: draw what is already known; say it
in words; draw the shape of the screen to come (a skeleton); reserve the box
and let content arrive (cover art). _Known_ means known: the console's stage
draws no invitation from the address bar, because one was only right for a
lobby without teams — a reload mid-round, or a wall whose table sits down in
teams, flashed it before the real stage swapped in. Until the first snapshot
it is the lobby's skeleton instead (`ConsoleSkeleton`): the code, the QR and
the links as bones of `--socket` breathing toward its line (`_skeleton.sass`
over `@adrienlcp/styles/skeleton`, still under reduced motion) — never the
brick's sheen, which crosses each bone at a speed its width sets, so the QR
and the presses under it read as sliding sideways — the empty sockets of the roster,
and the words a lobby always shows. `/host/new` lays it down while the room
is asked for, the console takes it over without laying it down again, and
the first stage lands whole under a still copy of it fading off
(`isHeldUntilReplaced`), whatever phase it is: a reload mid-round crosses
from a lobby's shape to the round, which reads as a load and not as a wrong
screen. The wall's pairing title waits for its code the same
way, rather than sitting centred and jumping when the code lands.

**Every other wait is a skeleton too, and no wait spins.** The wall before its
first view draws the same `ConsoleSkeleton` and fades it off the same way
(`wallStageLanding` returns `faded-over`: a swap left it on the root's quick
`page-leave` and it was gone in two frames). A seat before its first view —
the seated screen's chunk loading, then its snapshot — is `SeatSkeleton`: the
chrome with the code written, the lid and the seats as sockets; the chunk's
fallback copies the whole page as it goes (`isPageReplaced`), since the page
leaves with it. _Play now_ swaps the lobby for the countdown's token
standing empty, which the first numeral is struck on. The cold load of a route,
before its chunk, draws no blocks: its shape lives in that chunk, and a
guessed one — a heading, a panel, a press — announced blocks the page never
had. It says _Chargement…_ in muted words after a beat — written into the
shell itself, so they stand before the bundle runs, in the language the shell
is served in — and the page's own skeleton takes its place through the view
transition once the words have left. The map waits
under its sea breathing, and the admin's lists, stats and report
detail under rows and sheets of their own classes (`admin-skeleton.tsx`). A
skeleton replaced in place fades off a still copy as it unmounts
(`useFadesOffWhenReplaced`); one drawn where the screen already stands waits a
beat before fading in (`skeleton.waits-a-beat`, the brick's `after-a-beat`),
so an answer inside 250ms shows nothing new. What a skeleton says to a
screen reader is `WaitingStatus` from `@adrienlcp/react`: out of sight, its `role='status'` mounted empty and filled
after 250ms, so the change is heard. `Spinner` is decorative geometry, only
ever composed — the folded press pending on itself.

A verdict line above a field reserves its height and mounts empty (`.banked`
holds `1.75em` of `caption`). A wrong guess in a retry mode is `--ink-muted`,
never `--danger`: proof the frame landed, not a warning.

### App menu and connection

`AppMenu` is an icon piece fixed to the corner, inside the stage's max width,
on every screen at every phase; it carries the exits a round must keep in
reach and, while a round is framed, _give it away_ at its head. It opens the
same leaflet on every screen. On the console's desk the corner holds a second
press before it, _Settings_ — a cog and the word, `aria-expanded` over the
host's panel (_The setup_ above) — of the trigger's own family, and
folded into the line as the console arrives (`LeavesInPlace`). Each stays held
down, on `--track-b` and recessed, for as long as what it opened is open, and
the two never stand open together: the menu opening puts away a panel hung
over the stage. `--menu-width` measures the corner whole. The connection
sentence takes no room on screen: its `.alert[role=status]` is announced and
never drawn, and while the socket is not open `.app-menu` carries
`data-connection` and the trigger turns saffron (`--spine-reflex` on
`--on-spine-light`) with its dot pulsing — the words are the menu's first line.
The rest reads in one order on every screen, so a row a screen lacks leaves
no gap: what the round and the room ask for, drawn only while they ask — the
seated host's _Reveal_ and _Pause_, the room's volume, the invitation at a
table playing — then the seat (name, pawn), then what every screen has
(language, theme, full screen, install), then the jobs only somebody running a
table reaches for — _Become the room's screen_ and _Show a table's QR code_,
at a front door alone and under no heading, since each row says what it does
— and the exits last. Those two jobs sat above the language until
2026-11-05, and every visitor opened the menu past a job one screen of the
evening does once.
Under full screen, _Install Mêlée_ is an outlined row shaped like the wall
door where the browser holds an install dialog, a muted caption with the
Share glyph naming Safari's two steps on an iPhone or iPad, and nothing
anywhere else — the front door promises no install, so this is offered and
never pushed.
Under the name, a seated screen carries _My pawn_ (`MenuPawn`) at every phase:
a disclosure row printing the pawn and its colour's word, opening on the same
twelve as the press. A seat in a team reads _My team's pawn_ and a line saying
the whole team changes with it; while a round plays the twelve sit at half
opacity over _It changes between two rounds, not during one_, since the server
refuses a recolour then, and a refusal prints in the field-error stamp in the
line's place. The wall and a console only running the room carry none.
At its foot, small centred caption lines read as one footer, tightened against
each other: the credits at a front door, the legal notice everywhere but its
own page, and the build. A link out of the site opens a tab of its own, so no
room's socket closes for one.
On the wall the chrome goes idle
(`data-idle`) and returns on the first pointer, key or focus.
`ConnectionStatus` tells its four states by shape and motion, never by hue.

### Leaflet: popover or sheet

`Leaflet` is what a trigger opens — the menu, a seat's move. At or past the
split it is a popover beside the trigger; below it, a sheet rising from the
bottom edge across the whole width, its controls held to a 30rem column, its
top a grabber a thumb pulls down (past a quarter of its height, or flicked).
A press on the scrim or Escape closes it too. Below the split a box hung from
a top corner is out of a thumb's reach and too narrow for the host's menu,
which ran to a scrolling 520px card. Both faces are `PopoverSheet` from
`@adrienlcp/react-aria`, given the split (`WIDE_SCREEN_QUERY`) and the
rulebook's material: the package holds the overlay, the rise, the grabber and
their keyframes (`styles/_sheet.sass`), `leaflet.sass` the look. The sheet is a
plain modal with its own rise, not react-aria's `Sheet`, which enters through
the browser's smooth scroll and takes over half a second.

A sheet pads by the page's own gutter, never
the board track's: the track widens `--gutter-left` and `--gutter-right` on
`:root` to keep the page clear of it, and a sheet covering the track inherited
56px a side at 390 — 278px of controls out of 390 — for an edge it hides.

### Handing the console over

The room's screen never shows a control, so there is no switch making a
console the room's: the console is handed to another screen instead (_Run the
table from another screen_, a disclosure under the menu's wall doors: the
square on a white card at the invitation's menu size, a muted line under it,
_Copy the link_, never the address printed — it carries the token), and the
screen that handed it over becomes the wall. A console that took over from the
wall keeps every answer folded behind _Voir la réponse_.

On the wall, the board track renders beside `<main>`: inside it, the page's
leftover transform would run it down a lobby long enough to scroll. The board fills in behind its
top row, so a scrolling lobby passes under the cases rather than through their
gaps.

### The wall's composition (`wall-page.sass`)

**The wall picks its shape by its ratio, never by its width** — it is never
held in a hand, so the console's split at `$wide-screen` says nothing about it.
Taller than wide (`aspect-ratio < 1`), the reveal and the final board are one
column across the width the track leaves: the answer and what the table said
over the standings or the teams' trays, the winner over the best seats, _By
game_ and the board, a board past twelve seats in two columns across the
width, dividing what the winner and the games leave — Petit Bac's sheet included; only Atlas keeps the console's own upright
column, its map first. A square wall (up to 13/10) cannot stack an answer over a
table of teams: there the trays stand in one packed column beside it and what
the table said is one chip a row. Lying down the wall keeps the console's
split, the race on a wider column (1.35fr / 1fr), and Think alike's answers
table on 1.75fr beside a ranking past twelve seats in two columns: on half the
width each answer's names broke mid-word. A narrow wall (810×1440)
keeps its standings under the answer and draws no score track.

**Think alike's reveal is a table, one row an answer**, the most shared on
top: the count large in the game's spine, the word, every author as a pawn
and name chip on the same row, and what each was paid at its end. The answers
written alone share one dashed row, the word before each chip, and the blank
seats a quiet last line. The whole table is set in ems of one font size
(`useFittedFont`), the largest a still copy of the table fits its box at —
24 seats of twenty-letter names fit 1280×720 at 13px and 1920×1080 at 21px —
so the wall never scrolls and a console with no wall scrolls past a 14px
floor. Under 36rem of width a row takes two lines, the word and its pay over
the chips. The rows come in from the foot, the biggest crowd last; a regroup
glides a row's height as chips open or close their width, and a row leaving
fades and closes its room — margins between rows rather than a grid gap,
which a closed row would have left open.

**Every block stands in the middle of the box it is given**: the answer and
its chips are one block, the title and the race another, and on a standing
wall the two are centred together. On the wall the chips and the standings
are sized off the stage unit and the standings' width (`container: standings /
inline-size`) instead of dividing their box by their rows: a few chips stretched
over a full height were set at the top of an empty field, and on a 1080×1920
panel the podium stood in a third of the width while the bottom half of the
screen stayed blank. The ruled board's rows are still held to a share of the
screen's height (`--standings-height`), so a full table fits. The race's heap
under its three steps divides what the steps leave the same way, two columns
filled top to bottom (`--rest-count`), and a team's seats stand two abreast at
the text floor under its head: one chip a line put the third of three trays
of eight under a 1280×800 wall's edge. A narrow standing wall splits its
height two to three between the answer and any standings — the panel is a
size container, and on an `auto` basis it collapsed under the list.

**A name breaks between words and nowhere else.** A podium step clamps its
name to two lines and ends a word longer than the step with an ellipsis —
`overflow-wrap: anywhere` cut a two-word name into four lines on a portrait wall. A final board's cards — its own and the best seats' under a winning team —
clamp at three, since two cut the surname off _Marie-Charlotte Smith_ on every
screen. Two pawns stand on two steps
and one on one, rather than beside an empty step, and a Petit Bac seat's name
yields its width (8rem) before a category does.

### The table (`TableLobby`)

A room of teams in its lobby, on the wall — direction D, chosen 2026-10-22
(`.impeccable/directions/board-lobby/`, local).
The track is already up, every team's pawn on the start. Centred inside it: a
**lid** (`box-lid`) with the evening's name — _Soirée en équipes_, or the one
game's — how it is won, the line-up as spines in the order the box deals them,
and the invitation laid on the lid's own grid (`display: contents`): the code
token and the words beside it on the last line, the square down the right
edge at up to 30 `stage-unit`; under 34rem of lid, the square on the left on
11 parts of 20, the code and the words stacked beside it.
Under the lid, the seats no team holds yet in a dashed recess, then one tray
per team. Before the deal the trays are empty recesses with their band — the
arrivals above already say why; a team left empty after it shows one dashed
place. Names wrap inside their tray, never under an ellipsis.

The lid and the arrivals keep a 72rem column; the trays widen past it by 15rem
a team, to the U's width. Measured at 1440×900 and 1920×1080 with 15 seats in
3×5 and 5×3, and 24 in 6×4, before and after the deal: nothing scrolls. The
code is 9.5 stage units on the lid — `.room-invitation` declares its own size,
so the lid sets it on the invitation, not on itself. A query written on the
lid answers its parent, and one written on a piece of the invitation answers
the invitation, which is `display: contents` there and never matches — so the
lid passes both sides their sizes through custom properties.

**The wall never scrolls, at any size.** The page is held to the screen and
the seats give way: the arrivals and every tray cut their own chips whole
(`useWholeChips`, which also fits again when a seat arrives or is renamed),
and a list that cut any ends on a `+N` pill, the board's crowd count. They
share their column in `minmax(0, auto)` rows, never a flex column: a list
hiding chips gives the others room and never takes it, where a flex item
shrinking by its size handed the trays' cuts to the arrivals and back.

A wall standing tall (narrower than 2:3, from 45rem wide — a 1080×1920
television on its side, or 810×1440) stands four trays two by two and five or
six three by two, and grows the heads and seats with the seats' own width
(`cqi`, so a board laid round the stage shrinks them with it): four trays
abreast left half of a 1080×1920 wall empty round names broken over two
lines. Measured 2026-11-12 with 24 seats of 17 to 20 characters, two, four
and six teams, before the deal and with a 40-case board, at 1080×1920,
810×1440 and 2160×3840: nothing cut, nothing scrolls, 4K exactly twice
1080p. Every other wall shape is unchanged.

The seats' column under 30rem is a phone held up as the wall, where 24 names
cannot all be read: the arrivals drop to `--text-xs` and the height of their
line, a tray is its band, its pawn, its name and how many sit at it (each seat
reads its own team on its own screen), and before the deal the empty trays go,
the arrivals' heading already saying a draw is coming. At 390×844 with 24
seats, the lid and six names over `+18`; after the deal, four trays two by
two. Lying down under 36rem tall (a phone lying down) the lid takes the wider
side (1.6fr) and the seats the other, under the menu's corner, the header
going as at a reveal this short; the square follows the height down (30
`stage-unit`) and the lid's rows close up. Measured at 844×390, 740×360,
667×375 and 932×430: the lid fits, four to seven names.

Under 34rem the code is set to its column, never broken: four of its widest
letters stand 2.98 times their size beside the token's `--space-xs`, which is
26px at 390 wide beside a 124px square. Kept: nobody reads a phone-sized wall
from across the room, square or code, and the table gathered round it reads
both; the square stays the largest object.

It carries no control: it is the wall's alone. The draw, the team count and
the games are the console's.

## Do's and Don'ts

### Do:

- **Do** read every colour from a token, in both palettes; a literal colour in a
  component breaks one theme silently and nothing type-checks CSS.
- **Do** keep `@layer reset, tokens, base, components` declared in
  `index.html`: a layer's position is fixed where its name first appears.
- **Do** make every control a piece (`piece` + `pressable`) and every read
  surface a card (`card`); print on paper with `paper-inks` (which `card`
  includes) or `box-lid`.
- **Do** give every shadow the same offset on both axes, in the ink of the
  ground it falls on: `--table-ink` under paper, `--card-ink` on it.
- **Do** say _yours_ or _won_ by pulling the card forward, and _nothing_ by a
  dashed contour — never by a new colour.
- **Do** style state from react-aria's `data-*` attributes, hover only under
  `(hover: hover) and (pointer: fine)`.
- **Do** turn any label that would frame a heading into a `VisuallyHidden`
  prefix of that heading.
- **Do** name which of two ellipsised texts in a row shrinks: a name is atomic
  where a title is not, so the payload is `flex: 1` and the name carries a
  `max-width`; a state word beside a name is atomic and the name ellipsises.
- **Do** carry a row's state as a word in `label`, with the ink seconding it.
- **Do** leave ranks and scores out until `hasAnybodyScored` says there is
  something to rank.
- **Do** run `e2e/choice-fits.spec.ts` after touching any round screen, and
  break a new check on purpose once.
- **Do** write duration references as `var(--transition-*, 0s)` — never a
  literal fallback — so reduced motion survives a missing token.

### Don't:

- **Don't** repaint the board for a phase; ink the round's marks.
- **Don't** put a kicker label above a heading. The quiz category is the only
  visible line above a question, because the table reads it.
- **Don't** let a question and its choices scroll, at any of the measured
  viewports, or shrink a question under 14px to get there — repair the content
  instead (the 275-char choice became 123).
- **Don't** tell anything apart by colour alone.
- **Don't** dim with opacity; rule, recess or mute the ink.
- **Don't** set danger as tinted text; stamp it.
- **Don't** use near-black grounds, neon accents, glows, gradients, blurred
  shadows, rounded corners, or a period pastiche.
- **Don't** cast a shadow straight down: a vertical offset is the box this
  world replaced.
- **Don't** animate anything inside a running round except the clock.
- **Don't** invert the QR card in the dark palette.
- **Don't** give a framed screen the page entrance, or a size container
  `flex: 1`.

## Motion

One authored moment per event, all of it collapsing under
`prefers-reduced-motion` (`@adrienlcp/styles/reduced-motion.css`; every
duration falls back to `0s`, and `MotionProvider` sets Motion's
`reducedMotion="user"`). `--ease-out`, the shared default
`cubic-bezier(0.16, 1, 0.3, 1)`, is a piece set down, fast then settled.
Durations: `--transition-fast` 140ms, `--transition-base` 260ms,
`--transition-slow` 520ms.

CSS carries a state change and a one-shot entrance. A move that can be cut
short or follows a layout change is **Motion** (`motion/react`, `m.*` elements
under `LazyMotion`, the engine loaded off the entry chunk) on a spring from
`presentation/motion/springs.ts`: `glide` for a piece travelling to its next
place, `land` for one arriving. A spring keeps its velocity when a second
press retargets it, where an eased transition restarts from rest; its `bounce`
is a settle past the mark, never a ball. The same two springs are CSS easings,
`--ease-glide` and `--ease-land`, sampled as `linear()` (`springs.test.ts`
holds them equal) and played over the duration tokens: the travelling rows
(`useRowsTravel`) glide on the one, a seat set down lands on the other.

**The player's round is never held up by motion.** A question and its choices
are on screen at their first frame; what follows a press — the payout, the
verdict, the standings — may take its time.

- **A game's box carried across pages** — `Travelling`
  (`presentation/components/travelling.tsx`): what one page shows of a game
  and the next shows again is named the same on both, by game and by part —
  the box, its name, its tagline, its band — so the rules link at a spine's
  end opens the spine into that game's lid, its name and tagline flying into
  the wordmark and the headline, and a chip in _the other games_ stretches
  into the band of the page it opens. The pair travels on `slow`, above the
  page lifting off and the one laid down; the picture it was lets go in the
  first half so its colour never tints what it becomes, and both keep their
  proportions inside a clipping box. React names only the pairs a change of
  page holds, so a shelf of spines costs nothing until one travels.
- **Whatever opens a table becomes its code ticket** — `TableOpener` and
  `TableTicket` (`presentation/components/table-ticket.tsx`): a ready-made
  lid, a line-up ticket, the door under the shelf or a game's own door,
  pressed, flies and shrinks into the code ticket of the console's skeleton
  on `/host/new`, which the console then keeps in place. Only the opener a
  press has started on carries the name, so a home page of thirty openers
  names one piece; the name is taken on the press's start because the link
  navigates on its end.
- **Joining grows one card into the next** — `JoinCard`: the home page's
  code card opens into the seat form's card. The name typed there then folds
  into the seat's chrome and _Table XXXX_ climbs beside it (`seat-asked`, a
  `replaceScreen` type, in `player-page.sass`), each word keeping its own
  size while its box shrinks around it. The seat skeleton writes the name
  asked for, and the room's first view waits for the flight to land
  (`useFirstViewAfterMove`): a carried piece taken out of the page mid-flight
  makes the browser drop the whole transition.
- **The invitation crosses to the band** — on a screen with a band beside
  the stage (_Room invitation_), the game starting carries the lobby's square
  and its code to the band, and a table sent back to choose carries them home
  (`lobby-left` and `lobby-reached`, the `replaceScreen` types `useRoomView`
  gives a snapshot that crosses the lobby, in `band-invitation.sass`). Each
  travels on `slow`, above the stage swapped under it. The band's pictures
  travel whole and the lobby's fade over them in the first half, off on the
  way out and on on the way back: cross-faded the whole way, the token thinned
  to let the field through. The token is four pieces, because the lobby's is
  taller by the press under its code: the letters and the caption each travel
  as themselves, the box alone is stretched to the shape of the trip, and the
  press shrinks into the room closing under the caption — the foot of the
  band's token stands in for it — and grows out of it on the way back. As one
  picture, the lobby's hung below the band's and wrote the caption twice. The
  words under the square wait until it is nearly over them. Only the real
  stage's invitation is named: a still copy of the stage holds a second one,
  and a name drawn twice skips the transition.
- **The theme turns over from the segment picked** — `turnFromPress`
  (`infrastructure/browser.ts`): the new scheme opens as a circle from the
  segment's middle over the old one, which holds still, eased in and out on
  `slow`; every colour transition is held off meanwhile, or the live new
  picture would still fade from the old colours inside the circle.
- **Page arrival** — `page-lay`, carried by the `screen` and `stage` mixins
  (`arriving`): the page is laid down top to bottom, a feathered mask sweeping
  down while it settles 8px, on `base` × 1.5. The mask staggers the blocks in
  reading order with no per-child delay, so a block mounting later — inside a
  round — never inherits an entrance. Filled backwards only: a mask left in
  place clips every shadow past the page's edge. Never on a framed screen.
  A page held through a round is held by `layout.arrived`, a zero duration,
  never `animation: none`: lifted at a reveal or a buzz, `none` gave the root
  a fresh `page-lay` and laid the whole screen down again, the player's at
  every reveal and a wide console's at every buzz. `none` stays only where
  the arrival is put off until there is something to lay down.
  The host's panel on a desk moves three ways, each the pace of what moves
  with it. Over the stage it grows out of its press and goes back into it
  (a fade, `scale` from 0.96 and half a rem of rise on `base`, `ease-out` in
  and `ease-in` out), the way the menu's leaflet does, and a second press
  turns it back half-way. Beside the lobby it slides in by its edge from past
  the screen's on `slow`, in step with the invitation gliding aside — by
  `inset-inline-end`, never a transform, which the compositor ran ahead of a
  stage laid out again each frame. Pinned beside a round, it comes and goes
  as a layout move: the stage is laid out again once under its old picture,
  and the panel slides from the edge. Off
  the desk the tab bar docks from its own edge (`page-enter`,
  `--panel-arrival-from`) — the foot
  standing up, the side lying down — held off it until the room's first view,
  where it stood a beat before the stage it serves. No
  scale and no overshoot: a page is set down, not dropped. The page being
  left lifts off rather than vanishing: every change of page is a view
  transition React plays around the outlet (`<ViewTransition>` in
  `app-shell.tsx`, keyed on `usePageKey`, so a switch of language is not one)
  whose page left fades on `base` (`page-leave`) **stacked above** the page
  arriving, which is shown as is — its own `page-lay` mask is the entrance. The browser draws the new picture
  on top, so without `z-index` the fade was hidden and every page change was a
  cut. The panel, the stage and the board's cases take transition names of
  their own only during a layout move (`data-layout-move`, set by
  `moveLayout`): named on a page change, each faded in on the browser's
  default instead of arriving. The desk keeps the scrollbar gutter for as long
  as a page change runs, because the viewport changing under it makes Chromium
  skip the transition. The console's panel is mounted from the first frame
  (`tabs={null}` before the room's first view) and waits past the edge,
  undrawn (`data-waiting`): where the table waits for its game it slides in
  once the stage has swapped in, the invitation gliding aside with it, and a
  press on _Settings_ made before the view is kept until then. The stage waits for that view
  the same way: empty, it is not laid down (`:has(> .stage:empty)`), so the
  room arrives once — panel, stage, menu and board together. The waiting desk
  takes the same two children as the room's, or the first view mounts the
  page again. The menu rises with every page it is chrome for (`page-enter`) —
  standing from the first frame, it was there before the page was laid down —
  and on a room's screen, console, seat or wall, it waits for the room's first
  view, or fades in a second later on a socket that never answers. A board
  already up when a screen arrives fades in with the page, in place
  (`data-arrived-with-screen`, `swap-in` on `base` × 1.5): drawn at once, it
  stood before the stage. A screen replaced inside one page plays as a page
  change (`replaceScreen`): the seat form fades over the lobby being laid
  down, and a room's loader over the room — rendered by `main.tsx` rather than
  by the router, whose swap cut it out. A fatal refusal off the socket — the
  table closed, a seat removed, a console taken over — is one too, set in
  `use-room-socket.ts`; a screen whose refusal sends it to another page (a
  wall let go, a console the wall had become) shows none and leaves on the
  page change. `replaceScreen` stands down while another transition plays,
  because starting one skips the one running; and the console that closed the
  room passes `isLeaving`, taking the refusal that answers it with no
  transition and no notice, so the page change taking it home plays whole.
  Off the desk the tab bar steps aside — for four tiles lying down, for a
  keyboard standing up — by sliding back off its edge (`stepped-aside`,
  `ease-in`) and docks again by the same transition, and the menu beside it
  moves at its pace. _End the game_, _Change game_ and _Close the table_ ask
  once before they act (`AskedTwice`), in place: the press fades into the one
  that confirms and the warning's row unfolds under it, so the menu grows
  rather than jumping. _End the game_ under a reveal trades its words alone,
  with no warning: the stage above it is fitted to its last pixel, and a row
  opening there would refit the standings.
- **A block arriving later** — on a screen already laid down. New content
  rises with `page-enter` on `base`: the player's hold, _Ready_ press and
  standings a beat after the card (`slow` × 0.6, with the payout), the game a
  countdown opens and the inner clock's target with its first tick, the
  next-round card, the paused card, the wall's word that the host is away,
  and each Petit Bac category put to the vote — its sheet keyed on the
  category, so the next is laid down rather than its rows rewritten under the
  last one's head. Lifting a pause shows the round again out of
  `display: none`, which restarts its entrances: the sheet left mid-vote is
  laid down again, and that is the intended return. A game's end sets its pawn
  down first (`page-enter` from 0.5em above at 1.06, `fast` × 5) — the winner's on the final board,
  each player's own beside its place — with the name or the rank rising
  `fast` after it and the line under `fast` × 2; the player's final standings
  follow a beat later (`slow` × 0.6), as at a reveal. A line, a chip or a
  press taking another's place fades alone (`swap-in`, `fast`): an answer
  sent, a half banked, a slate item, the standings and hold bar beside a
  struck card or a final podium, what a phase adds to the console's header,
  the presses of a reveal or a final board, an error line under a field or a
  door, the home page's resume link, the invite page's not-found, a spinner
  (under its turn), and on the host's setup a hint, a status, the board's
  value, the line-up's stamp and the held note. A seat joining
  a roster or a tray is set down from above (`page-enter` from `0 -40%` and 1.08, `slow` on `--ease-land`) — on the
  Players tab too, the first seat included, in the lobby only: a row the
  ranking moves would replay it. The Players tab's count is stamped on
  (`tick-stamp`, `fast`). The reconnecting pill rises a beat late (`slow` ×
  1.5), and the menu's trigger turns saffron and its dot pulses on the same
  beat, so a socket that answers at once — a seat's first — never flashes
  them, and the pill fades out on the line it last said once the screen is
  back.
  On the host's setup, a block a choice brings in rises with `page-enter` — a
  switch, strip or field a setting reveals, the blind test's strands, genres,
  decades or address form, Petit Bac's count or fixed list, the board's rules — and
  stands still when it was already there as its page or tab opened, which is
  the entrance (`useArrivedLater`); a row the host adds to a key, a label
  list, the challenge lines, Petit Bac's own categories or the kept line-ups
  rises the same way, once (`data-arrived`). A round's page opened before the
  room has echoed its entry slides in empty and its content rises as it
  lands, and the game tab's list slides back in from the side its pages leave
  by (`page-enter`, `base`). A
  placeholder standing before the room's first view holds the arrival
  (`animation: none` while it stands) so the page is laid down once, over the
  room. Not the player's round chrome: it remounts between framed and
  unframed phases, and a fade on mount would blink at each.
- **A panel tab opening** — `swap-in`, a fade alone on `fast` × 1.5:
  the panel is beside the game, and must not pull the eye off it. The switch
  is a layout move (`moveLayout`), so the tab left fades into the one opened
  inside the panel's own picture rather than cutting out. Off the desk a tab
  is the whole screen: it is laid down like a page (`arriving`) under the
  screen left, which fades over it (`replaceScreen`). The tab
  being left is hidden on `[data-exiting]`: react-aria keeps an exiting panel
  mounted until every animation on it settles, the entry fade included, so a
  quick switch stacked both tabs.
- **The map's zoom** — a press or a wheel notch glides 200ms on an ease-out
  cubic (`use-eased-map-view.ts`), each notch building on where the last was
  going; a finger, a pinch and a trackpad pinch land at once. Reduced motion
  jumps.
- **A piece in life** — lift under a pointer, sink under a press, on `fast`.
  Nothing else moves a piece. A spine going back into its socket, a lid's
  star and the menu trigger ease their colours on the same `fast` rather than
  snapping.
- **Pieces set out** — the home page's spines, tickets and lids arrive one
  after the other as it opens (`piece.shelved`, keyframe `piece-shelve`):
  each slides 1.25rem in from its row's start with a fade on `slow`, the
  first a `fast` in and each next one `fast` × 0.3 later. The shelf staggers
  ten, the tickets six — the folded row — and the ready-made lids eight, the
  featured one first; the rest land together, so a piece off screen never
  holds back one on it.
- **Countdown** — each second struck onto the token (`countdown-strike`,
  `base` × 3.5). In its last `base` the token lifts off, the last second
  still on it (`page-leave` to 0.94, `ease-in`, timed against the clock so it
  ends on zero: the round's snapshot lands a few frames after, too soon for
  an exit started there to be seen). The round it counted in is then laid
  down like a page (`page-lay` on the stage, the player's round or the
  seated console's choices), once: `data-round-dealt` on the page is the
  change from countdown to round (`useRoundDealt`), never the phase, so a
  wrong buzz handing `playing` back deals nothing again.
- **The floor changing hands** — a buzz taking it and a verdict handing it
  back are the same round resumed, so they fade and never lay anything down.
  The console and the wall swap their whole stage, and the snapshot lands as
  one screen replacing another (`replaceScreen`, from `useRoomView`). A
  player's screen never takes that transition — it holds every press for its
  length, and the race reopens with the floor — so the buzzer and the holder's
  pawn share one cell and `data-floor` fades one into the other, both on
  `base` and `ease-out`, the one brought out a `fast` beat late: on `ease-in`
  the button stood nearly whole under the arriving pawn. The button keeps its
  look while it goes, inert rather than disabled, and is live from the first
  frame of its return.
- **Reveal** — `page-enter` from scale 1.06, no travel, on `slow`, on the card and never
  the screen holding it (`reveal-panel.sass`, `player-round.sass`).
- **A total counting up** — on a reveal, each seat's score counts from the
  figure it stood on before (`CountedScore`, `from` read off the
  standings remembered before the reveal), a `base` beat late and over
  900ms, so it ends before any row travels. A screen arriving on a reveal
  draws the total as is.
- **The standings moving** — after the strike (`slow` × 3 of delay, time to
  read the podium first), a seat that changed places travels from its old row
  on `slow` × 1.5 and `--ease-glide` (`standing-moves`,
  `scoreboard.sass`); a climber passes over the rows it overtakes. The order
  before the reveal is the screen's memory (`useStandingBeforeTheReveal`), so
  a reload on a reveal draws the board in place. One column only. Team trays
  travel the same way, measured rather than counted in rows: trays are of
  uneven height and deal across columns, so each starts from the box the tray
  now holding its old place sits in (`use-rows-travel.ts`, Web Animations on the same
  tokens).
- **The running order reordered** — after a drop, every row slides from where
  it was drawn when the order was sent to its new place, on `base`. A finger's
  drop holds the rows where it left them until the new order is drawn (two
  seconds at most, then they step home), so nothing steps back for the round
  trip. react-aria writes a reorder to the DOM a commit late, so both wait for
  the rows to stand in the new order (`when-rows-drawn.ts`) before measuring.
  A row arriving or leaving, as a round opens, moves nobody.
- **The board coming and going** — switched on, each case comes in from the
  edge it lies along, a wave from the start to the finish (`track-arrives`,
  `slow` with `base` of spread), while the stage draws in to make room: the
  clearance is read off `--board-presence`, a registered number the root
  transitions on `slow` × 1.5. Switched off, they go back out finish first
  (`track-leaves`, `base` with `fast` of spread) and the stage spreads on the
  same total; the track stays mounted until every animation under it has
  settled (`use-track-presence.ts`). A screen arriving on a board already up
  draws it in place.
- **The board re-laid** — a new length under a track already standing is one
  layout move (`moveLayout`, started by the track itself, so the wall moves
  the way the console does): every case both lengths share travels to its new
  cell, the finish travels with the end of the course (it is keyed as the
  finish, not by its number), and the stage slides to its new gutters. A case
  only the new length has is set down where it stands (`tick-stamp`,
  scale 0.6 to 1 on `base` × 1.25, a `fast` beat late), and a case it dropped
  is picked up on `fast`.
- **A seat back at the table** — its pawn under _Next_ is stamped on
  (`tick-stamp` on `base`) as it stands up from its outline.
- **The payout** — the player's token set down a beat after the card
  (`tick-stamp`, scale 1.4 to 1 on `base`).
- **A mark earned** — a box's tick and its order badge, and a copy's check,
  pressed on (`tick-stamp`, scale 0.4 to 1: `base` on a box, `fast` on a
  button). A box's paper and band follow its lift on `base`.
- **Leaving** — exits run faster than their entry: a popover leaflet reverses
  its strike at `fast` × 0.7 (the sheet face has its own), and the bar
  offering to undo a round taken out keeps its line drawn through `page-leave`
  0.25rem upward (`base` × 0.6) before the region empties, its press dead
  while it goes. The arrival notice takes the whole `base` on `ease-in`: at
  × 0.6 on `ease-out` it lost half its ink in the first frame and read as a
  cut. An exit takes its own keyframe, never the entry reversed:
  the same name with a new direction resumes the finished entry, which ends at
  once and never reports its end.
- **The round's clock** — a CSS animation (`round-drain`) whose duration is the
  server's remaining time, drained from the fraction still standing and
  re-keyed on every snapshot; absent while the host is away. One groove
  everywhere (`--groove`, deeper than `--socket` in the dark so every phase
  ink holds 3:1 along it), drained in the phase ink, with the whole seconds
  beside it, rounded up and rendered once a second through the dictionary
  (`round.clock`): `m:ss` all the way down a clock of a minute or more, bare
  seconds under one, so the shape never changes mid-round. The full clock's
  figure sits unseen under it and holds the box at its widest, so the groove
  never twitches. The same clock counts the reveal's hold, along the foot of
  the console's stage. Under reduced motion the groove holds where the last
  snapshot put it and the figure keeps counting, being a measurement rather
  than motion.
- **The flip** — instant: the reflex stimulus is a colour change and nothing
  else.
- **Continuous motion** — `Spinner`, the reconnecting dot of
  `ConnectionStatus`, and the scenes under a running clock (`TimerShow`).
- **The scenes under the clock** — while a round's clock runs, the table's own
  pawns grow arms, legs and a face: they dance under a blind test and pass the
  time under a question (`timer-scene.ts` holds the list, one a round, in
  turn; `/admin/scenes` shows them all). On the wall and the console they
  stand on the question card where it is alone, and play at its foot beside
  the tiles or a field; on a player's screen the seat's own pawn dances under
  a typed answer. A scene is given the rows the round leaves and never one of
  its own, so nothing moves for it, and under 4rem it is not drawn. Never in
  Reflex, Inner clock, Shades or a game with a stage of its own: there a thing
  that moves is the game, or breaks it. No clip's tempo reaches a screen, so
  every dance keeps 120 beats a minute. Reduced motion draws the scene still.

## Sound and touch

**One sound, on the console only.** `presentation/audio/buzz-cue.ts`
synthesises the buzz: two square oscillators a perfect fifth apart (294 and
441 Hz) through a 2.4 kHz lowpass, a 200ms envelope peaking at 4ms. No audio
asset. Its peak is the console's volume × 0.3, and zero plays nothing at all.
It is armed by the same press that unlocks the clip. Eight screens at unknown
volumes would be noise, so no player screen sounds. **Nothing sounds on the
reflex flip**: each device flips on its own clock, and a honk from one machine
would score the devices ahead of it as false starts. The cue is keyed on a
buzz's `atServerTime`, which a reflex round never has.

**Three haptic patterns** (`infrastructure/browser.ts`): a 30ms tick for the
press, a 100ms thud for _the floor is yours_, two knocks (45–65–45) for _it went
to someone else_ — told apart by contrast, not length. Only a screen that
pressed feels the outcome. `useBuzzOutcome` hangs off `PlayerRound` and the
host console page, not the buzzer, because the reflex reveal unmounts the
buzzer before a slow player's result arrives. `navigator.vibrate` is absent on
iOS Safari, so every pattern says something the screen says too.

## Known limits

- A list past about fourteen players scrolls inside its own box.
- Sixty slate items scroll inside their own board.
- A 20-character name truncates to a few letters on the score track of a
  console held in a hand.
- Below the split a reveal shows one chip per distinct answer; which player
  said what is the player's own screen's, and the points are the track's.
- A player's reveal is not held to the screen: the answer, the round's block,
  the hold and Ready fill the first viewport, and the standings scroll under
  them at a fixed size. A wide screen lying down (`layout.$seat-spread`) is the
  exception: reveal, lobby and final board hold the screen there in columns,
  Ready always at the foot, and only the lists scroll, each in its box. On a
  short screen the podium keeps its first alone (under 40rem of height upright,
  50rem on a laptop), and on a track the pawn's strip heads the standings.
- The wait a table all ready arms fills the Ready press itself
  (`isHoldInReadyPress`), its label printed again on the fill: a bar
  arriving above the press moved it 31px from under the finger that had just
  pressed it, for a wait of two seconds — five, less the countdown's three.
  Only a room hold already drawn from the reveal on keeps the bar, so nothing
  leaves and lifts the page back up.

## Related

- [`PRODUCT.md`](PRODUCT.md) — who plays, where, and the constraints behind
  this world
- `.claude/rules/sass-architecture.md` — layers, pure and side-effect modules,
  both palettes
- `.claude/rules/design-system.md` — wrapping a react-aria primitive
