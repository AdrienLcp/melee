# CLAUDE.md

**Melee** is a shelf of party games sharing one room, one QR code and one set
of screens: one screen runs the game and shows the code, everyone else plays on
whatever screen they have to hand. The games, by the kind the code uses:
blind test, buzzer, quiz, reflex, slate, atlas, challenge, inner clock,
matchsticks, timeline, black square, Petit Bac, swatch (_Shades_), most likely,
estimate (_Le juste chiffre_), higher or lower (_Plus ou moins_), mystery word,
longest word, make the number (_Le compte est bon_), think alike, five clues,
lights, rush (_La ruée_), puzzles (_Casse-tête_), to scale and pairs. What each
one is: [`docs/domain-vocabulary.md`](../docs/domain-vocabulary.md).

A phone is the common case, not the contract: the room code is displayed to be
read aloud and typed, so a laptop in the same room joins the same way. Nothing
user-facing may assume the device.

Two names, two scopes, and the distinction is load-bearing. The product owns
`@melee/*`, the `melee:*` storage keys and the repository name. A game owns
its own translation prefix — `blindtest.*`, `buzzer.*`, `quiz.*`, `reflex.*`,
`slate.*`, `atlas.*`, `challenge.*`, `innerclock.*`, `matchsticks.*`, `timeline.*`, `blacksquare.*`, `petitbac.*`, `swatch.*`, `mostlikely.*`, `estimate.*`, `higherlower.*`, `mysteryword.*`, `longestword.*`, `makenumber.*`, `thinkalike.*`, `fiveclues.*`, `lights.*`, `rush.*`, `puzzles.*`, `scale.*`, `pairsbrawl.*` — and nothing else. A string the next game would show unchanged is the shell's.

## Tech stack

pnpm monorepo · TypeScript 7 · React 19 (+ React Compiler) · Vite 8 · Hono ·
native WebSocket · Zod 4 · react-aria-components · SASS · Vite+ (Oxlint, Oxfmt) · Vitest.

**No Socket.IO, and no OpenAPI codegen.** Realtime is a raw WebSocket carrying
messages defined in `packages/protocol`; the small HTTP surface is defined in
the same package, schemas in `http.ts` and every path in `routes.ts`. One
answer to "where is the wire contract?" — codegen earns its keep when the client
cannot import the server's types, and here both ends are TypeScript in one
workspace.

**TypeScript 7** — the native Go compiler, viable here precisely because nothing
in this repo consumes the TypeScript JS compiler API (no `@hey-api/openapi-ts`,
no Storybook autodocs). Adding a tool that does means pinning back to 6.x.

**No Babel anywhere.** The React Compiler runs on Oxc —
`react({ compiler: … })` in `apps/game/vite.config.ts` plus
`oxc-transform-react` — which retired the `@babel/core` 7.x pin, the three
packages around it and the guard that enforced them. The two pipelines were
built back to back and emit a byte-identical payload. See
[`docs/component-shape.md`](../docs/component-shape.md).

## Commands

**A session that edits anything starts in a worktree of its own**
(`worktrees`): `pnpm worktree new <branch>`. It ends on a commit there, its
targeted tests green (`vitest run <file>`, `tsc` on the package), and on the
command Adrien runs: `pnpm worktree finish <branch>`, which lands then cleans up
(`land` and `clean` do one each). **Claude neither
runs nor follows a landing that plays the suite**; it comes back when Adrien
says a run is red. Markdown alone plays no suite, so Claude lands it itself.
**Never `git push origin HEAD:main` by hand**, and no `pnpm validate` nor e2e
on this machine: several sessions' runs together starve it.

**Production is Adrien's**: he deploys it, checks who is playing before and
that all is well after ([`docs/operations/production.md`](../docs/operations/production.md)).
Claude does none of the three unless he asks for it in the session.

`pnpm dev` runs the Worker under `cf dev` (3100) and the app (5273),
`pnpm test` covers protocol, core and server, `pnpm test:core:watch` is the
red-green loop. **Browser checks run on a local copy, never on staging**, which
spends the daily quota production plays on (`docs/browser-driving.md`, _Local,
never staging_).

**Quality and the player's experience decide, never what a change costs.** A
game, a merge, a redesign or a rewrite is weighed by whether the app comes out
smoother, more logical, more intuitive and more fun; the sessions it takes are
never an argument.

## The five rules that matter most here

0. **Nothing appears or leaves at once, and a change keeps what already
   moves.** Every page, panel, block and state enters and leaves with a
   motion (`sass-architecture`, _A state change moves_); a cut is a bug like a
   wrong colour. It is written that way from the start, and filmed
   (`docs/browser-driving.md`, _Filming a motion_) only when Adrien reports a
   jump.
   Adrien asked for this in five sessions running; it is never his to ask
   again.

1. **A player is never sent the answer.** Host and player have separate message
   unions; player frames are encoded _through_ their schema, so Zod strips leaks.
2. **The server owns time.** Buzz order is stamped on arrival; `player.buzz`
   carries no timestamp, and never will.
