# Security policy

Melee is the code of <https://melee.adrienlcp.com>, run by one person. A flaw
in it — a player shown the answer, a screen that can act for another, a room
reachable without its code, anything that exposes what a player or a host
typed — is worth reporting, and gets read.

## Reporting a vulnerability

Write through the contact page, in French or English:
<https://adrienlcp.com/en/contact> (<https://adrienlcp.com/fr/contact>).
Please do **not** open a public issue for a flaw that can be used before it is
fixed.

Say what you did, what you saw, and where: the address, the screen and the
role (host, player, wall). A table code is enough to find a report; never send
a nickname or an answer somebody else typed.

## What happens next

- An answer within seven days, saying whether the report is taken.
- A fix shipped as soon as it is ready, on staging then production, and a
  line in [`CHANGELOG.md`](CHANGELOG.md) once it is live.
- Your name in that line if you want it, nothing if you do not.

There is no bounty: Melee earns nothing.

## In scope

The game at `melee.adrienlcp.com` and `staging.melee.adrienlcp.com`, and the
code in this repository. The guarantees a report may test are written in
[`docs/realtime-protocol.md`](docs/realtime-protocol.md).

## Out of scope

Denial of service by volume, findings on Cloudflare's own platform, and
anything that needs a device already in the attacker's hands. Test on a table
you opened yourself; never on somebody else's evening.

The machine-readable version is
[`/.well-known/security.txt`](apps/game/public/.well-known/security.txt).
