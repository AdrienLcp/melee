---
description: What each screen is for, which may scroll, what gives way first when room runs out, and the shapes every screen is checked at
paths:
  - "apps/game/src/features/host/**"
  - "apps/game/src/features/wall/**"
  - "apps/game/src/features/player/**"
  - "apps/game/src/presentation/components/**"
  - "e2e/**"
---

# Screen roles

Three roles, each with its own contract. The **role** decides, never the
device: a phone may be the host, a laptop a player.

| Screen                     | Is                                                                           | Touched?         | Page scroll             |
| -------------------------- | ---------------------------------------------------------------------------- | ---------------- | ----------------------- |
| **Wall**                   | the room's shared screen, read by everyone from up to four metres            | never            | **never**, at any shape |
| **Console, no wall**       | the room's shared screen _and_ the host's controls                           | pointer or touch | allowed                 |
| **Console, beside a wall** | the host's control panel: every figure and every setting, read by one person | pointer or touch | allowed                 |
| **Player**                 | one person's screen, read at 40 cm in glances                                | touch            | allowed                 |

A seat that arrived too late to answer the round (`takesLateAnswers`), or that
two others are duelling in front of, watches (`watched-round.tsx`): the stage the
wall draws, its clock in the first viewport, the standings under it on a phone
and beside it on a wide screen. A stage drawn there divides a height of its
own, set in `watched-round.sass`; a new game's is checked there too.

Every screen may scroll inside a box made to scroll — the menu, the setup's
side panel, a popover sheet.

Two floors hold on every role:

- **An answering screen never scrolls**: a question and its choices, the floor,
  a buzzer — anything pressed against the clock — sit in the viewport, on a
  player and on a seated console alike (`DESIGN.md`, _The No-Scroll Rule_).
- **A console with no wall is still what the room reads**: where it scrolls,
  what the room is looking at — the round's podium, the head of the standings,
  the next-round press — sits in the first viewport. Below 45rem tall, a table
  past eight seats keeps the score track to one line that swipes sideways.

**Lying down with 58rem of width and 33rem of height** (`layout.$seat-spread`),
a player's reveal, lobby and final board hold the screen: the page never
scrolls, the Ready press is always at its foot, and each list scrolls in its
own box. The reveal is three columns — the answer, the seat's own result and
the press; the round's list; the standings. A list added there goes in one of
those boxes, never in the page's flow.

On every other shape a player's reveal scrolls, and its first viewport owes the answer, the
round's block's head (_This round_ and the seat's own result), the hold and
the Ready press. The first three are in the flow; the press is laid **last**
and held to the foot of the screen (`position: sticky`, on a band ruled only
while stuck) over the rows scrolling under it, and rests after the last row
once scrolled to, so no row is under it at the end of the scroll. The same
goes for the lobby and the final board. A sticky held at the foot can only be
the last thing in its box: in the middle of the flow it sticks while still
below the screen, and leaves by the top. The round's podium lists every seat
the round opened on — the paid ones first, then the rest at nought — and is
never cut for height. The overall standings come after it, at a fixed legible
size, their own row held at the foot above the press's band
(`--ranked-you-inset-end`); nothing divides the screen by the room's size.
On a phone lying down, the standings take a column beside the round instead, and the
press keeps to the round's column, in the flow: a grid area bounds a sticky.

## Two blocks on every reveal

The round and the game are never one row. _This round_ (`round.thisRound`)
holds every figure the round alone paid — the answer, the podium with round
places, a seat's own `+35` — in filled pieces; _Overall standings_
(`round.overallStandings`) holds rank, pawn, name, ready mark, case, total
and the movement stamp, in ruled rows, and no figure of the round. Each opens
on the same ruled heading (`SectionHeading`), on every role — the round's
named after the entry it was played on once the line-up holds two
(`ThisRoundHeading`) on a player's screen, and _This round_ on the console
and the wall, whose header already names the game (`RoundGame`): both
named it, and the wall read the game twice.

A heading stands on its rows, whatever room is left: a block shorter than its
column is centred as one piece on the wall, never its rows alone — two rows
stood 330px under their title on a 1080p one. Somebody sitting down during the
reveal opens that block round its middle, and the title glides with its rows
(`glidesWhenRecentred`) — a translation, since easing the list's height laid
the stage out again on every frame.

## When the wall runs out of room

The wall fits by giving things up, in this order, before it ever scrolls:

1. the movement stamp beside a row (↑2, ↓1) — the standings travelling to
   their new places already says it;
2. the ready mark, last — it starts the next round, and the table needs to see
   who is holding it up.

Then rows shrink over the height budget (`standingsRowsOf`) down to the
`--text-xs` floor, then a list past twelve seats takes two columns, filled
top to bottom — lying down and on a narrow wall, never at 9:16, which has the
height for one — and at the floor a row's padding gives way before the row
leaves the box. Lying down, a wall splits the answer or the winner from the
standings at any width, a phone lying down as the room's screen included, and
under 36rem tall it drops its header at a reveal and on the final board. The
round's podium shows as many whole rows as its panel holds, up to every seat
it paid (`usePodiumRows`): the best three come before the answer chips, a
fourth row and the ones after it only take room no chip, answer or map wants,
and it falls to the first alone ("+ N autres"), then to the count alone.
The tally is cut in whole chips (`useWholeChips`), never scrolled. The other screens may use the same order
to stay legible.

The lobby gives way the same way: past eight seats on a short screen the
game's rules go, then the seats share the height left (`--seats` over
`--seat-columns`) down to the `--text-xs` floor, one name a line. A wall's
lobby is laid out by its shape, never its width: upright — three to four or
taller, a television hung that way included — the code beside its square
over the table; any other shape, the invitation beside the table, the code
over its square, the square held to the height the words leave it. Under
36rem tall the address under the square goes — the code's own line says it —
under 30rem the seats stand three abreast and the words under the square go,
their height the square's, and under 21rem the square goes too, smaller
than a camera reads: a square is never drawn under 2.5px a module. Under
19.5rem — a phone lying down under its browser's bars — the seats stand
three abreast at any width, four past nine and six past sixteen. A phone
stood up seats its table two abreast, three past sixteen seats, and four on
the shortest.

