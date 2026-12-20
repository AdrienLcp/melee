<!-- cspell:words aimerais qu'on crée parties voire modifie existantes besoin nouveau public comprenne passe aie accessibles jeux simplistes genre exemple différents thème relou personne connait raggae Faire même filtrage autres pense mieux c'est faire surtout déjà présents sauf mêlée générale spécial doit TOUT contenir j'avoue manche bon limite chiants sais lance défaut demande c'est mis pense arrivée plateau serait sûr discuter ensemble Mêlée Première partie famille Spéciale musique Culture Partie éclair Sans frontières Chaka -->

# 06 — Ready-made evenings a new table understands

> « J'aimerais qu'on crée des parties (voire qu'on en modifie des existantes
> si besoin, pour qu'un nouveau public comprenne ce qui se passe et aie des
> parties accessibles) avec des jeux plus "simplistes", genre par exemple le
> blind test avec différents thème mais sans les thèmes relou que personne ne
> connait genre "jazz", "blues", "raggae", etc... Faire le même genre de
> filtrage avec les autres jeux. Je pense que le mieux c'est de faire ça dans
> "best-of" surtout et dans les jeux déjà présents dans les parties (sauf pour
> mêlée générale, c'est spécial, il doit TOUT contenir, mais j'avoue qu'une
> manche blind test "jazz", bon.. Bof.. A la limite on fait UNE manche blind
> test avec tous les thèmes chiants ? Ou je sais pas) »
>
> « Quand on lance une mêlée générale par défaut, je me demande si c'est pas
> "20 manches" qui est mis. Tu pense que c'est le mieux ? Je me demande si
> "arrivée" en plateau de 100 cases ne serait pas le mieux. Mais pas sûr de
> moi. A discuter ensemble. »

Every evening is in `packages/core/src/room/ready-made-line-ups.ts`
(ids `:53-63`, the list `readyMadeLineUpsFor` `:519-587`), French names
`apps/game/src/presentation/i18n/dictionary-fr.ts:3192-3231`, tests
`ready-made-line-ups.test.ts` (they pin entry counts and spacing).

## What is already true

- **No ready-made evening plays jazz, reggae, metal, soul, latino, R&B,
  electro or dance** — a choice written at `:227-233`. _Mêlée générale_
  (`grandMix`, `:256-333`) deals the six decades, film scores, rap and chanson
  (`GRAND_MIX_CHARTS_OF_LOCALE` `:235`) and the flash. There is no blues
  genre at all (`packages/protocol/src/track.ts:105`). Where a "jazz" feeling
  could come from: the decade rounds play Deezer's editorial decade playlists
  (`apps/server/src/infrastructure/music/deezer-client.ts:561`, `:580`) —
  check what the 1970s list actually holds before filtering anything.
- _Best-of_ (`:359-373`) is the grand mix minus five games, so it inherits
  every content choice below; it already plays a 40-case track to the finish.
- The 20 rounds: `grandMix` sets `roundCount: 20` (`:528`) and no board, so it
  plays on whatever board the host left. On a track won on arrival
  `lengthOnTrack` (`core/src/board/track-finish.ts:40-47`) turns 20 into
  « to the finish » — which is what Adrien's evening did.

## Decided

- **Mêlée générale holds every game, not every theme.** No round of « the
  niche genres »: a round nobody at the table can find is a round lost, and
  _TOUT_ is the games. Its blind tests stay as they are.
- **Mêlée générale opens on the track, to the finish, 100 cases**
  (`MAX_BOARD_LENGTH`), `roundCount: null`. Adrien, 20/12: their evening for
  two on the 100-case track lasted about 45 minutes, which is the evening he
  wants; the earlier « 40, like Best-of » proposal is dropped. **Best-of
  stays at 40.** The caption « en vingt manches » goes with the 20.

## State (20/12, branch `accessible-evenings`, worktree `C:/git/wt-accessible-evenings`)

Committed, not pushed, waiting on Adrien's yes on the grand mix caption
(« Un peu de tout, sans juge : le premier à la case 100 gagne. », en/pt
alike): the 100-case grand mix; Best-of at `easy` everywhere, without
video games, world capitals, black square at 9 and swatch at 3 s; Première
partie spelled out at `easy`; tests and CHANGELOG. Culture générale stays
at `mixed` (its promise is to shine), Partie éclair and Spéciale musique
unchanged. No new evening. Open finding, not built: Deezer's world decade
lists rank US-only hits (Chaka Khan, Anita Baker, Alan Jackson) between
500k and 650k, inside the `easy` floor, for the 1970s–1990s.

## To do

1. **Audit every evening's content for a newcomer**, game by game, with the
   numbers (`GRAND_MIX_QUIZ_DIFFICULTY` `:200-217`, quiz categories
   `packages/protocol/src/question.ts:40-57` — quotes, video games,
   celebrities at `mixed`?; Atlas on world capitals
   (`protocol/src/atlas.ts:34`); Five clues' landmarks; Matchsticks' goals;
   Black square at 9; Swatch at 3 s; puzzles' hardest kinds; the decade
   playlists' tracks under the easy rank floor `deezer-client.ts:64-68`).
   What a table of people who never played would not get.
2. **Apply it to Best-of and the evenings that already hold those games**
   (Première partie, Culture générale, Partie éclair, Spéciale musique) —
   Adrien named _Best-of_ first. _En famille_ is already the gentlest.
3. **A new evening only if one is missing** after 2 — e.g. an easy, short
   discovery evening. Its name and caption are words a player reads: **put
   them to Adrien before any code** (memory `decide-technical-calls-yourself`).
4. « Pour qu'un nouveau public comprenne ce qui se passe » may also mean how
   a game explains itself on its first round; raise it with him in one line,
   do not build it here.
5. The reply to Adrien: the audit's findings and the line-up changes in a
   short table, the 100-case default, the proposed names.
   Land the content changes on his yes, tests updated, CHANGELOG, the
   evenings' captions in all three dictionaries.
