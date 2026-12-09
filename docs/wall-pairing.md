# Pairing a wall: where the wait is

Measured on staging on 09/12/2026, from the menu's _Become the wall_ press to
the code on screen: **about 2.6 s**, none of it signalled.

| Step                                       | Time         | What the screen showed  |
| ------------------------------------------ | ------------ | ----------------------- |
| Press → `/wall` committed (chunk + CSS)    | ~1.0 s       | the page it was leaving |
| `POST /api/walls` (a fresh Durable Object) | 1.4–3.0 s    | an empty `<main>`       |
| Poll → paired                              | 80 ms a poll | the code                |

`GET /api/health` answers in 0.3–0.9 s from the same place, so the cost is the
object `walls.open()` spins up in its jurisdiction, not the network. It is not
cut here: the page arrives first and draws what it waits for.

- The menu fetches the `/wall` chunk 600 ms after it opens (`BecomeWallLink`),
  never as it opens: `e2e/menu-opens.spec.ts` holds that a press on the menu
  fetches nothing. A press inside those 600 ms still pays the chunk.
- `/wall` draws the invitation's own shape while the code is opened — the
  ticket's words, sockets for the code, the square and the address — and swaps
  to the code with a view transition.
- The console's pairing form dims and goes `aria-busy` while a code is sent; the
  field stays read-only rather than disabled so focus is not dropped.

## Telling Screen 1 from Screen 2

Adrien chose option C of the 09/12 mockups: each segment of the console's
_Played on_ strip carries the screen's shape, and a press beside the title
flashes every wall's own number.

- **Shape.** A wall reports `aspect` (viewport width over height) with
  `wall.reportShape` when its socket opens and once a resize has settled for
  300 ms. The server rounds it to a hundredth, keeps it on the connection (and
  in its hibernation attachment) and lists it on `WallScreen.aspect`; the strip
  draws it with the longer side one `em`.
- **Identify.** `host.identifyWalls` makes the server send every wall
  `wall.identify`. It is an event, not state, so a wall that reloads later does
  not flash. The wall holds its number across the screen for two seconds
  (`wall-identify`); the press only shows beside two walls or more.
- The wall already wore its number, small and muted, in its header
  (`.wall-number`, from two walls up): the flash is what makes it findable from
  across the room, not a replacement.
