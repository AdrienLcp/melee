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

- The menu fetches the `/wall` chunk as soon as it shows the way to it
  (`BecomeWallLink`), so the press commits at once.
- `/wall` draws the invitation's own shape while the code is opened — the
  ticket's words, sockets for the code, the square and the address — and swaps
  to the code with a view transition.
- The console's pairing form dims and goes `aria-busy` while a code is sent; the
  field stays read-only rather than disabled so focus is not dropped.
