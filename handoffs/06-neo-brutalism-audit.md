<!-- cspell:words maison gribouillis Prêt suivante Rébus -->

# 06 — Audit the neo-brutalist UI, and propose improvements in mockups

> « Tu penses que les layouts / la UI actuelle est adaptée à notre nouveau
> design système ? Ou il pourrait y avoir des améliorations en termes de
> UX/UI » — then: « Prépare le handoff pour faire un audit complet et des
> propositions d'améliorations avec des maquettes ».

The deliverable is **an audit and mockups**, not code: the session ends on an
index page of proposals for Adrien to choose from. What he picks lands in a
later session.

## Why now

Plan 89 (`docs/plans/89-neo-brutalism.md`, all six steps done, on `main` since
`80344d74`, staging green) moved every screen to the house palette, an ink
contour and a hard shadow — and **kept the old geometry to the pixel**: the
layouts were measured for the soft die-cut box, and the last session paid each
new 3px contour out of the padding so the 392 layout tests stayed green. It
holds, but a heavy-stroke style wants _fewer pieces with more air each_, and
the screenshots of that session showed where the old layouts fight it:

- **Pieces with no air left.** The round podium's rows keep `calc(0.22em -
  var(--stroke-bold))` of block padding (≈0.1px at the smallest size,
  `presentation/components/round-podium.sass`); the buttons' box, the seat
  chips, the timeline card, the slate's said chip and think alike's card all
  gave 3px of padding back (`presentation/styles/_control.sass` `box`,
  `_seat-grid.sass`, `timeline-card.sass`, `slate-sheet.sass`,
  `think-alike-answer.sass`).
- **Frames nested three deep.** A focused field (contour + 4px offset shadow)
  inside a bordered paper card inside the `round-card`: the slate's answer
  field at 568×320, the matchsticks prompt inside the seated console's card.
  The style reads best when one piece per level carries the contour.
- **Every chip looks like a press.** At 24 seats every roster chip has a
  contour and a hard shadow (`_seat-grid.sass` `.scoreboard li`), so the one
  press among them (the player's own seat, `own-seat-piece`) no longer stands
  out. The rule the old design had — _information is flat, a press is a
  piece_ — was erased by the contour.
- **A phone lying down.** The seated host's _Prêt_ beside _Manche suivante_
  share 168px in the reveal's side column at 568×320
  (`features/host/reveal-actions.sass`): the label now fits only by shrinking
  to 12px (`clamp(var(--text-3xs), 19cqi, var(--text-l))`), already cut on
  `main` before. A placement problem, patched with a font size.

These are the leads, not the scope: the audit covers every screen.

## Scope

Every surface, both schemes (day felt, evening aubergine), at the viewports
`e2e/choice-fits.spec.ts` uses (phone upright and lying down, 1440×900
console, a 1080p television wall), at a full table (`MAX_PLAYERS_PER_ROOM`
seats with long names):

- Front door: home, the shelf and its spines, a game's page, the composer and
  kept evenings, join.
- Console: lobby (picker, roster, QR), every game's playing stage, the reveal
  and its podium, the panel and its tabs, the final board.
- Wall: lobby, a round, a reveal, the final board.
- Phone: waiting room, an answering round of each answer shape (choice,
  staked, typed, point, order, move, the sheet, the boards), reveal, final
  board, the corner Menu and its sheets.

Per screen, judge against `apps/game/DESIGN.md` and the standing rules
(`.claude/rules/screen-roles.md`, `sass-architecture.md`): hierarchy (what is
read first, what is pressed), density and air, contour nesting, what is a
piece versus print, touch targets, the first screen holding the press, motion.

## How

1. `impeccable` first (critique / audit), as every UI task here. Read
   `apps/game/DESIGN.md` and plan 89 — the neo-brutalist mockups were
   deleted with `public/design/` in step 6, the system is in `DESIGN.md`
   now. `.impeccable/directions/` (main checkout, git-excluded) holds the
   earlier mockup indexes and why each screen was built that way.
2. Drive the app muted (`melee:volume` = `'0'` before the first navigation,
   `docs/browser-driving.md`). The quickest way to a full table at any
   viewport is the layout spec's mocked socket: `serveRoom` and the views in
   `e2e/choice-fits.spec.ts` render any screen with no server; a temporary
   `page.screenshot` in its `resizeTo` captured every viewport last time (not
   committed). A live `pnpm dev` stack is for the motion.
3. Write the findings as one audit document, ranked by what a player gains,
   each with its screen, a screenshot and the cause in the stylesheet.
4. Mockups for the findings that change a layout (not for a token tweak): at
   least two directions where the answer is open (the roster's flat chips, the
   reveal's action column on a phone lying down, the nested frames). Premium
   motion welcome (`propose-premium-motion`).
5. **One index page** linking every mockup with a plain `<a href>`, a name and
   one line each, served on `http://127.0.0.1:<port>/` and checked (the page
   answers, a link opens its mockup full page) before it is given — the
   impeccable decision page does not replace it. The reply gives the link
   twice: in a code block, then as a Markdown link.

## Where the output goes

- Mockups and the index: `.impeccable/directions/neo-brutalism-audit/` at
  the root of the **main checkout** `C:/git/melee` (git-excluded, where every
  earlier index lives), never in `public/` (nothing ships), never an artifact.
- The audit document beside them; a finding that is a plain bug (a cut word, a
  press off the first screen) is fixed on sight in a worktree of its own, not
  left in the audit.

## Done when

The audit covers every surface above, the index page serves every mockup, and
Adrien has the link. The session then deletes this file and its README row,
pushed from a worktree (markdown alone: no validate), since the audit and the
mockups live outside git.
