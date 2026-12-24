# Where the blind test's music could come from

The blind test plays Deezer's 30-second previews in its own `<audio>`, which
Deezer's terms keep for the Deezer Widget (`deezer-terms.md`, III.3). This page
compares the other sources, read and tried on **24 December 2026**. Nothing
here is implemented, and none of it is legal advice.

## Recommendation

**No source found is both cleaner and a drop-in for `deezer-client.ts`.** The
one that fits the seam, iTunes previews, is barred from entertainment by
Apple's own terms: swapping to it trades one breach for another. Keep the
accepted gap for now, and in this order:

1. **Ask Deezer in writing** for an approved application and an agreement that
   names the blind test and playback outside the Widget. It is the only route
   found that changes nothing in the game.
2. **Ask SCPP and SACEM** what an online blind test needs. SCPP lists extracts
   in interactive online services among its collective contracts. A licence
   grants rights, not files: a supplier of audio is still needed.
3. If both refuse, choose between a **private host console** showing the
   official player and a **free catalogue**. Both change the game, so the
   choice is Adrien's.

## The sources against what the game needs

| Source                             | Hidden title                 | Start on time        | Mid-track           | No account | Every screen sounds | Known music | Charts, decades, films, playlists           | Terms                         |
| ---------------------------------- | ---------------------------- | -------------------- | ------------------- | ---------- | ------------------- | ----------- | ------------------------------------------- | ----------------------------- |
| Deezer previews (today)            | yes                          | yes                  | inside 30 s         | yes        | yes                 | yes         | all                                         | III.3 broken                  |
| Deezer Widget on a host's console  | only from those not looking  | sound about 1 s late | no                  | yes        | no                  | yes         | all                                         | needs approval                |
| YouTube player on a host's console | only from those not looking  | 0.6 to 1.7 s late    | yes, not every time | yes        | no                  | yes         | a list of video ids to keep by hand         | unclear, better than today    |
| iTunes previews                    | yes                          | yes                  | inside 30 s         | yes        | yes                 | yes         | charts; the rest by search, one call a song | entertainment barred          |
| Apple Music (MusicKit)             | not verified                 | not verified         | not verified        | no         | subscribers only    | yes         | all                                         | no synchronising with content |
| Spotify                            | cover and metadata must show | not tried            | not tried           | no         | Premium only        | yes         | all                                         | games barred by name          |
| SoundCloud widget                  | no documented option         | not tried            | `seekTo`            | not tried  | no                  | uneven      | no                                          | clips in games restricted     |
| Jamendo                            | yes, credit due              | not tried            | not tried           | API key    | yes                 | no          | no hits                                     | non-commercial use allowed    |
| Public-domain recordings           | yes                          | yes, files are ours  | yes                 | yes        | yes                 | classical   | no                                          | clean, recording by recording |

## Tried

In muted Chromium on one Windows machine, on pages served from `localhost`.

- **Deezer Widget.** Signed out, it plays the 30-second extract from its start,
  then stops on a panel sending the listener to Deezer. Three fresh loads: sound 945 to
  1 190 ms after the press; other runs went from about 0.5 to 3.9 s. It shows
  title and artist throughout. It posts `{action: 'play' | 'pause'}` to the
  page, and `play` leaves at the press, 0.8 to 1.1 s **before** the sound. It obeys the
  same two messages, but a `play` sent before its own button was pressed starts
  nothing. None of this is documented, and no message for position or volume
  was found. The JavaScript SDK page asks for a sign-in: not verified.
- **YouTube player.** Five official videos, cued then played: 612 to 1 413 ms
  from press to sound in the last run, up to 1.7 s across runs. A start at 30 s
  worked on all five. A start at 60 s never left buffering on the three VEVO
  videos, in Chromium and in Chrome, and the cause was not found. From
  `127.0.0.1` all five answered error 150; `localhost`
  played them. No advertisement was noticed, which says nothing of a real evening.
- **iTunes Search.** 60 well-known songs, 20 a storefront: France 20, Great
  Britain 20, Portugal 19 came back with a preview and a cover (ABBA's _Dancing
  Queen_ gave nothing in Portugal). The first match is sometimes a live or demo
  version. About thirty quick calls brought HTTP 429; one call every
  three seconds did not. Search and audio both answer `access-control-allow-origin: *`.
  Previews last 30 s, were ready in 176 to 412 ms and seek freely. Apple's
  chart feed answered for all three countries.
- **Wikimedia Commons.** A thin search: 4 of the 13 famous pieces it answered
  for returned a public-domain recording. Audio is served with open CORS. A curated list would
  need each recording's rights checked, not only the composer's.
