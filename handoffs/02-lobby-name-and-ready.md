# 02 — Lobby: the partie's name, and who is ready

## Adrien's words

> Quand je lance une mêlée générale (mais sûrement pareil avec d'autres parties
> prédéfinies), je vois "blind test" parce que c'est le premier jeu, avant que qui
> que ce soit n'aie scanné le qr code, c'est nul et moche. Faut mettre le nom de
> la partie. Et "blind test" plus discret, ou dans le "3 2 1", ou je sais pas.
> Fais moi des propositions aussi.
>
> Quand la partie n'est pas encore lancée, on ne voit pas qui a mis prêt.

## What the code says

**Name.** In a line-up, `settings.game` is a copy of the entry `lineUpAt` points
at, so before any round it is entry 0 — the first game — and the lobby reads it
(`features/host/lobby-stage.tsx:283`, and the wall's lobby in
`features/wall/wall-page.tsx`). `RoundGame` (`presentation/components/round-game.tsx`)
only names a round. Find first whether the ready-made line-up's own name
(`features/host/ready-made-line-ups.tsx`, `features/home/ready-made-row.tsx`)
survives into the room's settings; if not, it needs a field on the wire
(`realtime-protocol.md`, `game-catalogue.md` before touching the seam — a
line-up is one game's settings per entry). A one-game room keeps the game's
name: there it _is_ the partie.

**Ready.** Ready is a seat saying it is back, checked on its row, in the lobby
too (`CLAUDE.md`, _Line-up_). It is not visible there for him: find on which
screen (console, wall, player — he did not say, check all three) the mark is
missing. Start from `presentation/components/ready-mark.tsx`, `seat-tile.tsx`,
`features/host/lobby-stage.tsx`, `standings.tsx`.

## Proposals to mock up

For the name:

- **A.** The lobby title is the partie's name (_Mêlée générale_); the first
  game's name is gone until a round starts.
- **B.** A.'s title plus a quiet row of the line-up's spines (`SpineMark`), no
  names.
- **C.** The game's name becomes the intro of the `3 2 1` — the countdown card
  says _Blind test_ as the round opens, which is when it is news.
- **D.** The game name stays in the lobby as a discreet chip.

Recommendation: **A + C**, B only if the title leaves room. A custom line-up
with no name shows its count and spines, never its first game.

## How to verify

Open a mêlée générale on staging-like dev: lobby on console, wall and a
player before anyone joins; then two seats ticking ready. Muted, filmed (the
title appears and leaves with a motion), seats checked at 24 with long names.
Lobby gives way as `screen-roles.md` says (rules first, then seat height).

Delete this file once landed.
