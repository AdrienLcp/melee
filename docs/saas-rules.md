# SaaS rules

Where Melee stands against the company's SaaS rules, the CTO's list of what a
server, its data and its delivery must hold. One row per rule looked at:

- **held** — the code does what the rule asks, and the path proves it;
- **not applicable** — the rule is about something Melee does not have (an
  account, a tenant, a bill), and the path says why;
- **accepted gap** — the rule is not met and that is a decision, named in the
  row.

A rule nobody has looked at yet has no row. Add one as a change meets it.

## Server security (apps/server, packages/protocol)

| Rule                                                                                  | Status | Proven by                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **#116** A realtime connection closes as soon as its right goes                       | held   | `endConnection` in `apps/server/src/infrastructure/messaging/socket-handler.ts` closes a displaced console, a removed player, a dismissed wall and every screen of a closed room with 1008 after the fatal frame; `RoomObject.discard` in `apps/server/src/infrastructure/worker/room-object.ts` closes every socket. Tests: `[host-ownership]`, `[eviction]`, `[worker]`. |
| **#90** Clients kept apart; rights checked on every request, refreshed live on socket | held   | One Durable Object per room code; each socket attachment carries the room's `createdAt` and `connectionOf` refuses a socket of an earlier room on the same code (`room-object.ts`); views are encoded through the role's schema (`outbound.ts`). A removed player may still join again with a new `hello`: whether a removal bars that session is an open product call.    |
| **#122** Deny by default: no declared permission, no access                           | held   | `dispatch` in `socket-handler.ts` refuses every `host.*` frame unless the connection is a host **and** its `sessionId` is `room.hostSessionId`; the first frame must be `hello`, and a wall needs the host token.                                                                                                                                                          |
| **#92** Security headers on every response                                            | held   | `withSecurityHeaders` in `apps/server/src/infrastructure/http/security-headers.ts` (HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`) on every Worker answer, the same set in `apps/game/public/_headers` for the asset server. Test: `[security-headers]`. The content policy (#42) is still to write.                                   |