- **SoundCloud, Jamendo, Apple Music APIs** refuse a call without a key. No
  account was opened, so nothing past that was tried.

## Read

| Source and document                                                                                                                 | Version shown            | What decides                                                                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [iTunes Search API](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/index.html)      | 19 September 2017        | Previews promote store content, "not for entertainment purposes"; beside a store badge, credited to iTunes, streamed only (Legal, i to vi).                                                                                                                       |
| [Apple Developer Program agreement](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/), 3.3.6(D) | none seen                | MusicKit serves the user's own Apple Music subscription; the user starts playback; content cannot be synchronised with other content; artwork only with playback.                                                                                                 |
| [Spotify Developer Policy](https://developer.spotify.com/policy)                                                                    | effective 7 January 2027 | III.2 bars games, trivia quizzes included. II.5 bars playback without cover and metadata. IV.1 keeps music streaming for Premium. [New applications get no preview URL](https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api) (27 November 2024). |
| [YouTube developer policies](https://developers.google.com/youtube/terms/developer-policies)                                        | none seen                | No clause names games. III.I.6 to 9: nothing blocks the player, sound and picture stay together, no player off the viewer's screen.                                                                                                                               |
| [YouTube minimum functionality](https://developers.google.com/youtube/terms/required-minimum-functionality)                         | none seen                | At least 200 by 200 px, nothing in front of any part of the player, automatic playback only once it is more than half visible.                                                                                                                                    |
| [YouTube terms of service](https://www.youtube.com/static?template=terms&gl=GB)                                                     | 17 March 2025            | Personal, non-commercial use; no public screening; contests must follow YouTube's contest rules.                                                                                                                                                                  |
| [SoundCloud API terms](https://developers.soundcloud.com/docs/api/terms-of-use)                                                     | 30 March 2024            | 03: content enters a game only with every licence. 10.12: no clips for games that make a separate business. 08: uploader and SoundCloud credited with a link.                                                                                                     |
| [Jamendo API terms](https://devportal.jamendo.com/api_terms_of_use)                                                                 | 17 September 2013        | 3.3: free for non-commercial use. 4.1: artist and Jamendo credited, a link from each track.                                                                                                                                                                       |
| [SCPP, authorisations](https://www.scpp.fr/fr/mission-1-autoriser-les-utilisateurs-de-musique.html)                                 | none seen                | Collective contracts cover extracts of recordings in interactive online services. Games are not mentioned. No tariff found.                                                                                                                                       |
| [SACEM on-demand listening conditions](https://www.lawinsider.com/fr/contracts/555OqLKUExG), a third party's copy                   | filed 4 May 2018         | 3.1 leaves out services where listening is incidental, music quizzes named: a blind test needs its own authorisation. 4.4: producers' rights are apart. SACEM's own site could not be read.                                                                       |

## Why the title cannot simply be covered

YouTube forbids anything in front of its player, so a cover is out there.
Deezer's terms say nothing of covers, but they require approval for the Widget
(II.h) and a clearly visible logo; hiding the player that III.3 imposes defeats
what the clause is for. A cover is not an option to build without Deezer's
written yes.

What stays within a player's rules on this point is to **leave it whole on a
screen no player sees**: the console of a host who does not play, the wall
beside it showing the round. The cost:

- the host needs a second screen and cannot take a seat;
- sound comes from the console, so players at a distance hear nothing: a player
  of their own would show them the title;
- the start waits on the player's own word, and an advertisement may come first;
- the host sees a video, and whether a room that hears a player it does not see
  is what III.I.7 to 9 allow is **unclear**.

## The options that change the game

| Option                                   | For                                                                            | Against                                                                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| YouTube player on a private host console | Famous music, whole tracks, documented commands, no account                    | The costs above; every video id chosen and kept alive by hand; YouTube learns the console's address, so `/legal` changes                                      |
| Deezer Widget on a private host console  | Keeps today's catalogue, search and playlists; meets III.3 to the letter       | The costs above; approval still needed; always starts at the extract's start; the host presses Play in it every round; its messages may change without notice |
| Free catalogue: public-domain recordings | Clean, hosted by Melee, exact start, every screen may sound, the host may play | Classical and old songs alone: another game, better as a theme beside the hits than in their place                                                            |

## If iTunes were chosen all the same

It is the only swap the seam takes without touching the game: a client
answering `fetchTracksFor`, `fetchHostTrack`, `fetchClip` and `fetchCover`;
Apple's hosts in `previewUrlSchema` and `deezerCdnUrlSchema`; the content
security policy, `/legal` and the credits. It would lose the genre and decade
playlists, a host's own playlist and the popularity rank difficulty rests on,
all to be rebuilt as lists of our own, under a tight call limit. The breach
would stay.