A lobby set round the track on a phone gives up the rules and the words over
the address, then the next game's spine; the code, the square, the address
and the head of the seats stay (`table-lobby.sass`).

**An address is one piece, and the published site's is longer than
`localhost`'s.** The code and the line under it are sized off the card they
stand on — its padding and stroke taken out, never a share of the invitation
— the address gives up its size before it leaves the card
(`--address-length`), and where the square prints the address whole beside
it, the code stands alone. A screen that prints the address is checked under
a host as long as staging's (`docs/browser-driving.md`, _A host as long as
the published one_).

**A code is checked at its widest.** Four `W` stand 2.98 times their size
and a dealt code is often a third narrower, so a card that holds today's
code says nothing of tomorrow's. Beside a code, the words keep a column of
their own (7rem round a track) and the square gives way first.

## When an answering screen runs out of room

A player's screen and a seated console, from countdown to buzzed, fit by
giving things up in this order, never by scrolling the page:

1. decoration and repeats — the answered pawns, a preview chip the thumb
   already shows, the header's copy of a turn the stage shows;
2. secondary text — a hint, a note, the category, the _latest_ end of a
   timeline (never the _earliest_, which says the direction), a label that
   becomes the field's placeholder;
3. size, down to `--text-xs` and a 44px press — the send press drops from
   large to the control height, a board (sticks, a map, the picker's square)
   shrinks to a floor of its own before any press leaves the screen;
4. layout — lying down (`framed.lying-down`, 13/10 and 28rem wide, so a
   phone upright under its keyboard stays upright) the question takes one
   side and the answer the other; a list of seats takes the columns its
   height allows (`seatColumns`).

Only a list that no clock presses may then scroll **inside its own box**:
Petit Bac's sheet and its vote, the slate's tile strip and _Toute ta
feuille_. The letter, the clock, _Stop_, the field and Précédent/Suivant stay
outside that box. Choices, a pair, the five events and the most-likely seats
never scroll — 24 seats at 320 wide end a long name on an ellipsis at the
lines its row holds instead.

**A keyboard is half the screen.** `--shown-height` (the visual viewport, for
an engine that overlays the keyboard) is the frame's height, the frame follows
the band that engine pans down the page (`--visual-viewport-pan`), a rule a
keyboard opens is `layout.shown-height-below`, never a bare
`@media (height < …)`, and with a field
focused the question, the field and the send press still sit in it: at
320×284 the seated console hides its tab bar until the keyboard goes down.
`DESIGN.md`, _A keyboard is half the screen_, holds the engines.

**A screen whose long side is under 500px plays nothing**: a closed Flip's
cover reads _Écran trop petit_ over the app (`LazyTooSmallScreen`), which stays
mounted under it, so unfolding finds the round again. The device's
screen decides, never the window: a keyboard up leaves an ordinary phone a
page as small.

## The shapes every screen is checked at

16:9 and 9:16, small and large, and a folding phone open or closed
(`FOLDING_PHONES`: near square, or short and wide — neither a phone upright nor a
wide screen, which is where a rule written for one of the two leaves a hole;
a closed Flip is out, too small to play on), for each role — the wall included at 9:16,
which is rarer than a television but real. **A television's own browser** is
one of them: a 1080p panel at twice the density hands the page **960×540**,
short and wide, read from three metres and never hovered, and a console runs
the evening there with no wall as often as a wall does — the room's and the
wall's viewports both hold it, and **960×480** too (the same browser with
its address bar up — a margin, not a measured TCL: the slate's side column
gives its two editors to the game tab there), and a
reveal there gives way by size (a smaller
worth, a clue's picture at a line pair, grids dealt into their box) and then
by whole rows cut (the misses, Most likely's tally), never by a box that
scrolls or a piece laid over another. The standings' own list
(`ol.scoreboard`) is the one box of the console's reveal made to scroll, past
about fourteen seats. At `MAX_PLAYERS_PER_ROOM` seats with
long names, both palettes, French (it runs longest). `e2e/choice-fits.spec.ts`
holds the viewport list and the overflow checks; a new screen joins it.
