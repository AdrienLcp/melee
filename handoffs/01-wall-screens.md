# 01 — Wall pairing: loaders, instant landing, telling the screens apart

## Adrien's words

> Dans le panneau latéral, y a un loader quand on ajoute un grand écran ? Il est
> discret.. Et l'input est bien disabled ? Et côté wall, quand on clique sur
> "devenir le grand écran", la page met du temps à arriver et y a aucun
> indicateur et quelque chose load ou autre. Vaut mieux arriver sur la page
> direct et afficher un loader ou des skeletons.
>
> Comment reconnaître écran1 / écran2 (screen) ? Ajouter un bouton "identifier"
> comme sur windows quand on a plusieurs écrans ? Ou dessiner leur ratio ? Les
> deux ? Autre ? Fais moi des propositions.

His screenshot: the console's sound picker, title _Le son_, label _Joué sur_,
a three-segment strip `ICI | ÉCRAN 1 | ÉCRAN 2`.

## What the code says

**Side panel, adding a wall.** `presentation/components/wall-pairing-form.tsx`:
while `outcome === 'pairing'` the field is `isReadOnly` (line ~86), not
disabled, and the only loader is the button's `isPending` (line ~98). So the
answer to "is the input disabled" is: read-only, and the loader is the button's
own, which is what he finds too discreet. It is mounted from
`features/host/room-scene.tsx` (`WallDetail`).

**Landing as a wall.** The _Devenir le grand écran_ press (key near
`dictionary-fr.ts:2202`) opens `features/wall/pair-wall-page.tsx` /
`wall-pairing-page.tsx`, which holds `{ status: 'opening' }`, polls the pairing
code and only then `navigate(wallPathFor(roomCode), { replace: true })`
(`wall-pairing-page.tsx:142`). `features/wall/wall-page.tsx` already owns a
`ConsoleSkeleton` held over the first stage (`:365`, `fadeOffTheSkeleton`).
Direction: arrive on the wall's own page at once, skeleton up, and let the
pairing finish behind it. **Measure first** where the time goes (the code
request, the poll interval, the socket) — an unmeasured fix wasted a round once.

**Screen numbers.** `WallScreen.number` in `@melee/protocol/sound`; the picker is
`room-scene.tsx:283-310` (`host.roomScene.sound.wallNumbered`, `Écran {number}`);
more strings at `dictionary-fr.ts:3561` (`number`, `numberSpeaking`). Today the
only link between a segment and a physical screen is a number the wall itself
never shows.

## Proposals to mock up (he asked for them)

Under `ui-less-text`: no caption explaining any of it.

- **A. Identify** — a press beside the strip (icon, no sentence) flashes the
  number huge on every wall for ~2 s, like Windows. The one option that ties a
  segment to a real screen without the host knowing anything about it.
- **B. Ratio drawn** — each segment carries a tiny rectangle at the wall's real
  aspect ratio. Needs the wall to report its viewport (a protocol addition, a
  wall frame, never a host one). Tells a 16:9 television from a 9:16 phone, and
  nothing when two screens match.
- **C. A + B** — the ratio in the segment, the identify press once.
- **D. A standing badge** — each wall wears its number in a corner, always,
  small. Free of any press; costs a little of the wall's room.

Recommendation: **A, with D if the wall has a corner to spare** — A is the only
one that always answers, B only helps when the screens differ. Say so in the
index page and let him pick; build the one he picks in the same session.

## How to verify

Two walls paired to one room in a real browser, muted (`melee:volume` = `0`
before first navigation, `docs/browser-driving.md`). Film: the panel pending
state, the landing on the skeleton, the identify flash. Phone width for the
panel, 9:16 and 16:9 for the walls.

## Also

Record in `docs/` what was measured and decided. Delete this file once landed.