3. **State travels as a whole snapshot**, never a delta.
4. **A new screen is verified in a real browser, muted; a retouch is Adrien's
   to look at.** The app plays music at a stored volume defaulting to 80%: set
   `melee:volume` to `'0'` in an init script before the first navigation — see
   `docs/browser-driving.md`. A new screen that lists seats, answers or a board is checked **full**:
   `MAX_PLAYERS_PER_ROOM` seats with long names, at phone width — two seats
   never show an overflow. The wall never scrolls; what each screen may do
   is `screen-roles`.

## Rules (auto-loaded from `.claude/rules/`)

`realtime-protocol` (the wire contract, anti-cheat, adding a message) ·
`project-structure` (where a new file goes) · `abstraction-boundaries` (which
module may import which library) · `i18n` (adding a string) · `locales` (adding
a locale) · `react-components` (the compiler owns memoization, the `style` prop)
· `data-fetching` (a superseded request is aborted)
· `privacy` (no cookies, the /legal page stays true) · `search` (one
normaliser for a record search; answer matching is not one)
· `screen-roles` (what each screen is for, which may scroll, what gives
way first) · `design-system` (wrapping a react-aria primitive) · `sass-architecture`
(layers, tokens, both palettes, state attributes, motion) · `code-style` ·
`file-naming` · `comments` · `test-conventions` (tags, the socket harness) ·
`e2e` (build first, three journeys) · `worktrees` (every writing session
in its own worktree, landing on `main`, the clean-up, a server stopped by its
process tree)

Where the server stands against the company's SaaS rules, one row per rule
with the path that proves it: [`docs/saas-rules.md`](../docs/saas-rules.md).

## Never

- Write a user-visible string in a component — it belongs in the dictionary
- Write a colour in a component — it belongs in both palettes as a token
- Use `npm` or `yarn` — `pnpm` only
- Use `as any`, `as unknown as`, or any unsafe cast — `as const` is fine
- Use `// oxlint-disable`, `@ts-ignore`, `@ts-expect-error`
- Write `function` declarations — `const` arrow functions (overloads excepted)
- Create a barrel `index.ts` that only re-exports
- Send a player frame with bare `JSON.stringify` / `encodeMessage`
- Trust a client-supplied timestamp for anything that decides a winner
- Import an external library outside its boundary module
- Write a comment a better name would have made unnecessary

## Always

- `react-aria-components` for anything interactive — check for an existing
  primitive before writing custom HTML with hand-rolled ARIA
- Style from react-aria's `data-*` attributes, never a hand-composed state class
- Animate every visible state change, in and out — a mark a state shows stays
  mounted and its attribute opens it (`sass-architecture`)
- An object parameter when two arguments share a type — `fn({ from, to })`
- `type` for props, with a JSDoc on every prop that adds information
- A bracketed tag on every test — `it('[clock] …')`
- Break a new test on purpose once, and watch it fail
- Fix a reported bug on sight — where it came from is a clue, never a defence
- Before a handled report is deleted, its lesson is written in the global
  `field-lessons` skill, or the reply says why the fault is specific to this app
- Delete a report once its fix is on `main` — `pnpm reports delete <id>`, every
  row of that cause, on the environment it came from (`docs/observability.md`)
- One line in `CHANGELOG.md` for what a player or host can notice, and no other
  bookkeeping in this repository: no discovery written up
- **A game rule that changes takes its documents with it, in the same commit**:
  the rules text the app shows, and every line of `docs/domain-vocabulary.md`,
  `docs/glossary.md`, `docs/game-catalogue.md`, `docs/realtime-protocol.md` and
  `.claude/rules/` that states the old one — found by grep, corrected in place

## Language

Everything committed is **English** — code, comments, docs, commit messages, and
every translation _key_; chat replies to the developer stay in French. The one
exception is the dictionaries: French _values_ live in
`apps/game/src/presentation/i18n/` and nowhere else — save the country names in
`packages/core/src/countries/`, which the server also deals as a flag's answer —
which is why a user-visible string written into a component is a bug — see
`.claude/rules/i18n.md`.

## Domain vocabulary

**Room** (a 4-character code) · **host** (runs the room; its screen is the
**console**) · **wall** (a paired screen: no answer, no control, no seat) ·
**player** (holds a **seat**) · **line-up** (the evening's **entries**, each a
game with its settings) · **round** (`lobby → countdown → playing → buzzed →
revealed → finished`) · **answer mode** (how a round is answered). A round pays
100 printed points at most.

Before changing how one of them behaves, read its entry in
[`docs/domain-vocabulary.md`](../docs/domain-vocabulary.md), which holds the
reasons; the French word a screen shows is in
[`docs/glossary.md`](../docs/glossary.md).

## The blind test is the first game, not the product

Twenty-six games — twenty-four cards, a format being a game without one — share the room, the QR code and every screen, and the rule that got
them there has not changed: **do not weld a seam shut, and do not invent a
shared shape before there is a second case to measure it against.** **Read
[`docs/game-catalogue.md`](../docs/game-catalogue.md) before generalising
anything** — before hoisting a field to the room, splitting a union, or naming
something "shared". It holds the open seams, the shapes the remaining games fall
into, and every argument already settled.

## Work larger than a session

Its plan lives in `.handoff/` while it runs and is deleted when it ships;
nothing planned is committed. An idea refused for good takes a line in
[`docs/refused-ideas.md`](../docs/refused-ideas.md), read before proposing a
question source, a host or a new kind of room.
