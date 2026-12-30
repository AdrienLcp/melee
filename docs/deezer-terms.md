# Deezer's terms, and where the blind test stands against them

The blind test draws every track, clip and cover from Deezer. This page records
what Deezer's developer terms allow and require, read on **3 December 2026**,
and how the code stands against each point. Read them again before a change to
what the blind test fetches, shows or keeps, and date the new reading here.

## What was read

| Document                                                                    | Version shown                |
| --------------------------------------------------------------------------- | ---------------------------- |
| [Terms of use](https://developers.deezer.com/termsofuse) (Deezer API, SDKs) | last updated 27 October 2026 |
| [Developer guidelines](https://developers.deezer.com/guidelines)            | no date                      |
| [Logo guidelines](https://developers.deezer.com/guidelines/logo)            | no date                      |

The terms define the **Services** as access to the API and plugins, and the
**Content** as the sound recordings, images and metadata Deezer makes
available through them.

## What they require, and where Melee stands

| Clause                                       | What it says                                                                                                                                      | Melee                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **II** Access                                | Access is granted on application, to developers Deezer selects and approves, with credentials kept confidential.                                  | **Not met.** `deezer-client.ts` calls the public endpoints with no application id and no credentials. No application has been filed.                                                                                                                                                                                                                                                                                          |
| **II.d, II.g** Quotas                        | Use is subject to quotas and rate limits Deezer may monitor; no figure is published.                                                              | Held as far as known: a pool is built once per round from a handful of calls, and the quota notes live in `deezer-client.ts` and `docs/game-catalogue.md`.                                                                                                                                                                                                                                                                    |
| **III.1** Private, non-commercial            | No revenue, subscription, advertising or other consideration from the Services or the Content without a separate written agreement.               | Held: Melee is free, carries no advertising and sells nothing.                                                                                                                                                                                                                                                                                                                                                                |
| **III.2** No combining with images           | Content may not be combined with visual or audiovisual images.                                                                                    | **Unclear.** The reveal shows the album cover Deezer serves beside the title; the clause reads as aimed at syncing music to pictures or video, which Melee never does, but its wording does not say so.                                                                                                                                                                                                                       |
| **III.3** Recordings through the Widget only | Users may hear sound recordings, excerpts included, only through the Deezer Widget, to the exclusion of any other access.                         | **Not met.** The speaker, and every screen whose sound its owner turned on, plays the 30-second preview in its own `<audio>` element (`apps/game/src/features/host/round-audio.ts`), never through the Widget. The Widget names the track, so no screen a player sees can show it, and its own use needs Deezer's approval (II.h). Adrien accepted the wider gap on 24 December 2026, until another source of music is found. |
| **III.4** No database, no local copy         | No separate database extracted from the Content, and no local copy, for the developer or its users.                                               | Held: a preview is resolved as its round opens and never stored (`fetchHostTrack`); a room keeps the round's metadata until the table ends (an hour after its last frame); the cover and clip routes pass the bytes back without keeping them (`fetchCover`, `fetchClip`). The bundled genre and playlist ids are a curation, not extracted Content.                                                                          |
| **III.6** No games built on recordings       | Sound recordings may not be used, wholly or partly, to create games or other applications that constitute or support a separate business.         | **Unclear.** A blind test is a game built on the recordings; Melee is no business and supports none, which is the condition the sentence attaches. The reading that the clause forbids any game is open.                                                                                                                                                                                                                      |
| **III.8** No AI                              | No Content in connection with an AI system, and no text and data mining.                                                                          | Held: `/mcp` describes the settings an assistant may fill and passes no Deezer content; the genre ids it lists are identifiers, not catalogue data.                                                                                                                                                                                                                                                                           |
| **III.9** No implied endorsement             | Artist names and images may not suggest an artist endorses a product.                                                                             | Held: a name and a cover are shown only as the answer to the round they belong to.                                                                                                                                                                                                                                                                                                                                            |
| **III.10** No modifying                      | No modifying the Content or circumventing its limits.                                                                                             | Held: a clip is played as served, from a point inside it; nothing is re-encoded or cut.                                                                                                                                                                                                                                                                                                                                       |
| **VI** and the logo guidelines               | Every application using the API **must show a clearly visible Deezer logo**, by the brand guidelines; the marks are Deezer's.                     | **Not met: Deezer is named, its logo is not shown.** _Music from Deezer_ is on every blind test reveal and by the source picker, and the credits page links to it. The logo files sit on the [Brand Hub](https://deezerbrand.com/document/132), whose terms (read on 24 December 2026) bar anyone without a login from using them: ask deezerbrand@deezer.com.                                                                |
| **VII.1** Personal data                      | The developer is an independent controller of the personal data it processes, gives the notices and reports a breach connected with the Services. | Held by `/legal`, which names Deezer as the source of clips and covers. Deezer receives the address of the console and the wall alone (below).                                                                                                                                                                                                                                                                                |
| **IX** Termination                           | Deezer may withdraw access at any time, with or without notice; the developer must then stop and remove the integration.                          | A standing risk: the blind test is the only game that depends on it, and every other game plays without Deezer.                                                                                                                                                                                                                                                                                                               |
| Guidelines: previews                         | Only the 30-second extract may reach an end user; full-track URLs never; audio may not be stored locally or offline.                              | Held: the API hands out the extract alone, and it is never stored.                                                                                                                                                                                                                                                                                                                                                            |

## What Deezer receives, and from whom

- **The console and the wall**, while they sound — as the room's speaker, or
  because somebody turned their sound on — fetch each round's preview straight
  from `*.dzcdn.net`, and the sound check's sample.
  Deezer sees that screen's address and a request for that clip. Where the
  CDN does not answer (a blocker, a filtered network), the screen loads its
  clips from the player's route below instead.
- **A player's screen** with its sound on loads the clip from
  `GET /api/rooms/:code/clips/:clipId`, which streams it from Deezer's CDN
  (`fetchClip`). The id is minted per round: it names no track, so the address
  gives no answer away, and Deezer sees the Worker's address.
- **Every other screen** loads a cover from `GET /api/covers`, which fetches it
  from Deezer's CDN on the screen's behalf (`fetchCover`). Deezer sees the
  Worker's address, never a player's.
- **The Worker** calls `api.deezer.com` to build a pool, resolve a round's
  preview and answer a host's search or playlist preview. It sends the track,
  genre or playlist ids and a host's search words, never an address, a nickname
  or a session id.

## Open

Three points are not met (II, III.3, the logo) and two are unclear (III.2,
III.6). Meeting III.3 without Deezer's written agreement would change the game itself,
so it is Adrien's to weigh. The other sources, tried and compared on
24 December 2026, are in [`music-sources.md`](music-sources.md): none is both
cleaner and a drop-in. The logo needs a Brand Hub login first. All three wait on Adrien's decision, recorded as an accepted gap in `docs/saas-rules.md` (#101).
