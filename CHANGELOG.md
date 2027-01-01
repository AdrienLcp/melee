# Changelog

Categories, in order: Breaking Changes, Features, Improvements, Fixes,
Internal. Tag an entry `[Server]`, `[Game]` or `[Shared]` when it is specific to
one part.

## Unreleased

### Features

- `[Server]` **104 more subjects in _Cinq indices_ and 51 more logic
  questions**, the two banks that ran out first. People and places, the
  shortest at the easy level, grow the most.
- `[Server]` **450 more emoji rebuses**: 260 in French, 106 in English, 84 in
  Portuguese, of every difficulty.
- `[Game]` `[Server]` **A flagged question opens on the round it was flagged
  in**, which now names its proposals and how many picked each, staked rounds
  included. Rounds played before this keep their unnamed counts.
- `[Game]` `[Server]` **A flagged question is cleared from `/admin`**, one line
  or all of them at once, and its rounds stay counted. _La ruée_ no longer
  offers the flag: it deals no question to look at again. Nor do _Casse-tête_,
  _Petit Bac_, _Shades_, the longest word, the number to make and the pairs,
  drawn on the spot.
- `[Server]` **Four geometry exercises leave the quiz**, two of them in
  Portuguese too: nobody could count their triangles without a drawing.
- `[Game]` **A line-up is sent as a link from the home page and the compose
  page.** The link was only in the console's saved line-ups. Each box of _Tes
  parties_ now carries a press that copies it, and the compose page has
  _Copier le lien_ beside the export, saved or not. Whoever opens the link sees
  the line-up, opens a table on it or keeps it. The link is a copy: a change
  made afterwards does not reach it.
- `[Game]` `[Server]` **A pick can change until time runs out.** On the quiz,
  the blind test and the map's four names, pressing another answer replaces
  the first: a thumb that slipped no longer costs the round. The clock pays
  the last change, no screen says right or wrong before the reveal, and the
  round still ends as soon as everyone has answered.
- `[Game]` `[Server]` **In _Cinq indices_, a pick can change or be cancelled
  until the next clue.** A wrong name puts a player out, so a slip cost the
  whole round. Pressing another name replaces the first, pressing the same one
  again lets it go, and the screen says so. Found or out is told as the clue
  closes, which comes early once everyone still in has answered.
- `[Game]` **_Tranquille_, a ready-made evening for whoever a screen comes hard
  to.** A blind test, a quiz, _Plus ou moins_, _Cinq indices_ and _Qui de
  nous ?_, all answered by choosing: nothing to write, long times, ten seconds
  before each round, and nothing paid for being quick.
- `[Game]` `[Server]` **Each game says how it is played before it opens.** One
  sentence stands under its name on every screen while the round counts in.
- `[Game]` `[Server]` **The countdown is five seconds by default, and always the
  one the host chose.** Three, five or ten under _Décompte_ holds for every
  round, a game's first included, which counted eight whatever was set.
- `[Game]` `[Server]` **The host sets where the sound plays by default.** On
  the _Salle_ tab, _Joué sur_ is always there and gains _Tous les écrans_,
  for a table playing from several places: every screen then plays the clip,
  the cues and the music. Each player still decides for their own screen:
  they mute it there, or turn it on when the host kept the sound on one.
- `[Game]` **The table's pawns dance while the clock runs.** Under a blind
  test, on the wall and the host's screen, they dance, mix records, lead a
  conga or bring out a boombox; under a question they juggle, skip rope, ride
  a seesaw or walk on a ball. Eleven scenes come round one a round, played by
  the pieces of whoever is at the table. On a player's screen, their own pawn
  dances under the answer they type. A device set to reduce motion shows them
  still.
- `[Game]` `[Server]` **The table talks, in bubbles over the pawns.** _Tchat_,
  beside the menu, sends a line of sixty characters or one of eight emojis; it
  shows for five seconds over the seat's pawn on every screen, then goes, and
  nothing is kept. The host decides on the _Salle_ tab what may be said —
  _Textes et emojis_, _Emojis_ or _Coupé_ — and when: _Entre les manches_, or
  _Tout le temps_. No bubble covers another, however many talk at once.
- `[Game]` `[Server]` **Every screen may turn the sound on for itself.** Whoever
  plays away from the table heard nothing: a small crossed-out speaker now
  stands beside the menu during a blind test round, and one press plays the
  clip there, in step with the room, reveal and soundtrack included. It goes
  once pressed; the menu keeps _Couper le son_ and a volume of the screen's
  own. Off by default, remembered for the table. A player's clip comes through
  the server under an id that names no track.
- `[Game]` **A seat that arrives mid-round answers the question on screen.** On
  the quiz, the blind test, the atlas, _Le juste chiffre_, _Plus ou moins_, the
  timeline, _Pense comme la table_ and _Most likely_, it plays with the time
  left and is paid like anybody else. The table never waits for it. With under
  five seconds left, or in a game everyone starts at once, it watches.
- `[Game]` **A seat that arrives mid-round watches the round.** It read _À la
  prochaine manche_ on an empty card until the next one opened; it now sees
  what the room's own screen shows — the question, the clock, the board and
  everybody's name — with nothing to press, under _Manche en cours. Tu joues à
  la prochaine._ On a phone the standings sit under the round, on a wider
  screen beside it. The room around a duel watches on the same screen, which
  gives it the clock and the standings it lacked. A seat waiting its wave in
  Pairs sees the board being played, where it read the same card.
- `[Game]` **The home opens on two doors.** A first visit reads one line
  under the wordmark — _Des jeux à jouer ensemble, chacun sur son écran._,
  then _Gratuit · Sans compte · Rien à installer_ — and finds the fork as two
  panels filling the screen: _Ouvrir une table_, coral, showing what the
  press gives, a code and a square to scan, and _J’ai un code_, the code
  box with its name printed across it. _Ouvrir une table_ now opens a table
  ready to play, never an empty lobby: _Première partie_ until this device
  has run a table to its first reveal, the best-of from then on. A device
  that has been at a table — a seat, a name, a table opened — keeps the two
  doors as plain presses and is shown neither the line nor the panels,
  decided before the first paint. _Première partie_ takes the large lid of
  the ready-made row and the best-of its place among the others; _Ta partie ·
  Composer_ closes the row and gives up the coral; the sentence under _Des
  parties toutes prêtes_ is gone. The door under the shelf still opens the
  games ticked above it. On a short screen the panels tighten, stand side by
  side from 640px wide, and put the code and its press on one row.
- `[Server]` `[Game]` **A seat is asked no name, and the lobby says what is
  about to be played.** A screen holding no name is seated on arrival as the
  table's next guest — _Invité 3_, _Guest 3_, _Convidado 3_, each screen
  writing it in its own language — where it met a form first. Its lobby
  keeps a name field over the press, which works without it and stands
  above a keyboard laid over the page, and a name
  typed there renames the seat; the number is the table's and never dealt
  twice, a guest's name is never kept as the device's, and a guest whose
  screen leaves the lobby frees its seat at once. The console sits the same
  way: _Jouer tout de suite_ and _Prendre place_ no longer wait for a name.
  The host's stage names the game, or the evening; the code card says where
  the code is typed (_À taper sur melee.adrienlcp.com_), the address whole
  on one line down to a phone; and _À table !_ is there from the first
  second, put out — solid and muted, never dashed like an empty seat —
  until it can act. The player's card names the game and its tagline, the
  scoring folded behind _Règles_; the press under it reads _Lancer_ for a
  seat alone and _Prêt_ from the second, the word rolling over; and the
  first countdown names the game above the count on every screen, as does
  every round of an evening of several games. A table playing several games
  is named on that card as on the console — _Première partie_ and its line,
  _Partie sur mesure_ — where it named nothing.

- `[Server]` `[Game]` **The board changes mid-game.** A table that laid 40
  squares and wants 100 moves the finish from the console's rules at any
  moment, a round in play included; a length a pawn already stands on, or
  past, is struck out and refused. Points turn into a track, and back,
  between two rounds: both are kept from the first round — the pawns walk
  unseen while the room plays for points — so a board laid at round twelve
  finds every pawn where twelve rounds of it would have put it, and a
  correction made by hand follows at 30 points the square. The strip offers
  _70_ between _40_ and _100_ (27 rounds measured, midway between their 15
  and 40), and stands _Points_ over the four lengths where it is too narrow
  for five. `/admin` shows the walk of every round, on points too, and the
  track's length.

- `[Server]` `[Game]` **A deploy reaches a table without stopping it.**
  Measured on staging across three deploys, a rollback of one and of two
  versions among them: no socket dropped, the round, its clock and the
  scores went on, and the room took the new code within half a minute. A
  screen still on the previous page that cannot read the new views now
  reloads onto the new build, where it used to freeze on the last view it
  read, and says _Mise à jour…_ until it is back; a new page refused by a
  room still on the old code tries again
  rather than showing a refusal. `pnpm deploy:production` reads the live
  tables only when the protocol changes, the one deploy a table can see.
- `[Server]` **Every rollback production can take is drilled.**
  `pnpm rollback:drill`, run by CI before `validate`, plays a table of every
  game into the middle of a round under this commit's Worker, swaps in the
  last or the one-before-last production release on the same storage, and
  back the other way: each screen must come back to its seat, its score and
  its round. `pnpm deploy:table` films what a deploy does to a table in play.

- `[Server]` `[Game]` **`/admin` gathers the reports of one fault.** A table
  whose clips stayed silent all evening filled the list with twenty rows. It
  is now one card with its count and its hours, which unfolds on the reports
  and erases them all in one press. Errors gather by message across tables;
  what a player wrote stays on its own.
- `[Game]` **`/admin`'s reports read as two panes.** On a wide screen the
  list and the opened report each scroll in a pane of their own and the page
  holds still, where a panel scrolling inside a scrolling page left two bars.
  The report opens on what broke or what the person wrote, its context in
  groups (where, device, builds, the rest); J and K step through the queue,
  Delete erases the one opened and opens the next, Escape closes it, and the
  command that reads it in a terminal is one press away. The rail's count
  falls with each report erased.
- `[Server]` `[Game]` **A report is deleted from `/admin`.** The opened
  report carries a _Delete_ press beside _Back to the list_, through
  `DELETE /api/admin/reports/:id` behind the admin key; its row folds out of
  the list once the server has erased it.
- `[Game]` **Neo-brutalism.** The app is redrawn as a card table: a pale felt
  green by day and aubergine by evening, every piece inked round its edge with
  a hard shadow offset down and right, square corners, dense inks under dark
  lettering, control labels stamped in condensed capitals, and doodles over
  the felt. What is yours, or won, is a card pulled forward off the others;
  what paid nothing is drawn dashed. The hidden comparison at `/design/` is
  gone with the decision it was for. The favicon, the installed app's icons,
  the share image and the colour a browser paints before the page loads
  follow.

- `[Game]` **A kept evening has a colour, and a pencil that edits it**:
  _Tes parties_ shows the evenings the host kept as boxes in the colour
  they pick — nine, or none — with a pencil that opens the composer on
  that evening, and lists the tables played on a line-up nobody kept under
  _Jouées récemment_, a star sending one up among the boxes. Two to a row
  on a phone, every box one width: its games are one bar across the top,
  shared out among however many it holds, a hundred included.

- `[Game]` **Mot mystère deals several lengths**: the host ticks any of 5,
  6, 7 and 8 letters — five to seven by default — and each round draws one.
  A setup holding one length reads as that length alone.

- `[Shared]` **The quiz asks a French or Portuguese table what it hears of
  its own country**: _Ce qui vient de France_ — _En plus_, _Seulement_ or
  _Pas du tout_ — over 932 French questions and 371 Portuguese ones read one
  by one and tagged with their country: a TV presenter, a département, a
  Ligue 1 club, a Portuguese district. A table elsewhere is no longer dealt
  them, _Sans frontières_ included.

- `[Shared]` **Black square deals the themes the host picks**: _Thèmes_ —
  Cuisine, Nature et animaux, Maison et quotidien, Culture, Loisirs et sport,
  Monde — each of the 259 themes filed under one by hand. A narrow evening
  that runs long goes on with every theme.

- `[Shared]` **The timeline deals the themes and the years the host picks**:
  _Questions sur_ history, film, culture, science, technology, music or
  sport, and _Quelles années_ before 1800, 1800–1949, 1950–1999 or since 2000. A year a theme holds too few events of is struck through, and a
  narrow evening that runs long goes on with the whole timeline.

- `[Shared]` **A French or Portuguese table chooses what it hears of its own
  country**: _Ce qui vient de France_ — _En plus_, _Seulement_ or _Pas du
  tout_ — in the blind test, the timeline, Le juste chiffre, Plus ou moins,
  Case noire and Cinq indices. _Seulement_ goes on with everyone's once the
  country's own is spent.

- `[Shared]` **The blind test's genres narrow its decades: rock and the
  eighties is the rock of the eighties.** Before, ticking a genre beside a
  decade dealt the rock charting today or any eighties hit, never both at
  once. Each genre plays the decades its Deezer editors keep a playlist of,
  and the decades a genre holds none of are struck through in the picker —
  jazz has none, reggae three. A French table's rap of a decade deals French
  rap beside the world's.
  _Mélangés_, beside _Croisés_, keeps the old way: each round the rock
  charting today or any eighties hit, and an evening saved before plays it.

- `[Shared]` **_Difficile_ means something on the timeline**: a hard round
  deals events a child has not heard of, all five inside fifty years, where
  it used to deal exactly what _Mélangé_ does.

- `[Game]` **Composing an evening on a computer takes the whole screen**:
  the games down one side, the chosen game's settings in the middle, and on
  a wide screen the table's settings always open down the other side. A
  phone keeps the ticket it had. On every screen the foot counts the games
  and rounds planned.

- `[Shared]` **_Au choix_ comes to Atlas when the map shows a place to
  name**: each seat takes two names, four, or types it in one go, and a right
  answer pays 40, 60 or 100, as in the quiz.

- `[Shared]` **The quiz gains a _Logique_ rubric: questions answered by
  thinking rather than knowing.** Sixty of them, written in all three
  languages — figures to read, with a rare trap among them, sequences to
  finish, triangles and cubes to count, gears, belts and scales, and short
  riddles — thirty-eight of them on a hand-drawn figure that stays on the
  reveal beside a note explaining the answer, now read in each screen's own
  language. It plays in _Sans frontières_ and turns up in the general mix.

- `[Shared]` **A table's sheet on `/admin` lists every setting it closed
  on**, the table's own then each game's, and, when it loaded a ready-made
  line-up, inks each one its host changed beside the value it replaced,
  struck through, with the games added or taken out tagged. The row keeps
  both sets of settings with every word the host typed written `…`, and the
  legal page says so in all three languages, along with the ready-made
  line-up the row already kept.
- `[Shared]` **`/admin` names the ready-made line-up a table played, and
  says when its host changed it.** The table's row keeps the one loaded last
  and whether any setting moved after it, games added or taken out included;
  rounds moving along its entries change nothing. Its admin strings say
  _partie_ rather than _soirée_, in all three languages.
- `[Shared]` **`/admin` opens on Sessions: who played, and when.** Each
  device that opens tables draws an anonymous id, kept on it 13 months and
  sent with each table unless it refused audience measurement, beside its
  browser and system; `/admin` groups one device's tables played less than an
  hour apart into a session, drawn on a clock above its tables. A table opens
  on its rounds minute by minute, its games and every round, and a round on
  its picks, its stakes — now counted on the ledger, never who took which —
  and the same content at the period's other tables. The Tables view is
  folded into it, and the legal page says what is kept in all three languages.
  A table and a session end on their last results, not on the closing an
  empty room waits an hour for, and each device is named _Appareil 1_, _2_…
  in the order it first played in the period, its id under the pointer.
- `[Shared]` **Célébrités asks _Qui est-ce ?_ beside a face.** 193 stars of
  the three banks are shown in a free Commons portrait, each looked at by hand,
  and named among the three stars their own question already offered — Brian
  May, John Deacon and Roger Taylor beside Freddie Mercury. The face takes the
  height the four names leave on a phone, and stays beside the answer at the
  reveal.
- `[Shared]` **The quiz has a Célébrités subject.** Who sang a hit, who plays
  a cult role, the name a star was born with, where they come from, the duo
  they made, the title they won: 171 French, 109 English and 97 Portuguese
  questions written by hand, each language with its own stars, each fact read
  on Wikipedia, nothing about the news. The fifteen subject chips tile five
  and three to a row. `PROTOCOL_VERSION` goes to 97, since a player tab reads
  the subject as an enum.

### Improvements

- `[Game]` **Points by hand are typed on a pad.** In the players tab, a
  player's or a team's score opens a pad that gives or takes any amount at
  once, up to 1,000 points, or the board's length in squares. `−1` and `+1`
  stand either side of the score, and move it by one point rather than ten.
- `[Game]` **The console's games tab shows the home page's cards** for the
  ready-made line-ups, in place of a list naming every game in each. Under
  them, the games the host judges stand last, under a line saying the host
  does not play them.
- `[Game]` `[Server]` **`/admin` counts the tables that played.** One opened and
  left no longer pulls the medians down: it is counted apart. A table's length
  runs from its first round to its last, without the hour an empty table waits
  before closing. Its city shows for 30 days, unless the device that opened it
  refuses audience measurement.
- `[Game]` **A page left open updates itself.** The home and the other public
  pages reload onto a new version once nobody has touched them for a minute,
  never over an open panel or a half-typed code. A room is left alone.
- `[Game]` `[Server]` **A number is read in digits or in words.** _un_ answers
  _1_ and _12_ answers _douze_, wherever an answer is typed.
- `[Game]` **_Horloge interne_ says _Pile-poil_** for a count that reads 0.0 s
  off.
- `[Game]` `[Server]` **Catch-up helps the last pawns, only when they are far
  behind, and no screen says so.** It carries the last quarter of the pawns, at
  least one, once they are six cases behind the leader.
- `[Game]` **The ready-made evenings are laid as a mosaic.** Each lid takes the
  shape its drawing asks for, wide for the crowd of pawns, tall for the bolt
  and the globe, and the drawings stand out in a light print with an ink
  contour. An arrow stands for _Ouvrir_, and _Ta partie_ is a lid among them.
- `[Server]` **A forgotten tab reconnecting no longer brings a finished table
  back into `/admin`'s live list.** The table is dated from its final board.
- `[Server]` **`/admin`'s live tables leave out a finished table nobody
  touched for half an hour.** A tab left open kept it listed for a day.
- `[Server]` **`/admin`'s live tables leave out a table everybody left.** It
  stayed listed at 0 seats until the room closed, up to an hour after its
  last screen went, and for a quarter of an hour more as closed.
- `[Game]` **Press your own name to change it, on every list.** The lobby's row
  already opened your name and pawn, but nothing on a phone said so: it now
  shows its arrow, and the standings of a reveal and the final board open the
  same sheet.
- `[Game]` **A name cut short reads whole.** Touch it, or rest the mouse on it.
- `[Game]` **Every player sees the next round coming.** On a reveal of an
  evening of several games, _Manche 4 : Quiz · Drapeaux_ stands over _Prêt_,
  as the host reads it.
- `[Game]` **The QR code takes the whole width of a phone.**
- `[Game]` **A closed Flip says its screen is too small.** Its cover screen
  cut most games; it now reads _Écran trop petit. Rejoins la table sur un
  écran plus grand._, and the round is where it was once the phone is
  unfolded.
- `[Server]` **A quiz question about a record says when it was true.** _Fin
  2026, quel film…_: some 380 questions on sales, titles, rankings and
  offices, in the three languages, were checked against a source and dated, so
  the next record no longer makes them wrong. Answers that had already moved
  were corrected, and the box office is asked again.
- `[Game]` **Nuancier's results lay every guess against the colour.** On a
  player's screen one sheet replaces the two lists: the colour to find runs
  down its edge, and each player's own touches it, wide enough to compare.
- `[Game]` **The round's ranking uses the room there is.** On the host's screen
  and the wall it stopped at three rows over half an empty panel; it now shows
  as many whole rows as fit, up to every player who scored.
- `[Game]` **_Most likely_'s results fit the host's card beside a wall.** The
  votes took two lines each and ran the round's ranking under the timer; they
  now take one, side by side, and none is ever cut.
- `[Game]` **_Cash_ shows the answer sent.** Its one try gone, the field folds
  away and the line sent takes its place, on a tile like a pick, over _Les
  autres répondent encore._ It says neither right nor wrong before the reveal;
  the field used to stay there, empty and dead.
- `[Game]` **The report button says what it is**: _Question à revoir_ stands
  beside its icon, which nobody at the table recognised.
- `[Game]` `[Server]` **Lumières' texts speak of the square and the cross** its
  grid draws, in the three languages: _Touche le carré, évite la croix._, the
  cross left out of a round without traps.
- `[Game]` **Case noire names who gave the black word once**: _Donné par_, then
  the pawns, or _Personne ne l'a donné_, where a sentence was repeated for
  every seat.
- `[Game]` **The blind test says where its music comes from.** _Musique :
  Deezer_ stands on every reveal and under the choice of source, and the
  credits link to Deezer.
- `[Game]` **The credits carry every licence in full.** Two files, linked from
  the page, hold the texts for the libraries and for the bundled flags,
  questions and words; Lucide's icons, two OpenQuizzDB authors and one
  photograph are now credited.
- `[Game]` `[Server]` **A sent report no longer leaves its content in a
  mailbox.** The mail that announces it holds its number and a link that opens
  it on `/admin`, where it held the note, the browser and the table's code.
- `[Game]` **The legal page names Google**, whose Gmail receives that mail, and
  the rights to restrict and to take back one's data.
- `[Game]` **A player's reveal fills a wide screen.** On a laptop, a monitor or
  a tablet on its side, the answer, the round and the standings stand side by
  side. The page no longer scrolls: _Prêt_ is always in view and each list
  scrolls in its own box. The lobby and the final board follow. Phones keep
  their layout.
- `[Game]` **One list for a race's reveal on a player's screen.** Reflex, Inner
  clock and Lights listed every seat twice, once for the time and once for the
  gain; one row now says both.
- `[Game]` **The three presses of _Au choix_ are three rows on a wide screen
  too**, their words growing with it, and the duo's two candidates two rows:
  abreast on a desktop, each was a tall column around two words.
- `[Game]` **A game's own page says whose it is, and takes a table's code.**
  Whoever lands on _/blindtest_ from a search or a shared link now finds the
  wordmark at the top, which leads home, and the box to type a table's code
  in, beside it or under it on a phone. The game's pitch is spaced like the
  paragraph it is.
- `[Game]` **_End the game_ asks once before it acts.** One press ended the
  evening, in the menu and under every reveal, a thumb away from the next
  round. It now asks the way _Change game_ and _Close the table_ do; under a
  reveal the press only changes its words, and pressing the next round
  instead forgets the question. The three confirm with one verb, _Terminer_,
  _Changer_, _Fermer_, where they answered _Oui, on ferme_.

- `[Game]` **The invitation glides from the lobby to the band, and back.**
  On a screen that keeps the invitation beside the stage in play, the game
  starting carries the QR code and the table's code from the lobby to the
  band as one move, where the lobby's faded and the band's came in after it;
  a table sent back to choose its game carries them home the same way. The
  code, its caption and the press under it each travel as themselves, so
  nothing is drawn twice on the way and the press closes into its token. The
  code in the band is set as large as the lobby's, a quarter of its token's
  width. Under reduced motion both change at once, as before.
- `[Shared]` **_Sans frontières_ is played to square 100, as _Mêlée générale_
  is.** It opened on twenty rounds over whatever board the host left, so a
  new host played it for points and met twenty of its forty-six varieties;
  the tables that play it most asked for the 100-case track.

- `[Game]` **On a screen wider than the stage, the invitation stays up
  beside it in play.** Once a round is on, a screen that leaves 18rem beside
  the stage — 2376px wide at 1080 tall, that shape or wider above — stands the
  QR code and the table's code in the band opposite the host's panel, at the
  lobby's size: 348px across at 2560×1080 and 477px at 3440×1440, where the
  header carried a 64px square. The console and the wall follow the same
  rule, the seated host's tiles keep it from round to round, and it comes out
  of the stage as the game starts and steps back as the lobby returns. A
  1920×1080 screen keeps the header's square.
- `[Game]` **On a screen wider than the stage, the host's panel stands
  beside it.** Past the stage's widest, the settings panel and its two
  presses stand in the band the screen leaves empty, and the stage gives
  them only what that band cannot hold: on a 3440×1440 screen the lobby
  moves 56px for the panel where it moved 576px, and in play the open panel
  no longer covers the round. A 1440px screen is as it was.
- `[Game]` **A count reads as a sentence and agrees with its word, on every
  screen.** On `/admin` the cells and tips that said _1 manches révélées_
  agree, a figure set against _la période d'avant_ names it — _les 7 jours
  d'avant_ — a table that is over is _terminée_, _fermée_ being one of the
  three ways it ends, and a round's stakes read _2 en cash · 1 avec 2
  propositions_. In play the reveal says _1 sur 5 a trouvé_ where it said
  _Trouvé : 1 sur 5_, and the counts of Casse-tête, À l'échelle, the slate,
  Mot mystère, Cinq indices, la Ruée and the planned games agree with one as
  with several, in the three languages.
- `[Game]` **The tip of a day on `/admin` reads as a sentence**, _21 déc. ·
  346 manches · 3 tables · 12 manches le 14 déc._: each count agrees with its
  word, and the day it is set against is named, where it said _période
  d'avant_.

- `[Server]` `[Game]` **`/admin`'s live tables name the device that opened
  each one**, its number from the sessions beside its browser and system, and
  say _active_ where they said _bougée_.

- `[Game]` **A screen pings the room every 30 s between rounds**, and every
  5 s only while a round is timed, with one ping as a race starts: the pings
  were most of the Durable Object requests the Free plan counts. `pnpm usage`
  prints each day against the plan's ceilings.
- `[Game]` **The final board holds a full table, either way up.** A race
  ends on the same podium as points — the best three on their steps, the
  case each reached under its name, the rest ruled beside them — where its
  winner stood alone on a card over half a screen of felt. Past twelve seats
  the rows rank in two columns on every screen, three on a television under
  its bar; a team evening lays its trays abreast; the console's presses
  stand in one row under the board. Twenty-four seats fit the wall and the
  console without a scroll, lying down and upright; a phone too short for
  them shows the race's track in their place. Beside a wall, the console's
  card lists each team on one line with its case, its seats left to the
  roster beside it: its trays scrolled inside the card at every height.

- `[Game]` **Lumières is a noughts-and-crosses grid.** The board is a grid
  printed in ink on plain felt, and the light is the one cut piece on it, a
  coral token carrying the seat's count, so the eye never leaves the target
  to read the score. The trap is the grid's red cross; a hit leaves a nought
  drawn in one stroke where the light was; a trap hatches the grid's lines
  and shakes it for its second. On a keyboard each square prints its key in
  its corner. The race on the wall and the ranking keep each count in tally
  marks, five to a bundle, the bundle still open in coral.

- `[Game]` **Lighter edges on small pieces.** A chip, a tile or a mark the
  size of a word takes a small hard shadow (`--edge-small`) rather than a
  card's — a colour's chip in Shades first — and the big buzzer's edge is
  about half as deep. The lines under the big buzzers that only told how to
  press (_Appuie dès que tu sais_, the inner clock's, the reflex race's, the
  rush's) are gone; a line saying what happened still fades in, without
  moving the buzzer. Letter tiles are one colour, vowels included. A press
  showing a glyph alone is square at every size, as the map's zoom buttons
  were not on a television.
- `[Shared]` **Ready-made evenings a new table understands.** _Mêlée
  générale_ opens on the 100-case track, played to the finish, rather than
  twenty rounds on whatever board the host left. _Best-of_ deals every game
  at its easiest and leaves out what a table that never played would not
  get: the video games quiz, world capitals on the map, nine answers behind
  the black square and a colour shown three seconds. _Première partie_
  spells out each of its five games at its easiest, so a blind test or a
  quiz the host left on a niche setting no longer reaches a first evening.

- `[Game]` **The console's _Déroulé_ tab is _Salle_ again, and opens on the
  sound** (_Room_, _Sala_): the table's volume, its music and the sound check
  come first, over the drawing of the table that adds a big screen or takes a
  seat. The hold, _Tu lances tout toi-même_ and the countdown close the
  _Règles_ tab instead, without the line that summed them up over their own
  controls. During a game, _Réglages_ opens on _Salle_ on a desk, where it
  opened on the players.
  The tab wears the speaker and _Règles_ a scroll, where each kept the glyph
  of the name it had before.
  The composer's block of the same settings is _Règles_ too, under the same
  scroll, where it still said _Table_.
  Beside a big screen, a narrow console opens its settings on the corner's
  cog, where it drew the sliders, and that console lists _La salle_ before
  _Les règles_, the volume at the head of its settings.

- `[Game]` **A game's rules are a token on its spine**: the book glyph
  printed at the spine's end, its word on hover, instead of a paper end
  standing beside it with a contour and a shadow of its own. One piece per
  game, and the longer names keep their words whole.

- `[Game]` **The neo-brutalist audit, built.** A seat's chip is printed flat
  and only your own is a piece; the score track over a console held in a hand
  is a line of flat cells, a pawn and a score each, no name cut to three
  letters. Lying down, the track heads the round's column and Ready stands
  over the next-round press in a column of their own; upright the two share
  the line in halves. What is printed on the felt — the standings, the
  round's podium, the count of answers — sits on plain felt with no doodles
  under it, and the wrong answers are one line, _Aussi répondu : Portugal 7 ·
  Brésil 6_, under the right one's chip. A field on a card is a recess
  pressed into it, its edge taking the go colour as you type; _Raté_ is a
  plain piece with a cross, no longer dashed; the clock's groove has a rim
  in the evening; on a screen with the height, the round's podium gets its
  padding back from its contour and its rows stand two shadows apart; every
  hard shadow follows `--edge`.
  The final board stands its three steps with the games under them in the
  middle of the screen, the rest of the table on paper beside, the steps
  going up third, second, first before the winner's pawn drops.

- `[Game]` **The quiz's emoji rubric is called _Emojis_**, not _Rébus_: a
  rebus spells a word by the sound of its pictures, and these rows tell a
  film, a song or a saying in emojis. The keys and the stored rounds keep
  the old name.

- `[Server]` **_La durée d'un cycle solaire_ says which cycle it asks
  about**: the sunspot cycle, with a note under the answer. A prompt a table
  cannot read is now a repair like a wrong answer. Fourteen more science
  questions say what they ask — _Le lion est :_ becomes _À quelle famille
  d'animaux appartient le lion ?_, the blob is named once for what it is —
  and three whose answer restates the question or reads like a textbook are
  gone. Two flagged at a table follow: the bass guitar question no longer
  asks for a minimum its answer got wrong, and the Girondins' _Combien de
  fois_ answered by _Jamais_ is gone.

- `[Game]` **The Ready press stays in reach**: on a player's lobby, reveal
  and final board it is laid after the last row and held to the foot of the
  screen on a ruled band while the page scrolls above it, its hold still
  filling, and it settles after the last row once scrolled to. The own
  standings row held at the foot stops above it.

- `[Game]` **À l'échelle's reveal prints the answer**: the resized figure's
  real size is the headline, the one beside it a step quieter, on the wall,
  the console and every player's screen. A figure a table knows by its
  length reads as one — _Bus 12 m de long_ — where the line used to print
  the 3,4 m its drawing stands. The names under two figures no longer touch
  when one is tiny.

- `[Game]` **Frise shows which pairs were swapped**: a player's reveal
  threads their order to the true one, each crossing one swapped pair, the
  threads of the cards caught in a swap inked red and drawn heavier.

- `[Game]` **Text can be selected again away from the game**: only the
  player's screen and the host's console refuse a selection, against the
  search sheet Android opens over a press that misses; the front door, the
  composer, the legal page and the wall keep it.

- `[Game]` **Tick every subject or none in one press**: the quiz's subjects
  and the blind test's genres and decades carry _Tout cocher_ and _Tout
  décocher_ under their strip, as the shelf does — keeping two subjects of
  sixteen no longer takes fourteen presses.

- `[Game]` **The ready-made evenings two to a row on a phone**: the first
  keeps the whole width, the rest go two to a row with their type and motif
  scaled to the half, and _Ta partie_ is a low band above them all — the
  shelf reads in two screens rather than five of one lid each.

- `[Game]` **The way back to the games stays in the corner**: the composer,
  the back office, the credits, the legal page and the assistant page draw a
  house beside _Menu_, a press away from the front door; a room's screens
  keep the corner to the menu alone.

- `[Game]` **A dragged row scrolls its list**: held near the top or the foot
  of what shows the composer's cards, the evening's planned rounds or the
  timeline, the row carries the list along, faster the nearer the edge.

- `[Game]` **The menu opens on the way home**: _Accueil_ is its first row on
  every screen with no seat to give up, and the page composing a line-up no
  longer offers to make this screen the big screen.

- `[Game]` **The home shelf splits _Lettres et chiffres_ into _Mots_ and
  _Logique_.** _Casse-tête_ slides blocks and turns pipes, which is neither a
  letter nor a number: _Mots_ holds Mot mystère, Mot le plus long and Petit
  Bac, _Logique_ Le compte est bon, Allumettes and Casse-tête, and Case noire,
  answers named from a theme, moves to _Culture_.

- `[Game]` **Composing a line-up undoes its own presses.** A game counted
  on the shelf wears a minus that takes its last card back; each card carries
  _Duplicate_ and _Delete_ beside its name in place of the pass counter; two
  cards of one game share its colour, without a pattern; and a card added
  opens on its game's defaults rather than the last table's.
- `[Shared]` **A choice where none means every option is drawn with every
  option ticked**: the quiz's subjects, the blind test's genres and decades.
  Casse-tête opens on all four puzzles.
- `[Game]` **On a desk, the console's settings are behind a press of their
  own, _Réglages_, beside the Menu.** The panel no longer takes a column of
  its own unless the host pins it: in play it hangs under its press as a
  sheet over the stage, which keeps its whole width, put away by that press,
  its cross, Escape or a press on the stage. It never covers the phase's
  presses, stands beside the lobby's invitation rather than over it, goes
  as the game starts, and opens on the games again when _Changer de jeu_
  sends the table back to choose one. The Menu opens the same list on every
  screen, the game's exits and the table's volume in it; the volume is in
  _Salle_ too, beside the music and the sound check. The folded rail and
  the switch that moved the panel to the left are gone.

- `[Shared]` **Catch-up is off unless the family evening turns it on.** A new
  track, a stored one that never said, and every ready-made evening but _En
  famille_ now give the last pawn no extra case; Best-of had laid it on over the
  host's own switch.

- `[Game]` **Shades' picker opens on the middle of every channel and beckons
  until touched.** Both thumbs pulse in turn until first moved, and the start
  is no longer the grey at the square's edge, where dragging the hue alone
  changed nothing. The colour to remember sits in the middle of the phone
  rather than low on it.

- `[Game]` **The room volume moves by the notch and sounds as it reads.** The
  slider steps by 1% (10% on Page Up/Down) and plays the square of its
  position, so its whole travel is heard rather than a jump at the bottom and
  nothing past the middle. A drag reaches the room at most every 100 ms, its
  last notch always landing, where every notch used to republish the room.
- `[Game]` **Mêlée générale's pawns take the lids' ink.** Its crowd stood in
  every game's colour, the one lid in colours; it is now drawn in its lid's
  ink at the motifs' 16%.
- `[Game]` **A table opens without a jolt.** On a desk the page change kept
  the window's scrollbar gutter and dropped it as it ended, so the whole
  lobby, skeleton included, spread 15px wider and the menu jumped; the desk
  and the menu now reach under the kept gutter. The skeleton draws the copy
  and share presses at their real size, and its code socket no longer pushes a
  phone's ticket past its column, so the lobby lands where the skeleton stood.
  The menu's connection dot opens its room instead of widening it in a frame.
- `[Game]` **Skeletons breathe instead of shining.** A sheen crossed each
  block at a speed its width set, so the lobby's QR and the presses under it
  seemed to slide sideways while a table opened; every bone now breathes its
  tint in place.
- `[Shared]` **Best-of leaves Petit Bac out**, as it does the games that need
  showing.
- `[Shared]` **A table picks its order: _Équilibré_ or _Au hasard_.** The
  panel and the composer carry _Ordre_ above the planned games. _Équilibré_
  is the order dealt and dragged as before; _Au hasard_ draws every round
  among the games serving their own content, a game the host brings keeping
  its row (`drawsEveryRound`). _Ensuite_'s draw past the rows is now called
  _Tirage_, so the two no longer share a word.
- `[Game]` **Best-of plays in a planned order.** Its games are dealt as the
  grand mix's are, each as far from its last round as the line-up allows, and
  the panel lists them, rather than drawing every round at random.
- `[Game]` **The panel's _Exporter_ carries the table's evening alone.** The
  file holds the evening the room is on, under its name; it no longer
  bundles every kept evening and the lines written ahead. _Importer_ still
  reads the older files whole.
- `[Game]` **Your own seat leads every list with no order.** The lobby's
  roster, a team's seats, the arrivals and Most likely's seats put the seat of
  the device first and leave the rest as they were; a ranking keeps its places
  and holds your own row at the edge of its box until its place comes into
  view.
- `[Game]` **Only a press looks like one.** Seat chips, team trays, the tally
  rows, the duel and turn badges and the readout between a team's steppers lose
  their raised edge; the one chip that opens your seat's sheet keeps it.
- `[Game]` **Becoming the wall lands at once.** The menu fetches the wall page
  a moment after it opens, the page draws the invitation's shape while its
  code is opened (a second or two on the server), and the console's pairing
  form steps back while a code is sent.

### Fixes

- `[Server]` **A typed number is judged by its value, however it is written.**
  _trois millions_, _3000000_, _3 000 000_ and _3.000.000_ are one answer, and
  _deux_, _2_ and _deux fois_ all count for _Deux fois_. The unit is needed only
  where it is the question (_Deux heures_ beside _Deux jours_), and no typo
  turns one number into another.
- `[Game]` `[Server]` **The answer field says when a number needs its unit.**
  _Précise l’unité_, or _Précise si c’est en milliers, millions…_, stands under
  the field on the few questions where the number alone would be refused.
- `[Server]` **A line that holds the whole answer counts.** _Maître Yoda_ or
  _Yoda le Jedi_ for _Yoda_, up to two words more. Still refused: two guesses in
  one line, another number (_Toy Story 2_) and another country (_Nigeria_).
- `[Server]` **The blind test plays on when Deezer refuses our server.** On New
  Year's Eve it did for minutes at a time, and tables waited on _Deezer ne
  répond plus_. A table now gets its next tracks ready ahead, from the lobby
  on, and plays them while it waits. A refused track is no longer lost for the
  evening, nor a refusal taken for a source with nothing left. A table opened
  during a refusal still has to wait for it to end.
- `[Game]` **The empty lobby's two launches no longer touch.** The one that
  plays alone stands clear of _À table !_, and reads _Jouer_ (_Play now_ in
  English).
- `[Game]` **A phone on Chrome 111 to 124 follows the round again.** The move
  between two screens threw there, and the screen stayed on the round before.
- `[Game]` **`/admin`'s reports end inside the screen**, the page scrolls whole
  on a low one, and the red count is read again with the list.
- `[Game]` **A press answers right up to its edge.** A button, a tile or a lid
  lifts under the pointer, and a click on the edge it had just left did
  nothing.
- `[Game]` `[Server]` **`/admin` opens again, and asks for its key only when
  the key is refused.** The statistics had outgrown the processor time
  Cloudflare gives a request, and the page took that failure for a wrong key.
  The browser now computes them.
- `[Game]` **A held brick shows its two arrows again** in the sliding puzzle,
  one at each end, the ways it can go.
- `[Server]` **A total is the sum of the points shown.** 382 and 94 could read
  477, the thousandths of each round adding up unseen.
- `[Game]` **A puzzle piece stays under the finger.** Picked up, it jumped to
  the middle of the pointer; it now grows from where it lay, held by the spot
  pressed.
- `[Game]` **The blind test plays where the network or a blocker cuts Deezer
  off.** The host's screen and the big screen loaded each clip from Deezer
  alone, and stayed silent when it did not answer. They now load it through
  Melee's server instead, as players' phones do, for the rest of the evening.
- `[Server]` **The quiz's Python questions are no longer easy ones.** _Facile_
  dealt eight of them, in French and Portuguese, to tables that do not code.
  They now come up in _Mélangé_ and _Difficile_ alone, and each names Python.
- `[Server]` **`/admin` says what a matchstick number was asked for.** _7303_
  reads _7303 · le plus grand_ or _le plus petit_, without which a
  flagged one could not be reviewed.
- `[Game]` **The rules of _Cinq indices_ say what a wrong answer costs.** They
  promised another try on the next clue, which is true when typing or buzzing:
  a wrong pick among the four names puts the player out for the round.
- `[Game]` **The music no longer stays silent on an iPhone that loaded it too
  early.** Safari before 27 can hand over a part of the app before it has run;
  every part loaded on demand is now waited for until it is ready.
- `[Server]` **A blind test's hits of the moment are the table's own country's.**
  Deezer's charts follow the country of whoever asks, which was our server:
  French and Portuguese tables were dealt German rap. They now come from
  playlists its editors keep, the world's and, for a French or Portuguese
  table, its country's beside them, as _Musique française_ says.
- `[Game]` **The corner menu drops rows that duplicate the corner or do not fit
  the page.** On `/admin` and `/admin/scenes`, the menu keeps language and theme
  alone (and no longer fetches the deployed build). On every page that already
  shows the house icon beside _Menu_ (`/admin`, `/admin/scenes`, `/assistant`,
  `/host/compose`, `/credits`, `/legal`), the menu no longer repeats _Accueil_
  nor offers _Plein écran_ or the big-screen block (_Devenir le grand écran_,
  _Afficher le QR code d’une table_); the big-screen block is also dropped from
  `/pair/:code` and `/host/new`. A wall inside a room (`/wall/:code`) is now
  treated as inside the room: _Accueil_, _Crédits_ and _Préparer avec un
  assistant_ are hidden there, and _Mentions légales_ opens in a new tab so
  following it no longer drops the wall's socket. Outside a room, the folded
  room-only rows (_Donner la réponse_, _Pause_, _Mettre le son_ and its volume
  slider) are no longer mounted inert in the DOM; _Donner la réponse_ and
  _Pause_ mount on the host console alone.
- `[Game]` **No sentence asks for a touch screen any more.** _Touche le carré_
  is _Attrape le carré_, and everything else that told a player to tap or use a
  finger says what to choose instead, in the three languages.
- `[Game]` **_En famille_ no longer switches speed off for the evenings after
  it.** The next ready-made evening pays for speed again.
- `[Game]` **La ruée's jar hides its crack until it bursts.** Players saw a stray
  dot in the middle of the screen while the pot climbed. The crack waited there
  as a line of no length, which some phones may draw as a dot.
- `[Server]` **A family name alone answers a quiz question about a person.**
  _Buffon_ is paid for _Gianluigi Buffon_, on every typed question that asks
  for somebody. The whole name is still asked for when a wrong answer bears the
  same one, or when the question already says it or asks for the full name.
- `[Game]` **Pressing _Lancer le son_ sounds the blind test on more Safaris.**
  The press first plays a moment of silence on two players. When only the
  second answered, or when the browser could not read that silence, every press
  ended on _Le son ne sort pas d'ici_ although the browser had granted it. The
  clip is now tried after any press the browser did not refuse outright.
- `[Game]` `[Server]` **A pawn catch-up helped says why it walked further.**
  In _En famille_ the seat alone in last place gains a square on a round it
  scores, and no screen said so: two alike answers that walked apart read as a
  wrong count. Its row now reads _Coup de pouce au dernier_.
- `[Game]` **Your own row stands in line with the others at a reveal.** It was
  moved off them, which read as a mistake; a thicker contour marks it instead.
- `[Game]` **Folding phones, open and closed, hold every screen.** On an
  iPhone Duo, a Galaxy Fold or an open Flip, a seated host saw the map cover
  the name to place, and had to scroll Petit Bac to reach _Stop_ — on an iPad
  too. Held sideways, any phone gave that host's sheet half its width. A
  console with no wall drew the pawns, the menu or _Donner la réponse_ over an
  answer when the question or the answers ran long; held sideways, its
  question now stands under the menu and the answers beside it. The menu no
  longer covers the round's count on _Most likely_, nor the hits in _Lumières_.
  An iPhone Duo opened on its side shows a player's reveal, lobby and final
  board whole, as a tablet does.
- `[Game]` **Lumières no longer goes dark after a good press.** On an iPhone
  one press could count twice, and the second was taken for a miss: the next
  square showed for an instant, vanished for a third of a second, then came
  back.
- `[Server]` **More than a hundred questions were wrong or unfair.** All
  1,759 rows from Mintaka were read again: records that had fallen, a decoy that was right too,
  a title asked by its own name, a spelling that took another answer.
  Eighty-four are corrected, forty-one are gone.
- `[Game]` **An answer that never arrived can be given again.** Refused under
  a pause, or lost in a connection that dropped, it left the seat's screen
  locked for the whole round. The screen now hands the answer back; a Petit
  Bac or slate sheet sends its lines again by itself.
- `[Server]` **A score below zero no longer freezes the table.** A host taking
  points back could bring a seat or a team under zero, and every screen then
  refused what the room sent.
- `[Shared]` **A question's id stays on the server.** The emoji rubric's ids
  spell the title to find, and each screen received them.
- `[Server]` **A round no longer waits for somebody gone.** It ends when the
  last seat it waited for leaves or is removed, and a room read back after a
  restart counts out the seats whose screens never came back.
- `[Server]` **Two candidates always hold the right one.** When a clip would
  not load and another took its place, the pair dealt to _Au choix_ was still
  the first clip's.
- `[Server]` **A pause stops the clock for good.** It started again under the
  pause when the seat holding the floor left.
- `[Game]` **A sound check stopped while it loads says nothing.** It announced
  a fault nobody had, or still played on the wall.
- `[Game]` **Found marks read in the dark theme**, in Pairs and in _Le compte
  est bon_.
- `[Server]` **Wrong or giveaway questions fixed.** The longest British reign
  is Elizabeth II's, no longer Louis XIV's; six questions whose words said
  their answer and twelve offering the same line twice are gone, and three
  more reworded. Seven clues of _Cinq indices_ are true again, and the
  silhouette of the two-humped camel says so in English.
- `[Server]` **The brick riddle leaves the quiz.** _A brick weighs 1 kg plus
  half a brick_ was hard only by the way it was put.
- `[Server]` **A crawler no longer opens tables.** Meta's followed every
  game's link and opened one empty table each, listed on `/admin`. A browser
  that signs itself as a crawler is now refused a table.
- `[Server]` **`/admin` lists a table once somebody sits at it.** One opened
  and left empty no longer shows among the live tables.
- `[Game]` **Lumières asks less of a phone.** The ring a hit leaves behind was
  redrawn on every frame of the race; it is now stamped in one go, which takes
  a quarter off the work of each hit. It also stands over the squares, so
  Safari on an iPhone no longer shows one again for an instant after its hit.
- `[Game]` **Cinq indices never cuts its four names.** With long film titles a
  phone lost two answers off the bottom of the screen. The names now size on the
  longest, stand one a row when they need to, and the clues already read give
  way on a short screen.
- `[Game]` **Lumières' count stands in the middle of the screen**, as every
  game's does; it sat on the right.
- `[Game]` **A full table's podium no longer runs under _Manche suivante_** on
  a phone's console, which keeps the best three when five do not fit.
- `[Game]` **The console's _Jogadores_ tab is whole on a 320px screen.**
- `[Game]` **`/admin`'s five figures close their box on a phone**, the last one
  across both columns.
- `[Server]` **A guest who comes back is the same guest.** A phone that left
  its browser in the lobby lost its seat and came back as the next number:
  _Invité 3_, then _Invité 4_, then _Invité 5_. The table now remembers the
  number it dealt to each browser, and gives it back.
- `[Shared]` **A break no longer empties the scoreboard.** With the console left
  open, a seat whose phone was locked for ten minutes went, and its score with
  it. It is kept half an hour.
- `[Shared]` `[Server]` **The quiz takes the right answers it refused.** A line
  that says the answer twice is right, _Pise la tour de Pise_, as is one led
  in by the question's own words, _La tour de Pise_ for _Pise_; _trois ou
  quatre_ is still refused. A question asking a nationality or an origin takes
  the country and its adjective in either gender and in three languages,
  _Italie_, _italien_ and _italienne_: 283 rows. The rest of the bank was read
  for the same fault, by family: a singular typed for a plural was refused on
  156 French answers, 91 English and 74 Portuguese, and a plural typed for a
  singular on 2,064, 1,305 and 878. Both are now taken, unless a decoy is the
  other number of the word. A colour is taken in either gender, 34 rows, and
  eleven more answers, jobs and people among them, were given their other
  gender by hand.
- `[Shared]` **A symbol in an artist's name is read as its letter.** _Pink_ is
  right for P!nk, _Kesha_ for Ke$ha; `$5` stays money.
- `[Shared]` **The ready-made evenings deal French song from the lists Deezer's
  French editors keep**, one a decade, and no longer from a chart that depends
  on the country asking. The entry reads _Chanson française_.
- `[Server]` **The last word found counts, even with a tile laid after it.** On
  _Mot le plus long_, the longest word a row has spelled is the one paid when
  the clock runs out, erased or not. _Le compte est bon_ keeps the nearest
  number made the same way, and _Mot mystère_ the last full word written.
- `[Game]` **A map a phone cannot load no longer takes its screen down.** On
  25 December one phone of twelve met the error screen at every _Atlas_ round,
  reload after reload. The round now stays up over a bare sea, with _Recharger
  la page_ while it is still being answered, and a file lost twice in a row is
  fetched again past the browser's own cache.
- `[Game]` **A chat bubble's tail points at whoever spoke.** It was a square
  barely wider than the card's edge, and read as a white diamond laid on it. It
  now opens out of the bubble, on all four sides, under the same shadow.
- `[Game]` **A screen opened during a deploy no longer lands on the error
  page.** For under a minute after one, a page can come from the new version
  while its files still answer 404. The tab reloaded once, met the same 404
  and gave up; it now tries three more times, five to twenty seconds apart.
- `[Game]` **Firefox leaving a page that is still loading is not a fault.** The
  soundtrack, the motion engine, the map and the dictionaries read a module
  Firefox had just dropped, thirty-two reports in one evening. Nor is a view
  transition skipped on a hidden page, nor a console taken over from another
  screen.
- `[Server]` **Four adult questions about real people's bodies and sex lives
  are gone** from the quiz.
- `[Game]` **`/admin` holds still when _Sans mes tables_ is ticked.** The count
  of rounds left out took its place in the bar, which wrapped the switch onto a
  second line and pushed the page down. It now fades in under the switch.
- `[Game]` **`/admin`'s side panel stays put past the end of a scroll.** The
  bounce at the top and bottom of the page carried it along.
- `[Game]` **The sound no longer says it is missing while it is starting.** On
  an iPhone the browser takes up to two seconds to let a page play, longer than
  a round takes to open: the first blind test of a table said its sound did not
  come out, then played. The screen now waits for the answer before it says so,
  and a press made while it waits counts, where it was ignored.
- `[Game]` **A connection that hangs is dropped and tried again.** On a network
  whose IPv6 fails now and then, Firefox left a screen waiting up to twenty
  seconds as it opened or reloaded. After two and a half seconds the screen now
  opens another connection, which takes the working road at once.
- `[Game]` **Every row glides when a player comes or goes during a reveal.**
  The rows that had just changed rank jumped to their place, and a player
  leaving mid-climb jumped before fading.
- `[Game]` **The host's console shows every time of Reflex and Inner clock.**
  Past twelve players the finishing order stands in two columns, as on the
  room's screen, where a table of twenty-four was cut after fifteen; where a
  column leaves the names no room it stays in one and the page grows.
- `[Game]` **A phone as the room's screen holds a full table.** Around the
  track, the lobby's card ran under the cases and left the players out; it now
  gives up its rules and its extra words first. Reflex's last six times are
  back at 320×568.
- `[Game]` **A name kept for guests says so.** Typing _Guest 2_ as a nickname
  was answered _someone already took that nickname_, though nobody had.
- `[Game]` **A code left before it is answered leaves a new visitor new.** A
  seat is kept once the table answers, not as the page opens: leaving within
  the second or two a wrong code takes no longer costs the home its opening
  line.
- `[Game]` **A guest leaving the table keeps their name to the end.** The
  lobby was redrawn without them for half a second before the home arrived.
- `[Game]` **Every time of Reflex and Inner clock fits on the room's screen.**
  Past twelve players the finishing order stands in two columns, where the
  last places ran under the edge of a 720p screen and over the standings on
  one standing up.
- `[Game]` **The room's screen no longer freezes as a player sits down during a
  reveal**, and in Safari a row of the standings no longer splits over the two
  columns when one leaves.
- `[Game]` **The countdown stays whole on a small phone in Firefox.** On a
  host's screen opened as a round counts in, the hidden header could keep its
  row and push the number under the tabs.
- `[Game]` **A press on the home before the app has loaded goes through in
  Firefox.** Leaving the page cuts what it was still loading, which Firefox
  reports as a missing file: the page took it for an old version and reloaded
  itself over the table being opened.
- `[Game]` **Shades keeps its press whole in Safari.** On a tall phone the
  colour's card took the room of a card twice its size, and _J’envoie ma
  couleur_ was crushed beside it until its words ran out of the button.
- `[Game]` **On the room's screen, a title stays on its list.** With two
  players on a 1080p screen, _Classement général_ stood at the top of its
  column and its two rows 330px under it. The title and the rows now stand
  together in the middle, at the reveal and on the final board, on points and
  round a track, and the round's own block does the same for a game without a
  question. A phone lying down as the room's screen shows the final standings
  it left out. On a host's phone, the times of a reflex race stand under their
  title, and those of an inner clock no longer cover the target.
- `[Game]` **A code nobody answers leaves a new visitor new.** A stale
  invitation, the square of a closed table, a code typed wrong: the page
  that looked it up left an empty list of seats behind, and the home read
  that list being there as a device that had sat down — the line under the
  wordmark and the pictured door were gone on the way back. A list left
  empty is no longer a trace, whichever page wrote it. The other way round
  is meant: a guest who gives their seat back, or whose table closes, holds
  nothing the home could resume and is greeted as a first visit again, and a
  host who forgets every table they ran is back on _Première partie_.
- `[Game]` **No game's name is cut inside a word on the shelf.** At twice
  the text size on a phone _Quiz_ read _Qui / z_ and _Blind test_ took four
  lines; at the ordinary size a 320px phone, a phone lying down and several
  window widths already wrote _chrono-logique_ and _Hor-loge_. A spine is
  now dealt 17.5rem at least, where the longest word holds beside the tick
  and the rules token, and a shelf narrower than that stacks each spine: the
  tick and the rules token on a row, the name the whole width under them.
  Names are no longer hyphenated. On a 320px phone at twice the text size a
  family's row ran past the screen's edge, its spines with it: the heading
  now folds, _Tout_ under the family's name, and _Tout décocher_ takes two
  lines where it needs them.
- `[Game]` **The door under the shelf grows with its words.** At twice the
  text size _Ouvrir une table · 21 jeux_ ran to four lines in a press three
  lines tall, touching its top and leaving by the bottom. The press keeps
  its label off its edges at any size, and on a screen too short for it — a
  small phone at twice the text size — the band is no longer held to the
  bottom, where it covered half the shelf.
- `[Game]` **Four screens that ran over in Safari and Firefox.** On a 320px
  phone the fourth answer went off the screen under the longest question, and
  a silhouette's question passed the edge of its card; in Safari the final
  board of a full table scrolled on a track, a riddle's question took a line
  more than its card held on a phone lying down, and a Petit Bac line focused
  with the keyboard up stayed half cut.
- `[Game]` **A visitor who has done nothing is still new the second time.**
  The home wrote an empty list of recent tables on every device it opened
  on, and that key is what marks a device that came before and one that ran
  a table: a reload showed the returning home, and its door led to the
  best-of. It now empties only a list the device holds.
- `[Server]` **Two seats never read the same.** A seat could type a guest's
  wording as its name — _Invité 2_ beside the table's own second guest — and
  the two read alike on one screen and apart on the next. A name that reads
  as a guest's in French, English or Portuguese, case, accents and spaces
  aside, is refused with the line a taken name gets, on arrival and on a
  rename; typed for a guest whose screen is away, it is the offer to take
  that seat back.
- `[Game]` **A lobby changing its game no longer cuts.** The player's card,
  the console's heading and the wall's cross-fade from one game to the next
  while the seats glide to their new place, and the name in the console's
  header rolls over.
- `[Game]` **The wall's lobby holds on every shape of screen.** It is laid
  out by the way the screen stands, never by its width: a television's own
  browser (960×540, 960×480) cut the address and the last seats, a
  television hung upright stood its code halfway down an empty column, and
  a phone lying down broke the code in two.
- `[Game]` **A phone lying down as the room's screen shows a square a camera
  reads.** Under the code's card and over its own words the square was 51px
  at 667×375 and some thirty at 568×320. Under 30rem tall the words go and
  the square takes their height — 100px at 667×375, 113 at 844×390 — and
  under 21rem, where no height is left for one, it goes and the card says
  the code and where to type it. Under its browser's own bars such a screen
  seats its table three to six abreast, where a table narrower than 18rem
  stood one seat a row.
- `[Game]` **The address under the code stays in its card on the room's
  screen.** _À taper sur_ and the site's address are one piece, and the
  published site's is longer than a development machine's: on a television's
  own browser it ran out of both sides of the card, and on a tablet stood up
  round a track it took the words' column, _Scanne pour jouer_ running one
  letter a line down a card twice the screen's height. The card is as wide as
  the address needs on a short screen, the address gives up its size before
  it leaves the card, and where the square already prints it whole — a phone
  as the room's screen — the code stands alone. The widest code dealt, four
  `W`, no longer breaks in two there, and a full table on a phone stood up
  is seated two to four abreast, where one column drew 24 seats as 24 rules.
  Round a track, a wide code no longer takes the words' column on a screen
  stood up: the square gives way before the words do, and the code is held
  to what its card can spare. In Firefox the address under the square broke
  at its slashes, a line more than a phone-sized wall has: the seats under
  it were cut through their names.
- `[Game]` **Typing a name no longer moves the lobby behind it.** The guest's
  name field was counted as hidden under the band it sits on, so its focus
  scrolled the page to its foot.
- `[Game]` **The reveal's _Cette manche_ is whole in Firefox and Safari.** The
  plain felt laid under the round's podium also covered eight pixels above it,
  where the title stands, and cut the foot of its letters. It now reaches past
  the podium's sides alone, as it does under the standings and the answers
  nobody was paid for.
- `[Game]` **The home's first screen, pressed early and read large.** A host
  who had already run a table and pressed _Ouvrir une table_ before the app
  had loaded was sent to _Première partie_: the served page now holds both
  doors and shows the right one from its first paint. With nothing ticked,
  the door under the shelf reads _Ouvrir une table · aucun jeu_, so it no
  longer carries the name of the door above it, which leads elsewhere. At
  twice the text size on a phone, _Mêlée_ no longer runs under the menu, nor
  the sentence after it, the code and _Rejoindre_ stay inside their door,
  and the door's picture gives way to its arrow; the ready-made line-ups go
  one to a row with their names whole — _Première_, _générale_ were cut —
  and _Composer_ goes under _Ta partie_ instead of over it, as it did on a
  320px phone at any size. On a browser that knows no container queries the
  page drew its headings at the caption's size and its code field 10px
  tall: it now draws the plain ones.
- `[Game]` **The invitation and the game pages read right on a television of 2020.** On a browser with no container units, the code to type was drawn at
  the size of body text, and so were a game's name and its headline. The code
  is now sized off the square beside it, and a game's texts keep their
  smallest size. Nothing changes on a current browser.
- `[Game]` **A browser with no Web Audio runs a room.** An iPhone in Lockdown
  Mode has none, and the console showed the error screen at the first press.
  It now plays with no cue and no soundtrack.
- `[Game]` **The menu's exits say what they cost to whoever hears the
  screen.** _Terminer_, _Changer_ and _Fermer_ take the focus as they replace
  the press that asked for them, with their warning read out, where the focus
  fell back to the top of the page. The warning is no longer read before the
  exit is asked for.
- `[Server]` **A closed table remembers it was closed from the first
  instant.** The room wrote it once its storage had finished emptying, so a
  phone coming back in that gap was told the code never held a table, and a
  table opened on the same code could have its one-hour deadline replaced by
  a day's. The two are now written together.

- `[Game]` **The home's code box takes a code and nothing else.** The field
  held six characters for a code of four: it now keeps four, drops the space
  or the dash a code read aloud is written with, and shows them in capitals
  as they are typed. _Rejoindre_ waits for a first character instead of
  answering an empty field. The field never gets narrower than four of the
  widest letters, on the home and on a game's page: _WWWW_ was cut beside
  its press on a 360px phone and, in French and Portuguese, on a desktop.
  The press goes under the code on a phone instead.
- `[Game]` **The shelf's _Tout_ presses are 44px tall on a phone**, where
  they were 40, and the ready-made row is walked by Tab in the order it is
  read: _Ta partie_ used to be drawn first on a phone and reached second.
- `[Game]` **A first visit's rough edges.** A room's tab read the English
  home page's title until the room drew: the shell now says _Mêlée_ alone.
  An address no table answers says so at once, with no name asked first.
  A seat's own name is cut no sooner than its neighbours' on a phone — the
  chevron of its press gives way where the chip is narrow, so _Mamie
  Jeanne_ stands whole on her own seat. The field of a refused name takes
  the focus, and a copy press whose word wraps stands centred in it.
- `[Game]` **The invitation page fits its screen.** At 1024×768 and on a
  television's browser it ran 200px past the bottom, the QR code cut. It is
  now two halves on a screen lying down and a stack on one standing up, and
  the square gives way before anything is cut.
- `[Game]` **A page changing in a tab nobody is looking at no longer raises an
  error.** The browser skips the animation there, and words it in a way React
  stopped recognising; the page always changed, but each one was reported as a
  fault.

- `[Game]` **A ranking reordered during a reveal no longer flies in from the
  top of the page.** Its rows remembered where they stood while the reveal
  was still arriving, a page away from where the next change found them; a
  score corrected by hand mid-reveal showed it on every phone.

- `[Game]` **Nothing on `/admin` scrolls sideways or sits under the corner
  buttons.** Six sheets ran wider than their box under a 1440px window —
  _Jeux les plus joués_ was cut at _Réussite_ — and the dates of the period
  slid under the way home. A table's optional columns, two sheets side by
  side and the statement line now follow the room the panel has, never the
  window's width; _Jeux les plus joués_ takes the whole panel, _Les plus
  lâchés_ under it; a round's content gives way before any figure does, and
  a squeezed game name takes a second line.

- `[Game]` **The menu opens at its own height.** _Report a problem_, _Project
  with a code_ and every other fold were drawn open for a moment, then closed
  under the hand, on every page and every screen size. They now start closed,
  and closing one no longer drops its last few pixels at once.

- `[Shared]` **A typed quiz answer takes a number in digits or in words.**
  `4`, `quatre` and `four` all answer _Quatre_, and `deux` answers _2_, in the
  three languages; a compound such as `dix-sept` is still only a word. A
  question about the word itself (_how do you say 7 in English?_) still wants
  the word.

- `[Shared]` **Inner clock pays a press shown as 0,0 s in full**: the reveal
  prints the gap to the tenth, yet a press 40 ms out was paid 98 and never
  counted perfect, so nobody walked the board's top step. Under 50 ms is now
  dead on: the whole hundred, and the three cases of a perfect answer.

- `[Shared]` **A puzzle move lost on the way can no longer split a seat's
  board from the server's.** Every move names how many the server took before
  it, so the ones behind a lost move are refused instead of played on another
  board, and a seat whose move was refused goes back to the server's board at
  once. Protocol 104.

- `[Game]` An Atlas on France or Portugal no longer shows its own
  rectangle, inked and shadowed, inside a frame of another shape: the
  neighbours run on to the frame's edge, and the frame's ink is drawn over
  the map rather than under it. The ready band stays over the player's own
  standings row as the list scrolls. Pressing the big screen in the console's
  _Salle_ tab puts the caret in its code field and scrolls it to the middle.
- `[Shared]` **The 3, 2, 1 beeps are a whole second apart, every round.** The
  speaker lays the whole count on the audio clock as it begins, where a timer
  per second slipped behind a busy television and a snapshot landing late
  struck two beeps together or none; the server opens each count a silent
  600 ms early so the "3" is never missed. A lower, longer tone sounds the
  nought, the ticks are longer and louder, and the soundtrack plays calm under
  the count.

- `[Game]` **The wall's boards on a track.** The final board stands the
  winner once: the race beside the winner's card lists the seats after it,
  on cards as tall as they ask rather than cut under a scrollbar on the
  console or spilling off the paper on the wall, and the winner's case reads
  _100_ beside the finish's flag. One or two pawns on a case are drawn whole
  at any size — a 100-case track on a television reporting 960×540 drew them
  as a head alone — over the number's corner where the case is too small for
  both. Single-line names and answers clip across only, so the foot of their
  letters is no longer cut on the wall, and the round's first row keeps its
  answer at the other rows' size instead of cutting it short.

- `[Game]` **A brick solve the server never counted no longer locks the
  board**: once the cleared card is down, a seat still holding a solved board
  takes the server's back and plays on, and a move the socket could not send
  is no longer drawn. The red brick with a clear way also goes on past the
  last cell into the door under the finger, and let go there it leaves.

- `[Shared]` A blind test answered cash with only the title or only the
  artist is paid as a right square, 54 to 60, instead of 36: the same half is
  often enough to win the square by elimination.
- `[Shared]` A typed quiz answer naming a person family name first —
  _Goldman Jean-Jacques_ — counts like the name in its usual order.
- `[Game]` A screen that wakes long after its table emptied and closed no
  longer files an error report: past `ABANDONED_SEAT_MS` without a snapshot,
  `room_not_found` is the room ending, not a fault.
- `[Shared]` **A right square walks two cases on the track, clocked or not.**
  Where the room paid for speed, an answer short of perfect was measured
  after the clock had taken its tenth, so a right square's 54 walked one case
  like a duo's 36. The board now counts what an answer was worth before the
  clock: a duo one, a square two, cash three.

- `[Game]` **A press that waits on its page says so.** Past a quick beat, a
  bar sweeps along the top of the screen, the arrow on the card or button
  pressed turns into a spinner and the pointer turns to progress until the
  next page moves in, so a phone drawing it for half a second no
  longer reads as a press that missed.
- `[Game]` **A press no longer sits still before its page moves in.** A card,
  a link or a link drawn as a button stays pressed down from its release
  until the next page's transition starts, where it popped back up and left
  the page frozen for 300 to 500 ms on a phone while the next page rendered;
  a link no longer blanks its label while it waits.
- `[Game]` **A tooltip stays open while the pointer crosses onto it**, as
  WCAG 1.4.13 asks: a press's name and a cut name used to vanish the moment
  the pointer left the press, the admin's figures likewise.

- `[Game]` **A ready-made start keeps its games apart in the composer**:
  _Partir de Mêlée générale_ laid its cards in the order the line-up names
  them, seven blind tests in a row, and the table would have played them
  so. The composer now deals an evening that names no order the way the
  lobby does, each game spaced from its last.

- `[Game]` **_Jouées récemment_ has its own bones while the home page
  loads**: a kept box takes one height and a played ticket one cell of a
  grid, a name too long cut short with its whole in a tip, so the served
  page draws as many bones as the row held last time at exactly their size,
  under its title, and none for a row that will not come: nothing moves as
  the line-ups land.

- `[Game]` **_Jouées récemment_ is set out, not dropped in**: the row of
  played tickets slides in after the kept boxes as the home page opens,
  where it used to appear at once as the bones gave way.

- `[Game]` **_Tes parties_ waits on bones a box tall**: they no longer
  stretch over every row and the played tickets the page holds room for, and
  a kept evening's _Ouvrir_ pill sits on the line of the presses beside it.

- `[Game]` **A pinch on the map stays a pinch.** On the reveal's map, which
  lets the page scroll through it, the browser no longer takes two fingers
  drifting up or down for a scroll and cancels them mid-gesture; a pinch
  begun during a glide starts from where the map is drawn rather than
  jumping. _À l'échelle_ measures its pinch by the straight gap between the
  two fingers from where they landed, keeps them once they slide off the
  stage, and a laptop's wheel resizes the figure too.

- `[Game]` **À l'échelle's sizes rise again on a reveal**: every seat's
  silhouette fades up behind the figure one after another, where they stood
  there at once from the first frame.

- `[Game]` **Four cuts the neo-brutalism audit found**: a player's own row,
  held at the top of the standings as the page scrolls, stops under the
  corner Menu rather than hiding it; a console lying down and short judges
  with the answer under the buzzer's name and the four verdicts under the
  Menu, where the answer's title ran under it; the winner's name on the
  final podium is sized to its longest word and never ends on an ellipsis;
  and an evening's name on its box is no longer hyphenated inside a short
  word (_Mê-lée générale_).

- `[Shared]` **Petit Bac: _J'ai fini_ locks the seat's votes**: once a
  seat says it is done with a category, its _Ne compte pas_ presses are
  disabled, and the server refuses a vote sent after it (`vote_finished`)
  rather than scoring the row again.

- `[Shared]` **A typed answer may leave out what the question already
  says**: _Quel jeu Assassin's Creed…_ is answered _Odyssey_. The leading
  words of the answer that the prompt names are optional, unless what is
  left is also what a decoy reads as.

- `[Game]` **A wall standing up gives the round its share of the height**:
  on a tall screen the reveal's round block — Case noire's grid and black
  word, Casse-tête's rows, Réflexe's race — was drawn a few pixels tall
  under the standings. The round and the standings now share the height,
  the rest of the seats stand under the podium rather than in the middle
  of an empty band, and a full table's standings take two columns.

- `[Game]` **A pawn already home no longer reads _+0 case_**: a round that
  walks a pawn nothing prints nothing beside it, as the standings did, and a
  seat on the last case reads _Arrivée_ on its own reveal rather than a
  failure.

- `[Shared]` **A digit is never a typo**: a typed answer one or two letters
  off is still forgiven, but never across a number — _1ere guerre mondiale_
  no longer passes for _2nde Guerre mondiale_, nor _1918_ for _1919_. In
  every game that matches a typed answer.

- `[Server]` **The assistant's door explains the latest settings**:
  `describe_games` now says what the blind test's `crossesGenres` does, and
  what Mot mystère's `wordLengths` and `language` and Mot le plus long's
  `language` mean.

- `[Game]` **A game removed from the composer leaves smoothly**: its card
  slides out and its room closes under the cards below, where it used to
  vanish at once and drop the list a card's height. The plus of _Ajouter un
  jeu_ turns on hover without sliding down.

- `[Shared]` **A clip that ran out under the reveal offers a replay alone**:
  the screen playing the blind test's clip tells the room when it has played
  out, and the console's _Pause_ fades away, leaving _Depuis le début_ — a
  pause over a clip already silent did nothing, and the _Reprendre_ after it
  started the track over from the top.

- `[Game]` **Nuancier shows the colour being built, and points at both
  controls**: on a phone held upright the chip beside _Envoyer_ takes the
  height the square leaves, up to three and a half presses tall, and the
  thumb still to touch moves on its own — the square's in a small loop, then
  the strip's to and fro once the square has been moved. Under reduced
  motion each keeps its still ring.

- `[Game]` **Cinq indices' four names span the width**: four short names
  sat in a narrow square in the middle of the screen; they now take the
  whole width whatever their length.

- `[Game]` **Lumières' reveal draws the longest bar for the most hits, and
  every phone reads it**: a lane stamped with its traps no longer shrinks its
  own bar below a lower count's, every lane now measured on the same track,
  and a seat's screen ranks every seat's hits, traps and pay at the reveal,
  its own lane underlined, each bar under its name.
- `[Shared]` **A paused clip no longer stops the table's ready**: pausing or
  resuming the blind test's clip on the reveal leaves the hold running, so a
  table ready over a paused clip opens the next round; only _Rejouer_ still
  waits for the host's press. A clip that ran out resumes where the round's
  clip began, and three seconds into the reveal the clip fades down to the
  soundtrack's level so the table can talk over it.

- `[Game]` **A kept evening's _Ouvrir_ pill opens it**: the row of
  presses at the box's foot no longer covers the pill, which showed an
  arrow cursor and answered nothing.

- `[Game]` **A card dragged in the composer follows the pointer**: the
  cards it passes step aside to show where it lands, as every other list
  drags. _Tes parties_ waits on bones shaped like its boxes, no longer like
  the tickets they replaced.

- `[Game]` **A kept evening renamed in the composer is renamed, not
  copied**: saved under a new name, it takes the old one's place among
  _Tes parties_ and the address follows it. A long name scrolls in its
  field instead of pushing the colour press out of the head.

- `[Game]` **A setting changed on the composer's first card is saved**: it
  left _Enregistrée_ checked and kept the card as it was loaded.

- `[Game]` **An evening changed in the composer no longer stands twice on
  the home page**: the tables that played it follow it, where they stayed
  on the old line-up beside the saved one.

- `[Game]` **Editing an evening that brought its own questions keeps them**.

- `[Game]` **The settings nobody could read say what they do**: _Ce qui
  vient de France_ is now _Questions sur la France_ — _Musique française_ in
  the blind test — over _Mélangées_, _Seulement_ and _Aucune_, each with a
  line saying what it deals. _Ordre_ and _Après la liste_, once _Ensuite_,
  say the same under each choice, in the composer and the console.

- `[Game]` **No strip of options hangs over its edge any more**: Case
  noire's domains, Le juste chiffre's topics and the blind test's sources
  stacked below a width measured without the check a selected option carries,
  so their longest option ran over its neighbour. Each is measured again with
  every check showing. The two sentences Atlas asks between wrap on a phone.

- `[Game]` **The composer says what the speed bonus does**, as the console
  already did.

- `[Game]` **The composer's cards drag again, and its column keeps up with
  quick presses**: react-aria's inline `pointer-events: none` on the grip let
  every press fall through, so no card moved with a mouse or a finger. A card
  pressed again no longer replays the middle column's turn, and a second
  card pressed while it turns is no longer lost under the browser's pictures.

- `[Game]` **The film scores' note under the blind test's sources is gone.**

- `[Game]` **The level says nothing under it**: _Facile_, _Mélangé_ and
  _Difficile_ speak for themselves, and the line each chosen one wrote under
  the strip is gone in every game.

- `[Game]` **The composer's menu stands alone in its corner**: the table's
  column starts under it rather than beside it.

- `[Game]` **Picking a game in the composer's shelf no longer moves the
  rows below**: the minus that comes with a count narrowed the card's text,
  and half the cards grew a line under the pointer. Its room is now kept from
  the start.

- `[Server]` **A page no longer reloads then crashes when Cloudflare
  stumbles on one of its files**: the asset server answered a chunk 500 for
  half a minute after a deploy, and the page reloaded, then showed the error
  screen. The page now reloads up to four times in a row, waiting longer each
  time.

- `[Game]` **The composer loses its stripe and shows its scrollbars**: the
  gutter kept for a page that never scrolls drew a dark band down its right
  edge, and its columns' bars were painted in the card's own rule, nearly
  invisible. In development the console now flags any page that leaves that
  stripe, and a bare `scrollbar-color` fails the style tests.

- `[Game]` **The last row of _Partir de_ keeps its edge**: a second clip
  inside the fold cut the ready-made evenings' bottom row flat.

- `[Game]` **_Tes parties_ no longer reads as empty while the home page
  loads**: the row the page holds open for them breathes with ticket-shaped
  placeholders, as many as its remembered height fits, which fade off over
  the tickets once they are drawn.

- `[Game]` **A quiz question with a picture keeps its field in view with the
  keyboard up.** Taking _Cash_ in _Au choix_ drew the field over the
  question, its subject pushed off the top; a flag, an outline, a figure or
  a face held its full height in a typed round and pushed the field under
  the keyboard, on a player's screen and a seated host's alike. The picture
  now sizes off the height the round has left, and the field folds inside a
  box of its own. Measured with the keyboard up for every picture rubric.

- `[Game]` **Opening a table leaves the page at once.** Every door to a new
  table loads that page's code as it is drawn, so the router no longer holds
  the home page, still clickable and saying nothing, while it downloads.

- `[Game]` **The quiz's subjects fit the console's panel again.** Sixteen of
  them overflowed three columns sized for twelve; they now sit eight, four,
  two or one to a row, measured on the widest label, in Portuguese.

- `[Server]` **`/admin` counts a right staked pick as right.** A blind test
  or a quiz played _Au choix_ wrote only the cash answers as correct, so 80
  blind test rounds in production read 0 right: a pick among two or four
  stays off the track's top step, and the ledger had read that as wrong.
- `[Game]` **A seat's own reveal lines up every row.** The rows share one
  grid, so places, names, the stake each seat took and what the round paid
  stand in columns: the stake no longer fell under the place on one row and
  at the far end on the next. Every row prints what it walked, _+0 case_
  included, and a reflex press the round did not pay shows its reaction in
  ms rather than _Pas de réponse_, ahead of the seats that never pressed.
- `[Server]` **The French rebus takes nine more original titles** — _Snow
  White_, _Beauty and the Beast_, _101 Dalmatians_ and six others —
  beside _Ghostbusters_, which it already took.
- `[Game]` **The console's panel tabs keep their labels off the edges.** A
  label's own size overrode the tab's, and _Joueurs_ ran into the edges of a
  quarter of the panel; it is set at the tab's smaller size again.
- `[Game]` **The composed evening's name reads as a hint until it is one.**
  _Ma partie_ is drawn muted, so an empty field no longer passes for a name
  that will not erase, and it keeps its width as the first letter goes in.

### Internal

- **`pnpm worktree finish <branch>` lands a worktree, then cleans it up** once
  its run is green. `land` and `clean` stay for doing one alone.
- `[Server]` **`cf` replaces Wrangler.** The Worker is described by
  `apps/server/cloudflare.config.ts`, staging and production sharing all but
  their names, domains, database and rate limits, and built by Vite, over the
  game built first. A variable of the local modes reaches no deployed Worker.
  Cloudflare takes no commit older than this one once it is deployed: a bad
  deploy is reverted on `main` (`docs/operations/deploying.md`, _Roll back_).
  `pnpm usage` and `pnpm storage` read their token from Bitwarden.
- **A mail comes before Cloudflare's daily limits do.** Production's server
  reads every hour what the account spent today — requests, object duration,
  database rows — and mails the owner past 50 %, then 80 %, of a ceiling, once
  each a day. The mail names the limit and comes from Melee, and one also says
  when the check itself has stopped working. `pnpm usage` now prints the rows
  too.
- `[Game]` **`domutils` is held at 4.1 or later.** Six advisories covered the 3.2
  that `linkedom` brought in to prerender the pages. It runs at build only, on
  our own pages, and the built site is the same byte for byte.
- `[Shared]` **Production deploys are three commands, one action each.**
  `pnpm deploy:production` only starts the deploy, `pnpm deploy:check` follows
  it and prints the commit production serves, and `pnpm tables:live` lists the
  tables playing. The deploy no longer refuses while one plays, and `--force`
  is gone.
- **Dependencies moved up.** pnpm, Vite+, lucide and Hono's Node server.
  `sass` stays under 2, which Vite+ does not take yet, and `flag-icons` at its
  version: rebuilding the flags re-tiers them from fresh Wikipedia views.
- `[Server]` **The question build deals no line twice.** Swapping a decoy
  only looked at the ones already kept, so it could land on the next one.
- `[Server]` **The build's own files no longer count against Cloudflare's
  daily requests.** Every file of `/assets/*` went through the Worker, some
  fifty a fresh browser, and a day of tests reached 75 % of the ceiling that
  stops the game. The asset server now answers them for free; the Worker sees
  the lost ones alone, which stay a 404, and the deploy probe checks it.
- `[Server]` **A room answers the close a page sends as it leaves.** It never
  did, and Firefox held the socket of a page already left for twenty seconds.
- **A change meets the three browsers before `main` does.**
  `pnpm worktree land` plays the whole CI on `land/<branch>`, puts the commit
  on `main` once green and waits for staging; landings from one machine take
  turns. `main` no longer plays again a commit already green, Markdown on top
  of one included, and staging takes the newest green commit instead of the
  head alone, so neither a red `main` nor a push that follows holds it back.
  `land --now` is the hotfix's way past the suite.
- **Every dependency at its latest, Hono 5 included.** TypeScript 7.1,
  Vite+ 1.11, plugin-react 6.4 with `oxc-transform-react` 0.164, Playwright
  1.66, Lighthouse CI 0.18, Wrangler 4.177 and pnpm 12.30, with the Worker's
  `compatibility_date` moved to 2026-12-17. Sass stays on 1.x: the Vite that
  Vite+ ships declares `sass ^1.70`. The `ws` override and
  `peerDependencyRules` are gone from `pnpm-workspace.yaml`, the first fixed
  upstream, the second no longer needed.
- **The end-to-end suite runs in Firefox and WebKit too.** CI
  measures every layout and plays one whole game in the three engines, and
  staging waits for all of them; the other journeys, about what the app does,
  stay in Chromium. `MELEE_E2E_BROWSER` picks one for a run by hand.
- `[Game]` **Staging no longer asks for the audience tracker.** The collector
  counts the published site alone and refused each staging page, which wrote
  the refusal in its console. `index.html` now loads the tracker on
  `https://melee.adrienlcp.com` and nowhere else.
- `[Server]` **Two server tests hold on a loaded machine.**
  `worker-object.test.ts` starts its runtime again when `workerd` dies as it
  boots, three times at most, and reports the last failure. The bounds of
  `broadcast-cost.test.ts` are read on a clock the test drives, with no socket
  between the screens and the room, and its cost in processor time rather than
  in elapsed time: it no longer skips itself on a busy machine.
- **A layout test no longer loses its ten seconds to the test beside it.**
  `menu-opens` read every stylesheet as `?direct`, which the dev server
  compiles apart from the module a page imports: 303 sheets of Sass at once,
  five seconds during which the console of the `choice-fits` test on the
  other worker waited up to 600ms a module, and once said hello 9.7 seconds
  into the ten its tiles are given. It now imports the sheets in the page,
  from the modules the warm-up compiled.

- **The rollback drill no longer fails on a hold the writer had time to
  store.** It allowed a round's start to move by the time between the Worker
  stopping and the console's reconnect beginning, where a stored hold runs
  from the console's socket closing to its hello: the first table read, on a
  Worker still cold, came back 5.7 s on and was refused. The bound now runs
  from the screens leaving to each one welcomed back.

- **`pnpm worktree clean --stop-servers` no longer stops half-way.** A
  server's child, already taken down with its parent's tree, was killed a
  second time and the failure ended the clean-up with the worktree still
  there; a process already gone is now skipped.

- **The docs call the product by its one name.** The plans, `PRODUCT.md` and
  the rules audit no longer spell the former name or its old hosts; the code
  that clears the keys it left in players' browsers still does.

- **`pnpm deploy:production` refuses while a table plays.** It reads
  `rooms_live` first and names every room holding a seat that moved in the
  last fifteen minutes, since a deploy cuts their sockets; `--force` deploys
  anyway.

- **A worktree's life and a commit's CI run are commands.** `pnpm worktree
  new | land | clean | sync` cuts a session's worktree with its ignored
  inputs, lands it on `main` (rebasing again when `main` moved), and removes
  it only once nothing is left unlanded and no process runs from it;
  `pnpm ci:watch` follows a commit's run job by job and prints each failed
  job's log up to its error. Every script is listed, with what it writes, in
  `docs/operations/scripts.md`.

- `[Server]` **Every round keeps how it paid.** The ledger writes each seat's
  stake, verdict measures, points, clock share, time and pawn walk — told
  apart by its pawn, never its name — beside the board, catch-up and clock
  the round was paid under, and `/admin` shows it on the round sheet, so a
  score somebody doubts can be checked from the evening it happened.

- **The deploy's probe asks for the shell again when its script is gone**:
  an isolate still on the last build served `/fr` naming a script the new
  deploy no longer holds, and the probe retried that dead path until it gave
  up on a deploy that was fine.

- **The deploy probe waits out a script answering 5xx** as it did a 404:
  the edge answered one of the new build's scripts 500 for a moment and failed
  a production deploy that was serving fine.

- **The deploy probe waits out a script the edge does not serve yet.** A
  404 on the shell's script right after a deploy is asked again for up to
  thirty seconds: one failed a good production deploy and skipped its release.

### Features

- `[Shared]` **A race to the finish plays on past its final board.** The
  board a pawn home puts up offers _Continuer la partie_: scores and pawns
  stay where they stand, the pawn home stays home, the others walk on, and
  the host's _Terminer_ ends the evening. The rounds count on from the last.

- `[Game]` **Compose an evening before any table exists.** A _Ta partie_ lid
  on the home page opens a paper ticket: start from a saved evening, a
  ready-made one (_« … à ma façon »_) or nothing, add games from the shelf,
  drag them into the running order, play each on one to nine passes, set the
  table, then save it or play it. `[Shared]` A line-up entry carries how many
  rows of the order it is owed (`lineUpTours`), so a repeat the host planned
  is no longer taken for a drawn round.
- `[Game]` **A composed evening travels as a file.** The ticket exports
  itself as the lobby's own `.json` export, and _Importer_ among its starts
  reads one — the lobby's or the ticket's — keeps its evenings and opens the
  first.

- `[Game]` **Best-of, a shorter evening that draws everything.** A new
  ready-made evening plays the free-for-all's games but La ruée, Paires,
  Casse-tête and Inner clock, every round drawn at random, on a forty-case
  board that the first pawn home ends; a replay draws a new evening.
- `[Game]` **The ready-made evenings are laid as a bento.** Best-of leads as
  a large square, the free-for-all a wide band beside it and the others small
  under them, so no one evening stands alone over the rest.
- `[Shared]` **The console tells its screens apart.** Each screen in the
  sound strip is drawn as the rectangle it is, a television beside a phone held
  upright, and a press beside the title makes every wall show its own number
  across the whole screen for two seconds.
- `[Shared]` **La ruée at two seats no longer ends on the first take.** The last
  seat in gets nothing from three seats up only; at two, the second keeps
  pressing until a take or the burst, and the _only two left_ alert stays
  quiet.
- `[Game]` **A page the menu opens grows from the link pressed.** The legal
  notice, the credits and the assistant open as a circle from their link in
  the menu, over the page left, and fold back into that point as they are
  left.
- `[Game]` **What opens a table becomes its code, and joining carries the
  name.** A ready-made lid, a line-up ticket, the shelf's door or a game's
  own door flies and shrinks into the console's code ticket; the home page's
  code card grows into the seat form, whose name then folds into the seat's
  chrome with the table's code beside it; and the theme turns over as a
  circle from the segment picked in the menu.
- `[Game]` **A game's box opens into its page.** The rules link at a spine's
  end grows the spine into that game's lid, its name and tagline flying to
  where the page prints them, and back folds the lid into its spine; a game
  in _the other games_ stretches its colour chip into the band of the page
  it opens.
- `[Game]` **No wait spins any more: each draws the screen it waits for.**
  A cold load draws a page's shape; the wall before its first view draws its
  lobby's, a seat its own lobby's, _play right away_ the countdown's empty
  token, the map a sheen crossing its sea, and the admin its rows and sheets.
  Each moves while it waits and fades off over the screen as it lands.
- `[Game]` **A table being opened draws its console's shape.** `/host/new`
  and a console waiting for its first view show the lobby's skeleton — the
  code, the QR and the links as shapes a sheen crosses, the empty seats —
  laid down with the page, kept as the address becomes the table's, and
  faded off over the console as it lands.
- `[Game]` **Every front door is a link, and opens in a new tab.** The
  host's door, a game's own page, a ready-made lid, a ticket of the host's
  own and a shared evening link to `/host/new`, which opens the table as it
  arrives and gives its address to the console's (`/host/CODE`), so a
  reload or a step back reaches the table opened rather than another. The
  ready-made line-up rides in the query, an evening in the fragment as a
  shared one does; the console's chunk is fetched while the room is asked
  for. A refused opening says why on that page, with a second try, and the
  home page lost its spinners and its disabled presses.
- `[Shared]` **Every round is set as far ahead as the host likes.** The
  answer mode, its answer window and the slate's key were offered only on
  the round up next; every round of the line-up now offers them. Each entry
  keeps its own mode (`lineUpModes`, parallel to `lineUp`, carried by saved
  evenings and links), and the round opens on it whether the console or the
  server deals it. An entry nobody set still opens on what the host last
  left its game on.
- `[Shared]` **Mêlée générale plays its quiz rounds on Au choix.**
  A ready-made line-up may now name the mode a game is answered in there
  (`modes`), filed over whatever the host left the game on; the grand mix
  uses it for the quiz, and its blind tests open on it like everywhere else.
- `[Shared]` **Every game's content is named, in `/admin` and in the logs.**
  A round now keeps the bank rows it dealt, and the ledger writes them for
  every game — the five pairs of a Plus ou moins or the five events of a
  frise as one row — with the bank's own French label in a new `label`
  column (migration `0004`): a Case noire theme, a pair of rivers, a place,
  a track's title and artist. `/admin` prints that label where it printed a
  bare id, and every `Round opened` line carries it as `dealtLabel`. A line
  the host wrote or a deck's item is never named, nor any player's word; the
  legal page says the ledger keeps the wording of what was dealt.

- `[Shared]` **A console remembers what its last tables played.** The
  thousand latest bank ids a table dealt — questions, themes, pairs, events,
  places, tracks — are kept on the console's device and sent with the next
  table it opens, whose draws deal around them while anything else is left. A
  theme of Case noire or a pair of Plus ou moins no longer comes back from one
  evening to the next. The room hands the list to the console in the lobby and
  on the final board only, never during a round. Every `Round opened` log line
  now carries the ids it dealt, the room's played count, and the level, home
  country and language it was dealt under.

- `[Shared]` **A ledger of rounds and tables, and `/admin` reads it.** Every
  round revealed or dropped writes a row of figures in D1 `rounds` — game,
  rubric, level, mode, players, answers, right answers, median time, picks
  per candidate, flags — and every table one in `tables` as it closes, both
  under a random id, never the code, kept 13 months. A _Question à revoir_
  button on every reveal of a game serving its own content, on each playing
  screen and on the console, counts one flag per screen. `/admin` gets a
  switch marking the device as the owner's, whose tables — and a driven
  browser's — stay out of the figures unless asked. Read with
  `GET /api/admin/stats` or `pnpm stats`. Server log lines are objects, so
  Workers Logs filters on `game`, `code` and `roundId`.

- `[Game]` **`/admin` is a dashboard.** A band down the side holds four views
  — activity, content, tables, reports — under one search (Ctrl K) and one
  period, 7 days, 30 days or 12 months. Every figure stands against the
  period before it: a solid bar with the earlier one dashed behind it, and
  the gap in green or red. Content opens on the questions flagged to look at
  again, then success by rubric × level (a cell under five plays is hatched),
  the picks on each decoy and how much of each bank was served. Every figure
  says what it counts on hover, focus or tap.

- `[Shared]` **Au choix: a fourth way to answer the blind test and
  the quiz.** Each seat reads the question, then takes two candidates, four
  or none; a right answer pays 40, 60 or 100, clock included, and only a
  right cash answer takes the top step. One try whatever the stake — a blind
  test cash line banks the halves it holds. A seat is sent its stake's
  candidates alone, the duo's two the same for everyone, and the wall none
  before the reveal; each stake shows as a mark on the seat's pawn and on its
  row of the reveal. English _Your call_, Portuguese _À escolha_. Protocol 94: `player.stake`, `round.stakes`.

- `[Shared]` **La ruée, Casse-tête, À l'échelle and Paires are on
  the shelf.** Each has its card, its own page and its spine, and joins
  _Mêlée générale_ and _Sans frontières_; the trial list is empty again and
  the test bench line-up hides with it.

- `[Shared]` **Casse-tête deals the taquin.** The sixth and last puzzle of
  the card: a flag cut in nine, its bottom-right ninth missing, the whole
  flag shown above as the model. A press or a drag slides a piece beside the
  hole into it, and the arrows push one from the keyboard; each piece
  carries a small number in its corner, and once the flag is whole the ninth
  drops in and the seams close. Dealt only from the 35 flags whose nine
  pieces all differ, at 6–8, 11–14 and 17–20 slides; a board in hand at the
  bell is paid by the slides covered. Protocol 92: `puzzles.shift`.

- `[Game]` **Paires en mêlée is now Paires**: the product's name was said
  twice.

- `[Shared]` **Casse-tête deals links.** The fifth puzzle of the card: pairs
  of numbered dots to join, the paths never crossing and filling every cell.
  A drag from a dot draws its pair in its ink, crossing another path cuts it,
  going back over a path rubs it, and a press on a drawn pair's dot rubs it
  out; Enter on a dot then the arrows draw it from the keyboard. Squares of
  5, 6 and 7 cells holding 4, 6 and 8 pairs, each with one solution; a board
  in hand at the bell is paid by the pairs drawn as the solution has them.
  Protocol 91: `puzzles.link`.

- `[Game]` **The console's puzzle picker folds three by three**, then two by
  two, now that it holds five labels.

- `[Shared]` **Casse-tête deals one stroke.** The fourth puzzle of the card:
  a figure of grey lines between dots, drawn over in red without going over
  a line twice. A press sets the pen down, a drag draws from dot to dot, and
  going back along the last line rubs it out; a press elsewhere moves a pen
  that has drawn nothing yet. Figures of 9, 15 and 24 lines on lattices of
  3, 4 and 5 dots, two odd dots each so the start matters, never two
  diagonals crossing between dots. A board in hand at the bell is paid by
  the moves left to finish, a stroke into a dead end counting its way back.
  Protocol 90: `puzzles.draw`.

- `[Game]` **The console's puzzle picker folds to two by two** when four
  labels no longer fit on one row, and the Portuguese bricks are _Tijolos_,
  no longer named like the pieces.

- `[Shared]` **Casse-tête deals tiling.** The third puzzle of the card: a
  shape cut into the board and the pieces that fill it in a tray under it.
  A piece is dragged into the shape and lands on the nearest cells, sending
  back to the tray whatever lay under it; a press turns a piece in the tray,
  or takes one out of the shape. Dealt with one solution: three, four and
  six pieces of three to five cells, in six inks of their own. The reveal
  lays the last board a piece at a time. Protocol 89: `puzzles.place`.

- `[Shared]` **Casse-tête deals pipes.** The second puzzle of the card: a
  square of pipe tiles, a press turns one a quarter clockwise, solved once
  the water from the red disc fills every tile; the tiles it reaches fill as
  they join. Dealt with one solution, sides of 4, 5 and 6. The console ticks
  which puzzles the rounds take in turn and sets the boards' time; the reveal
  replays the last board a tile at a time. Protocol 88: `puzzles.turn`, and
  the round content a union on its puzzle.

- `[Game]` **Paires en mêlée is drawn on every screen.** On trial, so on
  staging alone. One board of cards every screen shares: a seat presses a
  card face down to show it to the room, ringed in its colour with a hold
  draining under it, two unlike wobble before turning back, a pair lies flat
  in its finder's colour; the seat's line says what to find and who holds the
  card it reached for. The wall shows the board beside each seat's pairs; the
  reveal ranks the seats beside every face turned up. A game capped below the
  room now says so: « 8 au plus » on its running-order row, and how many play
  a round on the lobby's start and the next-round card once the room holds
  more.

- `[Server]` **Paires en mêlée is served, on trial.** Every seat turns cards
  on one board at once; a card shown is that seat's until it turns back,
  three seconds alone, and two alike are its pair. A face travels only while
  it is shown or won, and each shown card carries the time it turns back, so
  no frame is sent when it does. The round ends at its last pair or after two
  minutes, paid by pairs over the round's best; past eight seats the room
  plays in waves.

- `[Game]` **À l'échelle is drawn on every screen.** On trial, so on staging
  alone. A seat drags a handle, pinches the stage or presses the arrows to
  resize the figure beside the reference, then sends it; the wall shows both
  figures on cards, not to scale, and who has sent; the reveal ghosts every
  seat's size in its colour behind the true figure and its height, and each
  seat reads its miss in words — _12 % trop grand_ — with both sizes.

- `[Server]` **À l'échelle is served, on trial.** Two silhouettes side by
  side, the reference at its own size and the target at the wrong one: every
  seat resizes the target until it is to scale, sending the drawn ratio and
  never metres, and is paid by its ratio to the truth — the whole round
  within 3 %, nothing at twice or half — the clock settling perfect sizes.
  Forty-eight figures: the quiz's hand-drawn landmarks and animals with
  their real heights or lengths, and a person, a door, a bus and a car drawn
  for the game, each boxed once in a real browser (`pnpm scale:measure`).
  Pairs stand 1.4 to 12 times apart, so the start — both the same height —
  pays little.

- `[Game]` **Casse-tête is drawn on every screen.** On trial, so on staging
  alone. A seat drags the bricks along their length, or slides them with
  the arrows, until the red one leaves through the door; three steps beside
  the clock say which board is in hand, a cleared board turns over to a card
  and the next one is dealt brick by brick, and a board can be started
  again. The wall and a seatless console show which board each seat is on —
  never a board, a duel's two excepted — and the reveal replays the last
  board's shortest way beside what each seat's three boards paid.

- `[Server]` **A report sent from the menu reaches the owner by mail.**
  _Signaler un problème_ now mails the note, the screen's role, the game,
  the phase, the browser, the room code and the report's id, with the
  `pnpm reports show` command that reads it back — never a nickname or the
  table as the screen showed it. Sent through Email Routing after the
  answer, so a mail that fails never fails the report. The legal page says
  so in all three languages.

- `[Shared]` **Games on trial, on staging alone.** A game can now be built
  for staging before production: `trialGames` is served and dealt where the
  Worker's `TRIAL_GAMES` switch is on, and refused at room creation and in
  every settings frame everywhere else. The health response says which, and
  the home page and the console list _Banc d'essai_ — every game on trial
  and nothing else — only where it is on. The rush is the first game on
  trial.

- `[Server]` **Casse-tête is served, by a settings frame.** On trial, so on
  staging alone. A round deals three sliding-block boards, easy to hard, the
  same for every seat: the easy one as the round opens, the two others
  behind its frame, so a hard deal never holds the room. Each seat's screen
  sends its slides, which the server checks against the seat's own board;
  bringing the marked block to the door moves the seat to the next board,
  which every screen counts. The boards pay 20, 30 and 50 points; at the
  bell the board in hand pays its share by how much of its way the seat
  covered, and the clock settles two seats clearing all three. No screen
  but the seat's own ever reads a board, save in a duel, and the reveal
  carries the last board's shortest way. No screen draws it yet.

- `[Server]` **The rush is served, by a settings frame.** A pot climbs over
  25 seconds, slow then faster, on a curve every screen draws on its own
  clock; each seat takes it once with the buzzer and is paid what it held at
  the stamp. The burst, drawn between 10 and 100 points, never leaves the
  server before the reveal. Whoever is still in when it bursts gets nothing,
  and so does the last seat left in once every other has taken, which ends
  the round at once.

- `[Game]` **The rush on every screen.** A seat's screen holds the rule,
  the jar filling a chip every ten points and one _Je prends_ button at the
  thumb, which gives way to a card keeping the take. The wall lists the seats
  still in beside the jar and the seats that took on the other side, each
  crossing over as it takes, its points on a token; past two seats left in,
  the line under the jar says the last one gets nothing. The reveal lays the
  climb flat — every take on a ruler, the burst a red line, the seats caught
  there lying at its foot — over what each seat was paid, and a seat's own
  screen cracks the jar and says why it lost. Played on staging through
  _Banc d'essai_.

- `[Shared]` **A saved line-up keeps how it runs.** Who starts each round,
  how long a reveal holds and the countdown — the _Flow_ tab — are kept
  with a line-up saved under a name and set again when it is run, so a
  works party the host runs alone and a table at home that goes on every
  ready are two line-ups, named for the occasion. One saved before, a
  ready-made one or a table run again from history still runs the way the
  host last left the room. A shared link carries it, and so can an
  assistant's.

- `[Shared]` **_Facile_ is a table with an eight-year-old at it, as it
  promised.** The flags and the map deal 33 countries a child knows instead
  of 78; black square deals no rare cell at that level and 37 themes with a
  word a child cannot say left it (_didgeridoo_, spices, Australian
  animals), red fruits keeping the ones a child names; _Pense comme la
  table_ takes a level, its prompts filed easy or medium, and _En famille_
  plays it easy. The quiz for children, the rebuses, five clues, the
  timeline and _Plus ou moins_ moved what a child does not know out of their
  easy pools, and most likely keeps lines about money, phones or driving
  away from a family-friendly table.

- `[Shared]` **The track rewards the quickest right answer, and helps the
  last pawn by default.** Of two or more perfect answers, the one that
  arrived more than 0.3 s before the next walks 4 squares instead of 3 —
  never in a room that does not pay for speed, whose switch the setup now
  offers on a track too. _Coup de pouce au dernier_ is now on for a new
  track. The _Au classement_ strategy is retired, and
  the setup shows the one rule instead of a choice: measured over 10 000
  simulated evenings a table size, it changed no winner and stretched a
  large table's evening to twice the rounds; a track stored on it walks _À
  la réponse_.

- `[Shared]` **A search engine can find the site.** `/` is now a language
  chooser of its own, served by the worker: it sends a browser to the language
  it chose last or its system's before anything paints, and leaves a crawler
  the three homes. Every game page explains a round in three steps, how points
  are paid and what a table needs, and links to every other game; on the
  home, each game's box ends in a link to its rules. The shell answering rooms and unknown URLs is
  `noindex`, every description fits a search result (155 characters), and
  only a home describes the site in its structured data.

- `[Game]` **The final board crowns each game on its seat.** The tile per
  line-up entry under the podium is gone: a seat that played a game best now
  carries that game's mark under its name on the steps and at the end of its
  row in the standings — a game counting once, every rubric, mode and replay
  of it folded together. _Par jeu_, on a player's final board and on the
  console, opens the detail: each game's best three and their points a
  round, and your own place. A wall or a console with height to spare names
  the games' marks in a one-line legend at the foot.

- `[Shared]` **What a screen holds when the clock runs out is the answer, in
  every game.** A stick laid in Allumettes, the number in Le juste chiffre's
  field, a full row in Mot mystère and the line still being typed in the
  quiz, the blind test, Black square and Cinq indices are now taken as the
  seat's answer when time is up before the press — paid without the speed
  share and flagged unsent on the podium, as the map, Shades and Timeline
  already were. A typed line counts as one last try after the ones sent; a
  blank field is no answer. Protocol 82: `player.lean` carries `move`,
  `number`, `typed` and `word`.
- `[Server]` **Silhouettes beyond the map.** The quiz's _Silhouettes_ rubric
  now also deals 27 landmarks (the Eiffel Tower, the Colosseum, the Sydney
  Opera House…), 14 characters of folklore, literature and history (Sherlock
  Holmes, Pinocchio, Napoléon, Santa Claus…) and 30 animals, each drawn by
  hand, asked with its own prompt (_Quel monument a cette silhouette ?_) and
  set beside three drawings of its kind. Countries, landmarks, characters
  and animals come up in equal shares.
- `[Shared]` **Change game without closing the room.** The console's menu
  offers _Changer de partie_ while a game is on, a round in play included:
  asked twice, it goes back to the lobby with every seat kept, the scores at
  zero and nothing planned, the picker and the ready-made evenings in the
  panel. A table that ticked the wrong games no longer closes the room and
  has everyone join again. `host.changeGame`, refused in the lobby.
- `[Game]` **The start press names the games the host judges.** An evening
  of several games holding Buzzer, Challenge or Slate says under _À table !_
  that the host judges those, and sits their rounds out when seated.

- `[Shared]` **« Cette manche » lists every seat on a player's screen.** The
  seats the round paid come first, by points, then everyone else at nought —
  what each said, or _Pas de réponse_ — and the list is never cut for
  height, since the player's reveal scrolls. The wall and the console show
  the best five where the wall is tall enough to keep every answer chip
  beside them (1080p), three below, then the first alone, then the count.
- `[Shared]` **The time each seat took.** Every podium row of a clocked
  game prints how long the answer took on the round's clock, pauses taken
  out (« 3,4 s »), beside the `90 +7` split. Protocol 80: the award carries
  `scoredAfterMs`.
- `[Shared]` **Most likely shows who voted for whom, at the reveal.** Each
  seat's row carries the pawns of the seats that voted for it — their names
  beside them on a player's screen — where it showed pips. Ballots stay
  hidden while the box is open. Protocol 80: the tally carries `voterIds`
  in place of a count.
- `[Shared]` **A player back on a new screen takes their seat back.** A name
  held by a seat whose screen went away — the QR code opened in a scanner's
  browser, then in the real one — is offered on the join form: _C'est toi ?
  Reprendre ma place_ hands that seat over, its points, team and ready with
  it, rather than a second seat at 0 the host has to remove. A seat whose
  screen is there is never taken this way.

- `[Shared]` **« En famille »: an evening a ten-year-old plays beside the
  adults.** A seventh ready-made line-up, twenty rounds of the games where a
  reflex, an eye or a guess counts as much as knowing — Reflex, Lumières,
  Shades shown eight seconds, Inner clock, Most likely, Think alike — and the
  knowledge games at their easiest: the timeline, Plus ou moins, Atlas's
  countries, Black square, Petit Bac, Five clues on animals, characters and
  films, the emoji rebus and the flags. Speed is not paid, nothing is judged
  by the host, and no word race, sum or city map is played against an adult.
  A ready-made line-up may now set the room's `paysForSpeed` and
  `isFamilyFriendly` as it loads.
- `[Shared]` **A quiz written for children.** _Questions d’enfants_, a new
  quiz subject in French, English and European Portuguese — animals,
  cartoons, fairy tales, the body, nature, food — 81 questions each, on four
  choices. It plays in the family evening and stays out of every other
  ready-made one. Protocol 81.
- `[Shared]` **Children's songs on the blind test.** A fifth strand of the
  catalogue: Disney and animated film songs, nursery rhymes and the hits a
  child hears, dubbed in French for a French table and in European
  Portuguese for a Portuguese one, the film asked in the title's place when
  the song comes from one. Explicit tracks, instrumentals and score cues are
  left out. A room opening on every strand still leaves it out.
- `[Shared]` **Music between the rounds.** The room's speaker — the wall
  when one is paired — plays a soundtrack generated live from the lobby to
  the final board: a jazz lounge, lo-fi, a slow drift, a marimba terrace and
  arcade, a fresh key, tempo and progression with each piece, each fading
  into the next. It fades out under every blind test clip, a sound check, a
  pause and Inner clock's count, and back in after. _Musique_ in the menu,
  under the room volume, picks one style, _Aléatoire_ — a different style
  each piece, the default — or _Aucune_.
- `[Shared]` **« Sans frontières »: an evening nobody is left out of.** A
  sixth ready-made line-up, beside _Mêlée générale_, for a table that does not
  share one language or one culture: every screen reads each round in its own
  language, and nothing in it belongs to one country — no French or
  Portuguese cities on the map, no Bastille in the timeline, no French dishes
  in the black square, no table's own hits, quantities or Five clues ladders.
  The word games stay out: a word can't be matched between two languages.
- `[Shared]` **Flags, capitals and silhouettes speak every screen's
  language.** One question per country, its choices and answer named on each
  screen in its own locale, a typed answer right in any of the three; what a
  player picked is named in the reader's language at the reveal. Protocol 79.
- `[Shared]` **Cinq indices speaks every screen's language too**, and deals
  its ladders by the table's country rather than by its language.
- `[Server]` **The timeline and the black square deal a country's own rows to
  that country's table alone.** Thirty-one French events and nine French
  themes no longer reach a Portuguese or an English table.

- `[Shared]` **Blind test « Flash »: a song everyone knows, heard for one
  second.** _Ce qu'on entend_ in the blind test's setup plays the whole clip,
  two seconds, one or half of one, ten seconds into the preview where the
  slow intros are over, then leaves the round's time to answer in silence;
  the reveal plays the track on. _Les classiques_ is a new strand of the
  catalogue — the decades' best known, the table's country's beside the
  world's, whatever the difficulty. _Mêlée générale_ plays a flash of the
  classics in place of its rock chart. Protocol 78.

- `[Shared]` **Cinq indices hides people, characters, films, animals and
  landmarks.** Three hundred and thirty ladders written by hand in three
  languages beside the countries, each early clue striking one of the four
  choices, the last rung of a person, an animal or a landmark a photograph
  where Commons has one. The setup picks what may be hidden; a French table
  also meets Johnny Hallyday and a Portuguese one Amália Rodrigues, and
  _Mêlée générale_ plays one entry per subject.
- `[Shared]` **Every Cinq indices clue rules a choice out as it opens.** The
  four choices used to share the region on purpose, so _Amérique du Sud_
  struck nothing on a screen of four South American countries. Now the size
  strikes one of the same region three times bigger or smaller, the region
  one of a like size from elsewhere, and the outline one drawn clearly
  otherwise: Peru stands beside Ecuador, Mali and Chile. Where a region is
  too thin to hold one, the nearest neighbour stands in until the flag.
- `[Shared]` **Cinq indices can hide more than a country.** A rung may be a
  line or a photograph, and the answer is a name rather than a country code;
  the new subjects themselves come next.

### Fixes

- `[Shared]` **A right duo or square walks what it paid.** Alone right, it took
  the lone best answer's extra case, so a duo walked as far as a square; the
  help a seat bought now keeps it a case short.

- `[Server]` **The Worker starts in a fifth of the time again.** The module
  registry Cloudflare made the default for compatibility dates from 2026-11-17
  took its startup from about 100 ms to 480 ms of the one second allowed, and
  a production deploy was refused once for it; `legacy_module_registry` keeps
  the old one.
- `[Shared]` **A locked phone's late hello is no longer a report.** The socket
  it reopened answers too late for the server's deadline, the reconnect that
  follows heals it, and the admin's reports kept a fault nobody could fix.
- `[Game]` **The wall's lobby names the partie, not its first game.** A
  ready-made line-up reads _Mêlée générale_ with its caption beneath, a line-up
  the host made its length, and the first game is named by the countdown as the
  round opens; the title opens and folds away with the piece it belongs to.
- `[Shared]` **A partie the host named keeps its name on the wall.** Saving a
  line-up, or running a saved one, writes its name into the room's settings
  (`lineUpName`, `PROTOCOL_VERSION` 96) and the wall's lobby titles the partie
  with it; the server drops it the moment the line-up's games change, and any
  other line-up of several games reads _Partie sur mesure_ with its length
  beneath.
- `[Game]` **Who is ready shows in the lobby.** The check beside a name, which
  stood only on the reveals, now stands on the wall's and the console's
  roster, the player's own table and the console's players panel, its own
  column in a seat so the name never wraps under it.
- `[Game]` **A press drawn as a glyph says its name on hover.** Every icon
  button with no words of its own — the review flag, the panel's fold, a
  ticket's star and cross, _Le compte est bon_'s undo and start over — shows
  its label in a tip on hover and keyboard focus; the review flag's edge is
  no longer cut by its fold.
- `[Game]` **The candidates a stake buys fill the screen again.** Two or four
  candidates taken _Au choix_, in the blind test or the quiz, take the whole
  box instead of a corner of it.
- `[Game]` **The operator tray's tail shows on the lifted tile.** In _Le
  compte est bon_ it was the tile's own red, and drawn on the tile it vanished.
- `[Game]` **The speaker choice spans its panel**, its two halves equal.
- `[Game]` **A cold load says its wait before the app has downloaded.** On a
  slow network the board stood bare until the bundle ran: the shell now
  carries _Chargement…_ in every language and shows the one it is served in,
  the app takes it over without waiting a second beat, and the words leave
  before the console's skeleton arrives instead of standing over it.

- `[Game]` **A crawler no longer opens tables.** `robots.txt` bars
  `/host/new`, which every game's page links to and which opens a real room
  as it loads: one crawler walking the shelf opened seven, nobody seated.
- `[Game]` **A console preload that fails is no longer reported.** The
  new-table page's head start on the console's chunk dropped its failure
  as an unhandled rejection, logged twice on `/admin` for one flaky load;
  the navigation that follows fetches it again and says so itself.
- `[Game]` **A host who races to the finish keeps racing to it.** A
  ready-made evening laid twenty rounds over a track set to end at the
  finish, so _Arrivée_ fell back to _20_ on every relaunch; it now runs to the
  finish, and turning the track on picks _Arrivée_ too.
- `[Game]` **Casse-tête opens on its minute for a host who played it on
  trial.** A setup filed at the trial's three minutes reads as today's minute.
- `[Shared]` **The grand mix deals every Casse-tête**, one entry per puzzle,
  each named by it, where it dealt the sliding blocks alone.
- `[Game]` **À l'échelle has an icon of its own**, where it shared the ruler
  with _Le juste chiffre_.

- `[Game]` **The cross on a home ticket removes it, wherever it is pressed.**
  The ticket's folded spinner lay over the left half of the cross, so a
  press there opened a table on the line-up instead and the ticket stayed
  on the row. The spinner's place no longer takes the pointer.
- `[Shared]` **A ready-made evening always asks for Prêt.** A console that
  once kept the next round to itself carried that onto Mêlée générale,
  where nobody could say they were back; a ready-made line-up now lays the
  table's ready over it.
- `[Server]` **A phone asleep through the host closing the table is told so.**
  The room's object now keeps when its host closed it, a timestamp alone,
  for a day or until the code is dealt again, and a screen coming back to it
  hears `room_closed` — _L'hôte a fermé la table_ — instead of
  `room_not_found`, which read as a code that never held a table and sent an
  error report each time: all three production reports since the 4th were
  that.

- `[Game]` **A switch beside a two-line label keeps its thumb on the track.**
  The track shrank in the row while the thumb still travelled its full width,
  so _Cet appareil est le mien_ in the admin rail drew it past the edge once on.

- `[Shared]` **Plus ou moins for children stops dealing the same pair every
  evening.** The table's own country was preferred on both sides of a pair, so
  two French rows found each other first: Eiffel against Montparnasse was one
  round in seven, Mont Blanc against a French summit another. A French row is
  now paired with any row in the band, and no pair exceeds 4 % of rounds.

- `[Game]` **Adding a game lists the games on trial** where the server plays
  them: the bench's games come after the shelf, marked _En essai_, so a
  second Casse-tête on other puzzles is one press, as for any game.

- `[Game]` **The blind test sounds on Safari 16.** A console on Safari 16.6
  answered neither of the two plays a press asked to switch the sound on, so
  the press was taken as broken and sixteen blind tests of one evening played
  in silence, each saying the sound did not come out here. A press now counts
  silence played to its end as a yes, and two plays left unanswered as one
  too, since nothing was refused; a try nobody asked for still needs a yes.

- `[Game]` **A row travelling no longer crashes Safari 16.** The spring a row
  glides on is a CSS `linear()` curve, which Safari before 17.2 refuses in
  `animate()` with a `TypeError`: the console's screen fell to its error page
  four times in a minute on _Le compte est bon_. A curve the browser does not
  take falls back to `--ease-out`.

- `[Server]` **A seat can still pick up a table whose console vanished
  while the server restarted.** The console's departure went unheard, so the
  table waited for it forever; it now counts as gone from the restart, and a
  seat taken before then takes over a minute later, as after any close. A
  mistyped pairing code no longer costs a paired wall its key.

- `[Game]` **The legal page says what the code does, in all three
  languages.** It said Cloudflare's request log lasts three days: it is
  seven, with the whole address asked for. It now says where the tables and
  reports are stored (the European Union) and under which agreement what
  leaves it travels, the legal basis of each use, that a table also ends a
  day after its last action and keeps its screens' keys only as
  fingerprints, every request the abuse limits count, what a counted visit
  records field by field — the country read off the address among them —,
  how long Cloudflare's recovery history holds what was deleted, and how to
  report unlawful content. It no longer cites an LCEN article the 2024 law
  renumbered.

- `[Game]` **The credits name what they left out.** The two typefaces and
  their licence, the map's Natural Earth outlines and world-atlas, Deezer as
  the blind test's source, and which of Mêlée's own content was written or
  translated with an AI model. The share-alike line names the licence each
  bank is shared under instead of "the same licence".

- `[Shared]` **The screen on the wall no longer holds the room's key.**
  Pairing a wall handed it the key the console opens the room with, so a
  television left in a bar could open the console and every answer, and
  letting it go revoked nothing. A paired wall now gets a key of its own
  that opens that wall and nothing else, and letting the walls go makes
  every such key stop working. The server keeps the room's key, every
  seat's session and every wall key only as digests, compared in constant
  time, so what it stores opens nothing; a room open across the deploy is
  converted as it is read, and every screen comes back as before. Session
  ids and wall keys are drawn at 258 bits, and a session id shorter than
  sixteen characters is refused.

- `[Server]` **Joining with the code, then taking the console, no longer
  works either.** A stranger could join a room as a player with its code,
  wait out the minute a console is held for, and take the room with that
  seat — or take over an away player's seat by its name first, so that no
  new seat ever showed. Without the room's key, the console now goes only to
  a seat taken before the console left, and a seat taken over by its name
  counts from that moment. A room no console ever claimed is handed to
  nobody without the key.

- `[Shared]` **A player's screen no longer reaches Deezer.** An album cover
  at the reveal is fetched by the Worker from Deezer's CDN and handed to the
  screen showing it, so the speaker, which plays the clip, is the only screen
  Deezer hears from. A cover, a clip and a sound check are held to Deezer's
  CDN over `https` by one schema, and the cover route takes an album cover
  from that CDN and nothing else, three hundred a minute per address, for
  this site's own pages alone. Pictures may no longer come from Deezer at
  all, and the legal page now says only the speaker reaches it.
  Deezer's developer terms are recorded
  clause by clause in `docs/deezer-terms.md`, with what the blind test does
  not meet yet.

- `[Shared]` **A typed search and a pairing secret leave the address.** The
  catalogue search and a wall's poll for its pairing travel in the body of a
  `POST`, because the platform's request log keeps every address beside the
  sender's.

- `[Shared]` **A room's code alone no longer hands over its console.** Once
  a console had been gone a minute, any screen typing the four-character
  code took the room and every answer with it. Without the room's key, only a
  screen already playing in that room may now take the console over — the
  player around the table rescuing a dead battery, who keeps their seat and
  score doing it; anybody else is told the room is waiting for its console.

- `[Server]` **A page of another site can no longer act on the server.**
  CORS only kept a foreign page from reading an answer: a plain POST from it
  still opened a room, a wall code or a report, spending its visitors'
  allowance. Every POST to the API and every socket upgrade naming another
  origin is now refused 403 `foreign_origin`; the assistant endpoint stays
  open to any page. Production no longer answers `http://localhost:5273`
  either: `ALLOWED_ORIGINS` is empty unless a deployment sets it, and the
  Vite dev proxy drops the `Origin` it forwards, so a phone on the LAN still
  plays against `pnpm dev`.

- `[Server]` **A table with a screen left open ends a day after anyone last
  acted in it.** A table was kept as long as any screen stayed connected, so a
  big screen left on or a forgotten tab kept the nicknames, answers and scores
  with no end. It now closes a day after the last thing anybody did, whatever
  is still open; the hour after the last screen leaves is unchanged.

- `[Game]` **A remembered seat or host key is forgotten after a day on its
  own.** The day was applied only when this browser joined another table, so
  one that never did kept its last eight seats, nicknames and host keys. They
  are now dropped as they are read once a day old. The legal page also lists
  the third key a tab keeps for itself, the guard against reloading twice onto
  a new version.

- `[Server]` **Every route is counted per address.** Checking a room code,
  opening a room's socket, previewing a search or a playlist, pairing a wall
  and the wall's wait for its code, the assistant endpoint and the admin
  routes had no allowance: one address could walk every room code, spend the
  Deezer quota every table shares, or guess a host token on the pairing
  route. Each now counts the address before anything it wakes, with an
  allowance a full table never meets — three hundred socket upgrades a
  minute, so twenty-four phones behind one Wi-Fi reconnect after a blink —
  and the admin routes count a wrong key before checking it.

- `[Server]` **A report is counted by its sender's address as well.** The
  error and bug report routes keyed their allowance on the room the report
  names, which the sender writes: one address naming a new room each time was
  never refused. Each route now also counts the address, before the body is
  read — sixty error reports and ten bug reports a minute, apart so screens
  looping on a crash leave the button working — and every limiter counts an
  IPv6 address by its /64, the block one line is handed.

- `[Server]` **A screen the room let go is closed by the server.** A console
  the token displaced, a removed player, a dismissed wall and every screen of
  a closed room were told so and left connected, so a client ignoring the
  refusal kept its role: a displaced console still read every answer and
  could close the room, and on the Worker a socket kept open past a closed
  room hosted the next room dealt its code. They are now closed after the
  refusal, a host frame is refused from any session but the room's host, and
  each socket remembers which room it joined.

- `[Game]` **A table its seats started no longer says _Le son ne sort pas
  d'ici_.** The console armed the sound only from its own presses, so an
  evening opened from the shelf and started by every seat's _Prêt_ reached
  its first clip silent. It now arms on arrival when the page before was
  pressed, and on whatever is first pressed on the console otherwise; a try
  nobody asked for that the browser refuses says nothing, on the wall too.

- `[Server]` **The "3" of a countdown lasts a whole second again.** A round
  the ready hold or a reveal's hold opened late — the server's alarm firing
  past its instant, a track drawn slower than its lead — kept the clip's
  promised start, so the countdown lost the delay off its first second and
  struck a "3" gone before anyone read it. It now always counts its whole
  length in.

- `[Game]` **The final board reads cleanly on every screen.** A console beside
  a wall no longer repeats the standings its players' column already shows,
  and its podium takes the room left; a winner's name sits on one or two
  lines of its card instead of four, rank and score level across a tie; your
  own card is no longer outlined, which made it look bigger than a tied one;
  a 960×540 wall names every seat of a full table whole; and a 960×540
  console beside a wall no longer draws its podium over the top of its card.

- `[Game]` **What a table playing Lumières, Pense comme la table and
  Horloge interne on a wall pointed out.** A reveal in a line-up names the
  game once, at the head of the console and the wall, its block reading
  _Cette manche_. Pense comme la table's field is one line tall, the word and
  the invitation centred in it, and a seated console lying down sets the
  prompt beside its card so _Envoyer_ stays on screen. Lumières' board is
  the width a 360px phone gives it on every phone, its cells larger, the lit
  light taking the half of each gap around it; its ranking says nothing for
  a seat that pressed no trap and stamps _2 pièges_ in red for one that did.
  Horloge interne on a screen with no seat sets _Compte._ under the target,
  in the middle, instead of alone at the top of an empty column.

- `[Game]` **The home shelf keeps the ticks your hand made.** Running an
  evening of several games — a ready-made one like _En famille_, a saved one,
  a shared link — no longer rewrites the shelf's ticks with its games. Every
  family's game is ticked until you untick it, a game added since arrives
  ticked, and the host's tools stay unticked until you tick them. The ticks
  stored before this change are dropped once, since an evening's could not
  be told from yours.

- `[Shared]` **A pause no longer counts against anyone.** In Inner clock a
  pause, or the host's screen dropping out, was counted into every count: a
  table that pressed together read ten seconds off. The count now picks up
  where it stopped. The reflex race and Shades wait out the hold the same
  way, and a press that landed as the room paused no longer leaves that
  button stuck for the round — on a player's screen and on a seated console.
- `[Shared]` **A phone no longer translates a table's screens.** A browser
  that took the page for English rewrote French questions and country names
  into words nobody wrote. A table's page says it is not to be translated
  and is served in the language the device asks for; the site's own pages
  can still be translated.
- `[Server]` **A blind test no longer plays a song it showed as a decoy.** A
  title read among the four picks came back rounds later as the answer, and
  the table heard the same song twice: nine seventies evenings in ten of
  twelve rounds did. A round now opens on a work no earlier round offered,
  while the pool holds one.
- `[Game]` **A speaker keeps no earlier round's clip.** A deck the round no
  longer plays is emptied instead of paused, and a second press while the
  sound is being armed is ignored.
- `[Server]` Internal: a round opening, revealing or dropped before its
  reveal, a pause, the host leaving and coming back are each one log line
  carrying the room and the round, and a catalogue fault's path no longer
  carries the search a host typed.
- `[Game]` **Production error reports keep to faults.** A view transition
  Chromium 157 skipped on a viewport resize no longer files an `uncaught`
  report (React matched its old wording only), a `room_not_found` is filed
  only from a screen that was playing in that room — never from a QR code
  scanned after the table broke up — and an `Error` built in another realm
  keeps its name, message and stack instead of arriving as `NonError`.

- `[Game]` **A Samsung television sounds the blind test's clips.** Its
  browser plays one media element at a time, and the press arming the sound
  played the console's two clip decks together: the second cut the first
  off, the press was taken as refused, and a console on a Tizen television
  stayed silent for a whole evening while its soundtrack ran. A deck cut
  off that way is now blessed again alone, one after the other, and a
  television that will not bless a second runs on one. An error report
  says what the browser answered to that press (`armingRefusal`).

- `[Game]` **A television's browser with its address bar up.** At 960×480 —
  the 960×540 a TV browser hands the page, less its bar — Timeline's reveal
  keeps its winner and counts the rest, Cinq indices' summit stands on one
  line and its misses go before a rung leaves the ladder, the floor's seats
  give way to the clues, and the final board's presses stand on one row
  with the standings starting beside the menu rather than under it.
  The slate fits there too: its tiles take four rows, the sheets' heading
  takes the menu's line instead of hiding the first sheet under it, the key
  and the names leave the side column for the game tab, and the answer being
  marked keeps the last one above the presses. On the wall, a team's seats
  stand two abreast so the third team's tray stays on screen.

- `[Game]` **Your step on the final podium is ringed in ink, not white.**
  The paper step of the seat looking at it took the board's light ink as its
  outline, a white rim round a paper card on the dark palette; it now prints
  the card's own ink inside its edge, as the track's podium does.
- **A round won always walks the board.** On a track, an answer that earned
  anything walks at least one square, and the round's best answer short of
  perfect one more: two seats that found three and two answers of a black
  square of nine walked nothing at all, the sheet paying them under thirty
  points. _Au classement_ now ranks every seat that scored, not only those
  past thirty points.

- `[Game]` **The console's reveal holds on a television.** At 960×540 — a
  1080p TV's browser — the menu no longer hides the head of the standings
  (their heading takes the menu's line), the three presses stand on one row,
  the timeline's cards shrink to the stage, and a head taller than its share
  scrolls inside the panel instead of running under the next-round press.
  Why a ready table saw nothing open takes a row of its own, where it had
  fallen into the hold bar's cell. The blind test shows _Amoureuse_ rather
  than _Amoureuse (Remasterisé en 2008)_: a trailing segment naming a
  recording is the catalogue's (`shownTitle`). Most likely's tally gives up
  its last rows whole so the round's podium keeps the panel, Cinq indices'
  rungs close up round smaller worths and pictures and never shrink under
  their clue — the capital's flag, the cities and the summit were drawn over
  one another — and Mot mystère deals its grids into their box on any
  console lying down instead of scrolling them. An e2e check holds the five
  reveals at 960×540 and 1280×720, seven seats and twenty-four, the ladder's
  rungs included, and 960×540 joins the room's and the wall's viewports;
  the console's final board gives up its header's line there too.
- `[Game]` **Ready is back on a player's first screen.** With every seat
  listed under _Cette manche_, a full table pushed the hold and the Ready
  press a whole screen down: the seat's own result, the hold and Ready now
  come first, the round's list right after them.
- `[Game]` **A team evening's final board stays on the stage.** Why a ready
  table saw nothing open, folded away, took a fixed gap back where the
  stage's was smaller, and the team roster ran 8px past the stage at every
  size; it now hands back its column's own gap, and a board with no games'
  tiles keeps no empty row for them.

- `[Game]` **Pense comme la table shows where to write.** The answer card's
  field keeps a field's edge and says _Écris ton mot ici_ before it is
  touched: bare on the card, it read as decoration and a table looked for
  somewhere to type.
- `[Server]` **A ready table whose round cannot open is told why.** Every
  seat ready on a game with nothing left to deal, or a spoken black square
  with one team, used to leave a countdown stuck at zero on every screen,
  tried again on every wake; the readies are let go and every screen says
  why. A music catalogue that does not answer says so beside its retry.
- `[Server]` **No countdown runs while the console is away.** The lobby's
  ready countdown is called off when the console's socket goes — a TV
  browser asleep — and starts over, whole, once it is back.
- `[Server]` **Atlas: four city choices no longer sit under one dot.** A
  city round's decoys are drawn at random across the map, each at least a
  share of the country's span from the answer and from each other — a
  quarter at easy, 15% at mixed, 8% at hard — instead of among its nearest
  neighbours, which the whole map of France or Portugal drew on top of
  each other.
- `[Game]` **A team's name is no longer cut short in a round's header** on
  a phone held upright: the round's progress pips give way first.
- `[Game]` **The console's Players tab is one list, one line a seat.** In the
  lobby a seat's row carries its ✕; once the game runs, the ✕ gives way to
  the seat's case or points, a press opening its − and + and _Retirer_ — the
  same list as beside a wall, and a full table of long names on a phone with
  no second line. A press no longer re-ranks the list under the thumb: the
  order is read again as the phase turns, so a second `+` lands on the seat
  the first one did. A case beside a name prints its number in the middle; the board's
  cases have theirs back in the corner, clear of the pawns.
- `[Game]` **Cinq indices' shut rungs hold their worth.** A rung still shut is
  never shorter than its worth, which spilled over the dashed edge, and a
  written rung shows no glyph: five quote marks said nothing and read as
  letters. The four choices run the ladder's whole width until a seat is
  out, the seats out widening in beside them.
- `[Game]` **The rename field's _Changer_ stands beside it**, a gap apart
  and as tall, in the menu as in the seat's leaflet, and a player's menu
  button stays the icon alone from the lobby to the reveal instead of
  growing its label back between two rounds.
- `[Game]` **_Oui, on ferme_ lands where _Fermer la table_ was.** The
  warning opened above the presses and pushed the confirm a line down, so the
  pointer had to chase it; it opens under them now, the confirm in the same
  place at the same size.
- `[Server]` **One player ready starts the game.** A table of one seat
  waited forever on its Ready press: the start needed two seats, so a lone
  player had to walk up to the console across the room.
- `[Game]` **The menu no longer covers a seat on the console's lobby.** Wider
  than a phone, the table's first row of seats ran under the corner menu: the
  heading meant to stand beside it was never the side's first piece. The
  corner is now a row of its own above the table. `choice-fits` holds a full
  table clear of the menu on every viewport.

- `[Server]` **A table with no country of its own hears the world's hits
  alone.** An English table's decades fell back on France's playlists.
- `[Game]` **The count into a round beeps on its 3 again.** Its snapshot
  lands a server timer and a network trip after the count began, and a 3
  more than 150 ms gone went by silent while the screen still showed it: the
  room heard two beeps under three digits. The first second of that count
  now sounds up to 600 ms late, still well clear of the 2.
- `[Server]` **A generated quiz decoy is of the kind the question asks for.**
  _Quel président des États-Unis était le plus grand ?_ stood Lincoln beside
  Karl Marx, Lenin and Catherine II; it now stands him beside Washington,
  Truman and Roosevelt. Mintaka's decoys share the answer's sex, the country,
  citizenship, office or team the question names, and the office its words
  name; a row that cannot find three is left out. 622 French rows took new
  decoys, 178 went (1 918 → 1 762), and the Portuguese translations followed:
  68 rewritten, 43 gone with their French row.
- `[Shared]` **The two Congos are told apart.** Brazzaville's Congo is
  _République du Congo_ in French and _República do Congo_ in Portuguese on
  every game that names a country; _Congo_ is still an accepted answer.
- `[Game]` **Pense comme la table's field takes the width** — the whole of a
  phone's, a line's measure on a wide screen — and the stray line over it is
  gone: the card's thicker edge is the one sign of typing there.
- `[Game]` **Cinq indices' green mark hugs your pawn** on a seat's reveal,
  rather than running past it.

### Improvements

- `[Game]` **Lumières' cells are bigger.** The board grows with the screen up
  to a 412px phone's width, a Galaxy S25 Ultra: the cap was 19.5rem (312px
  and a 93px cell), it is 22.75rem (364px and a 110px cell), and a 320px
  phone still fits its screen.
- `[Game]` **The admin writes a table's length in hours past the hour.**
  _1 h 16_ rather than _76 min_, in the statement and the closed tables.
- `[Server]` **The admin names an open table by its evening.** A room
  playing a ready-made evening reads as _Mêlée générale_, a line-up of
  several games as _Soirée de 6 jeux_ with the game on now beside it, a lone
  game by its name (_Blind test_, not `blindtest`), its phase in words and
  its round out of how many.
- `[Game]` **The stakes take the names of the modes they play.** The mode
  is _Au choix_ (_Your call_, _À escolha_), and its presses read _Deux
  propositions · Quatre propositions · On tape_ with their points, the hint
  line under each gone: one vocabulary in the mode list, the presses and
  every description.
- `[Shared]` **The blind test opens on _Au choix_.** Each seat picks two
  candidates, four or typing; a game left on another mode keeps it.
- `[Game]` **A description sits under its title, not under the line before
  it.** Every line under a title — a setting's reason, a card's pitch, a
  field's hint — takes one mixin, `typography.description`: leading 1.25
  and a quarter em above, so the gap to the title is wider than its own
  line spacing. A stylesheet test holds every description class to it.
- `[Game]` **The quiz's language choice leaves when it decides nothing.**
  With only flags, capitals or silhouettes ticked, each screen names the
  country in its own language: the strip folds away instead of sitting
  greyed out, and comes back with the first other subject.
- `[Game]` **`/admin` remembers its key.** The key the server accepted is
  kept on the device (`melee:admin-key`, listed on `/legal`), so a reload
  opens the console without the form; a request the server refuses forgets
  it.
- `[Shared]` **Casse-tête plays a minute.** Rounds open on 60 seconds, with
  30 for a sprint and up to five minutes kept, and every board is easier:
  two pieces on tiling's first, a 3×3 pipes board, 3–4 moves of sliding
  blocks and 3–5 slides of taquin. One stroke and links are gone: the card
  deals four puzzles. Protocol 93.

- `[Shared]` **The puzzles reveal replays the board you were stuck on.** The
  wall and a seatless console replay the earliest board fewer than half the
  table cleared; each phone replays its own, under its pay.

- `[Game]` **Casse-tête and À l'échelle show the clock on the wall and the
  console**, over the rule.

- `[Game]` **À l'échelle's figure follows the finger**: no easing on the
  seat's own figure, and a slider step of a quarter of a per cent.

- `[Game]` **Durations read as a table says them**: `37,6 s` under a minute,
  `2 min 38 s` past it — a podium's time, every setting's length.

- `[Game]` **The menu no longer links to the source code nor credits its
  author.** The repository stays named on the credits page, where the
  share-alike licence needs it, and the author on the legal notice.
- `[Server]` **Every admin read leaves a line.** Each request the admin
  key admits is logged with its path — a report by its id — and never the
  key or the filters, since a bug report holds nicknames and who read one
  is worth the week the log keeps.

- `[Shared]` **Every field a screen sends has a ceiling.** The keys a
  console strikes a row, merges, splits or judges a group by stop at twice
  the longest typed line, each team of a draw at a full room, and a playlist
  id at 200 characters, on the route too — a pasted address still loads, as
  before, and comes up empty.

- `[Server]` **A body is refused before it is read.** Every POST answers
  413 once its body passes its ceiling — declared, or counted as it streams
  in — instead of reading the whole of it first: 4 KiB for a room, a wall
  and a search, 64 KiB for the assistant endpoint and the bug and content
  policy reports, 16 KiB for an error report. `/admin` lists the 500 most
  recently moved rooms at most.

- `[Server]` **A server fault answers with the id it is filed under.** A
  500 carries an `errorId` — the request's `cf-ray` where the platform gave
  one, a random id otherwise — and the log line and the stored report carry
  the same, the report listing it as its code on `/admin`, so a fault a
  person quotes leads to its one row and to its request in Cloudflare's log.

- `[Server]` **The content policy reports to the site.** A page's browser
  sends what the policy would have blocked to `/api/csp-reports`, through
  the Reporting API or `report-uri` on a browser without it; the server
  logs the directive, the blocked origin and the page's path, never a query
  or an address, and counts each address apart from the error reports. The
  policy is still report-only: it is enforced once a release has run clean
  against these reports.

- `[Server]` **What a table holds stays in the European Union.** Every room
  and wall pairing is created in Cloudflare's `eu` jurisdiction, and the
  error reports move to databases created there too. A jurisdiction is a
  space of its own, so a table open while an environment takes this deploy
  stops answering to its code; it expires on its own within the hour, and a
  new one opens as before. Production takes it at a quiet hour.

- `[Server]` **One screen can no longer make a room cost thousands.** A
  room takes 100 sockets and a session 3, its oldest let go when a fourth
  opens; a socket says hello within ten seconds, sends frames of a few
  kilobytes — a console's decks excepted — and no more than twenty a second
  past a burst of sixty, told _slow down_ once. A speaker reporting a silent
  clip writes one report a round. A table of twenty-four reconnecting phones
  and a reloading console meets none of it.

- `[Server]` **Every answer carries the security headers.** HSTS,
  `nosniff`, a strict referrer policy, no camera, microphone or location,
  and no framing, from the Worker and from the asset server alike.

- `[Shared]` **A content policy reports what a page loads from where.** Sent
  report-only for now, by the Worker and the asset server alike: scripts
  from the site, the visit counter and the inline ones by hash, covers and
  clips from Deezer's CDN, no plugin, no framing. The inline scripts no
  longer change from one build to the next, and the build fails when the
  policy and the pages disagree.

- `[Game]` **The players' list is one Tab stop, walked with the arrows.**
  Beside a wall, or in the panel's _Joueurs_ tab, every seat's press was a
  stop of its own — twenty-four at a full table; Tab now enters the list
  once, the arrows go seat to seat, and it comes back to the seat it left.

- `[Game]` **Five clues' four names take the height the climb leaves
  blank.** The open rung grew into the whole screen and left the names at
  their least height at the foot of it; they now take a share of it, 52px
  to 80 on a 412×780 screen and 98 on a tall one, and no more than they
  need on a short one. On a seat's reveal, the ring round its own pawn is
  a disc rather than an oval, every finder's pawn standing in one alike.

- `[Game]` **The shelf is one Tab stop a family, walked with the arrows.**
  Crossing the games took some forty presses of Tab, one a spine and one a
  rules link; each family is now a list the arrows walk, Space ticks a game
  and the right arrow reaches its rules.

- `[Server]` **A table of children plays a whole evening of _Plus ou
  moins_ and of rebuses.** A French child's table now ranks 40 to 45 rounds
  of pairs it knows before a row it does not, where it ranked 32 to 38, and
  a table with no country 36 to 41: the Mississippi, the Danube, the Thames,
  the Piton de la Fournaise and ten world cities joined the names a child of
  eight compares. A Portuguese table of children gets 59 easy rebuses
  instead of 47, an English one 56 instead of 53.

- `[Server]` **A table of children plays a whole evening of the timeline
  and of five clues on what it knows.** The timeline holds 146 events a
  child of eight has heard of instead of 66 — tales and children's books,
  Disney and Pixar, dinosaurs, inventions and the oldest dates a child
  knows — and an easy round keeps the rare old dates for the rounds that
  need them, so a child's table plays 21 to 26 rounds before the first
  adult event, where it played 5 to 11. Five clues deals at least forty easy
  films, characters and animals at every table, where it held 19, 23
  and 24.

- `[Game]` **One word for each thing on screen, in all three languages.**
  The shared screen is _le grand écran_ / _the big screen_ / _o ecrã
  grande_ everywhere, where it had five names in French; the console's
  _Salle_ and _Table_ tabs are _Déroulé_ and _Règles_; _Changer de partie_
  is _Changer de jeu_; the track is _le plateau_, the scores _le
  classement_ and Lumières' cells _la grille_; and the room is _la table_ in
  every string and page head.

- `[Game]` **The standings count, and a chosen stamp springs.** On a reveal
  each seat's total counts up from the score it stood on before the round
  paid it, ending before the rows travel. A strip's chosen stamp travels to
  the next choice on a spring that a second press bends instead of
  restarting. Both run on Motion, loaded off the entry chunk; the player's
  question and choices still land on their first frame. The same springs,
  as CSS `linear()` easings, carry the rows that travel — the standings
  passing each other, the running order reordered — and set a seat down in
  the lobby with a settle.

- `[Server]` **A full table answering at once costs each screen three views,
  not twenty-four.** A change landing within 60 ms of the last send waits
  for the window's end and goes out with it, a phase, a round or a pause
  turning over still at once: at 24 seats, a question answered all together
  sends each screen 23 KB instead of 163 KB and reaches the reveal in 20 ms
  instead of 100. A buzz, a press, a tap and an answer are stamped the
  moment their frame reaches the room, before it is read.

- `[Game]` **A player's reveal spells every row out.** The round's rows
  run on two lines on a seat's own screen — the whole name and what the round
  paid, then what the seat answered and how long it took — and the names of
  the standings and the final board wrap between their words instead of
  ending on an ellipsis.
- `[Game]` **The final board stands each winner as one piece, and names its
  titles in words.** A pawn stands on a card carrying its rank, name and
  score, so two tied names no longer run in a line apart from their pawns;
  the first stands highest whatever the names' lengths, and _this one is
  yours_ is a ring inside the card that changes no card's size. Each seat's
  best games are named under its card on the wall and the console, folding
  to their marks alone when they outgrow it, those marks named once at the
  board's foot — measured with all 22 games played and 24 seats. A phone
  lists every game under _Par jeu_ below the standings; the console opens
  the same list from its press. _N par manche_ is gone: no figure is printed
  per game. The console's three presses stand in one row on a short screen,
  where stacked they ran over the board.

- `[Shared]` **Cinq indices: every clue a fact, the hardest first.** A clue
  no longer exists to rule a choice out: each one names the answer to whoever
  knows it, the first a precise fact few know, the fifth the giveaway — all
  360 written ladders rewritten. A country now opens on a written fact (147
  written), then its size beside a well-known country — _Repère : France,
  ×0,8 superficie, ÷1,4 habitants_ — instead of raw figures and a region,
  then its outline, cities, flag and capital. Its three decoys are its
  nearest neighbours. On a phone lying down the ladder takes the wider half
  of the screen and the send goes under its field, and once a seat has
  nothing left to send — found, out, or wrong on the last clue — the field
  folds away and hands its height to the climb.

- `[Shared]` **A right answer past the podium still walks.** On a track that
  moves _Au classement_, the round's first walks 3 cases, the second 2, and
  every other pawn whose answer scored 1 — the fourth right answer used to
  walk nothing.
- `[Shared]` **Every evening has an end by default.** Buzzer and Challenge
  open on ten rounds, Mêlée générale and Sans frontières on twenty; « until
  the host stops » stays a choice in the panel.

- `[Game]` **A played line-up of many games is named by its first three.**
  On the home page's _Tes parties_, a table that played fifteen games read as
  the whole shelf; it now reads _Atlas · Case noire · Blind test et 12
  autres_, and four games or fewer are still named in full.
- `[Game]` **Petit Bac and Slate open with the field to write in already
  focused**, like every other game whose first act is typing: Petit Bac's
  first empty line, Slate's open item.
- `[Game]` **A case's number stays readable under its pawns.** On the
  board round the wall, a pawn alone stands in the bottom-right corner, across
  from the number, and several on one case huddle there, each half behind the
  next, larger than they stood abreast; past four, the `+N` sits on the
  huddle's shoulder. Every size is held clear of the number.
- `[Game]` **The blind test's four candidates fill the screen**, as the quiz's
  do, instead of a band centred in it: four rows on a phone, two by two on a
  tablet. Two abreast a tile is never taller than it is wide, and the four never
  wider than the wide column, so a laptop or a television draws no posters.
  Lying down, with no question to set beside them, they take the whole width
  rather than leaving an empty column.
- `[Game]` **Full screen heads the menu.** It sits under the round's own
  presses and above everything else, so a screen across the room goes full
  screen without scrolling the menu; and _Tester le son_ leaves the menu open,
  so the same press stops the sample while the level is set.
- `[Game]` **The console's side panel opens folded on a table already set.**
  A ready-made line-up or a game's own door shows the rail of tabs and gives
  the stage the width; a table still choosing its game opens on the games. A
  host who folds or opens it is remembered as before.
- `[Game]` **A seat's name stays on one line.** The lobby's chips wrapped a
  long name over up to three lines; its type now shrinks with its length down
  to the smallest size a name is drawn at, and only past that ends on an
  ellipsis.
- `[Game]` **The console takes its seat under the launch.** Once a player
  sits down, _Prendre place_ stands under _À table !_ with the name it plays
  under, where an empty table's _Jouer tout de suite_ stood, instead of a
  block over the seats that pushed them down; asked for a name, the field and
  the press share one line at one height.
- `[Game]` **The host stepping away is said at the top of the reveal and the
  final board.** A player's screen opens _L'hôte a décroché_ first, above the
  answer and the standings, which stay readable under it, rather than in the
  countdown's place under the podium — often below a phone's first screen.
  The final board, which never said it, now does too. Mid-round nothing
  changes: the card still takes the round.
- `[Game]` **Every screen names the game being played.** In a line-up of
  several games, the console and the wall print the game's spine and name
  beside the round's number from the countdown to the reveal, and a player's
  line carries its spine — with the name where the line has the room. The
  game's name alone, the entry's only beside another entry of the same game,
  as on the next-round press; it swaps in place when the game changes.
- `[Game]` **A refused word says it in one short line.** Mot mystère and Mot
  le plus long print _Pas dans le dictionnaire._ — no more _Essai non
  compté_ beside it, since the grid keeping its row already says no try was
  spent. The same in every refusal of both games, in all three languages.

- `[Game]` **Your seat opens.** In the lobby, the _Couleur_ press under your
  name is gone: your own row is the press now, a chevron at its end, and it
  opens one sheet with your name and your pawn — a team's colour when you sit
  in one. The row keeps the height of every other row.
- `[Game]` **The next-round press is one piece.** _Manche suivante_ on top,
  the next game's glyph and name on a smaller line under it, in the press's
  own ink; the strip in the game's colour at its start is gone.

- `[Game]` **Cinq indices' photograph is big enough to know.** The last rung's
  face was drawn at the outline's size, a thumbnail in an empty card: open,
  it now fills the rung on a phone and on a wall standing up, and on a wall
  lying down it hangs beside the ladder at its full height while the rungs
  draw in for it.
- `[Game]` **The keyboard stays up between two guesses.** Black square, the
  typed quiz and blind test, Cinq indices and L’Ardoise hand the focus back
  to the field after a send or a Previous/Next press, so the next guess is
  typed straight away; the black word still closes the sheet. A seat held
  until Cinq indices' next clue keeps its field and can type ahead.
- `[Game]` **Le juste chiffre groups the number while it is typed** —
  _100 000_, not _100000_ — in each language's own way, a numeric keyboard's
  dot read as the French comma.
- `[Game]` **Lumières says what to do, on a board the same size for
  everyone.** _Touche la lumière allumée_ over the countdown and over the
  board, and the board one square at the foot of the screen, where the thumb
  is, so a big phone no longer makes the thumb travel further.
- `[Game]` **The home page's wordmark starts on the menu's line** on a
  phone, rather than under an empty band the menu's height.
- `[Server]` **Any flag at random.** The flags rubric deals the 195 states and
  no territory — Greenland and Puerto Rico keep their flags for the map — and
  a mixed room sees a well-known flag beside the gentler decoys, so France is
  no longer stood among the flags that look like it.

- `[Game]` **The home shelf stands in families.** _Culture_, _Lettres et
  chiffres_, _Instinct_ and _Entre vous_, each with a _Tout_ that ticks the
  whole row, then Buzzer, L’Ardoise and Défi on a row of their own — _Tu
  apportes les questions_ — that neither _Tout cocher_ nor a first visit
  ticks. A tool ticked alone still opens a table on it, and beside games it
  joins the line-up. The spines are slimmer, so the shelf reads at a glance.
- `[Game]` **The rounds drawn past the plan say less.** _Puis au hasard_,
  and how many games the draw picks among, rather than every game's name.
- `[Game]` **Le compte est bon shows what you hold.** Lifting a tile turns
  it coral and opens the four signs beside it; the sign you pick is stamped
  on the tile, and the tiles that cannot follow it lie flat. The wall drops
  its ladder for one row a seat, nearest first, each gap written out.
- **The results are the same on every screen.** A phone no longer shows the
  winner alone where another shows three: the last reveal lists everyone who
  scored, and the final board — on the phone, the console and the wall —
  stands the best three on a podium, then _Par jeu_, who played each game of
  the evening best and what they earned a round on it, then every other seat
  ranked. A phone scrolls to the end of the list; the wall never does.
- `[Game]` **Pense comme la table reveals its answers as a table** on the
  wall: one row per answer, the biggest crowd on top, each author's pawn and
  name on the row, the answers written alone together on the last. It fits
  every seat without scrolling, and a regroup moves only the rows it
  changes.

### Fixes

- `[Game]` **A cold load no longer draws blocks the page does not have.** Until
  a screen's code arrives the page says _Chargement…_ after a beat; the screen's
  own skeleton, the real one, takes over as soon as it can.

### Internal

- **Lint and format run on Vite+: Oxlint and Oxfmt replace Biome.** `vp check`
  formats, lints with the type-aware rules — the floating promise and the
  unsafe assertion among them, which caught two promises Biome let through —
  and runs in a few seconds on the whole tree. Vitest is the one Vite+ ships,
  imported from `vite-plus/test`, and the root `vite.config.ts` holds the test,
  lint and format settings in place of `vitest.config.ts` and `biome.json`.
  Biome's JSX attribute and JSON key sorting have no equivalent and are gone.
- **Every dependency at its latest, by hand.** Motion 15, Playwright 1.65,
  Vite 8.4, plugin-react 6.3, react-aria-components 1.23, Biome 2.6.10,
  cspell 10.7, hyparquet 1.34, Wrangler 4.171 and pnpm 12.26, with the
  Worker's `compatibility_date` moved to 2026-12-08. Hono stays on 4.x and
  `oxc-transform-react` on 0.156, which plugin-react caps. The font loader's
  inline script is lowered differently, so its hash moved in both content
  policies, and the Sass `if()` and global `unquote` the compiler now warns
  about are gone. `.github/dependabot.yml` is deleted: the bumps are made by
  hand (`docs/operations/updating-dependencies.md`).
- `[Game]` Skeleton bones, their beat and `WaitingStatus` come from
  `@adrienlcp/styles/skeleton` and `@adrienlcp/react`: Melee's own copies are
  gone, its bones still tinted as the socket a piece sits in.
- **The pre-push hook runs no test, and `/speed` lands a hotfix.** The hook
  keeps lint, spell and typecheck; the tests are `pnpm validate`'s before an
  ordinary push and CI's after. `/speed` skips validate and e2e.
- `[Game]` **A hidden design comparison at `/design/`.** The current screens
  beside the two neo-brutalist palettes, A and B, screen by screen, each
  proposal opening as a live page: a static folder in `public/`, linked from
  nowhere, answered `noindex`, and left out of lint and spell as a mockup.

- `[Shared]` **Sliding blocks, dealt and solved in core.** The first puzzle
  of _Casse-tête_: a board of blocks that slide along their length, the
  marked one to leave by a door. A solver measures every board a deal
  reaches by its fewest moves to the door, and a generator climbs from a
  random draw to a board at each of three difficulties, a hard one in a
  tenth of a second at the median. No game yet.

- **Every deploy is probed, and production every half hour.**
  `scripts/operations/probe.ts` reads a deployed Worker from outside: the
  build `/api/health` reports, the `/fr` shell and one of its scripts with
  their cache headers, a room lookup. Both deploy jobs end on it with the
  commit they deployed, and `probe.yaml` runs it against production on a
  schedule, so a red run mails the owner before a table complains
  (`docs/observability.md`, _Alerts_).

- **Each production deploy is a GitHub release.** A job of its own, the
  only one allowed to write, tags the deployed commit
  `prod-<date>-<time>-<short sha>` and lists the commit subjects since the
  release before, or says it rolled back.

- **The rollback can be rehearsed on staging.** `deploy-production.yaml`
  takes an `environment` input, so an older commit of `main` goes to staging
  through the same path a production rollback takes
  (`docs/operations/deploying.md`, _Rehearse it on staging_).

- **The socket's origin guard is tested on the Worker itself.** The room
  object suite sends upgrades by hand to the bundled Worker under workerd:
  a foreign page's is refused 403 `foreign_origin`, the site's own and one
  with no `Origin` open — the Node suite only proved the guard on the app
  the tests run.

- **Rooms stay in the Union by test.** Two `[env]` tests hold that a
  deployment saying nothing creates its rooms in the `eu` jurisdiction, and
  that one naming a jurisdiction the server does not know stops at start
  rather than creating them elsewhere.

- **A frame type added without a case no longer compiles.** Both frame
  switches of the socket handler end on a `default` the compiler checks
  exhaustive, which logs and refuses the frame should one ever reach it.

- **CI holds its tokens tighter.** Every action is pinned to a commit SHA,
  the actionlint and gitleaks images by digest, and the repository refuses
  an unpinned one. `ci.yaml` asks for `contents: read` alone; each deploy
  job reads `CLOUDFLARE_API_TOKEN` from its environment, and both
  environments admit `main` alone; `main` can no longer be force-pushed or
  deleted. `pnpm secrets:sync` writes one deploy token per environment from
  two Bitwarden entries (`docs/operations/secrets.md`).
- **Leaks and advisories are looked for.** Secret scanning and push
  protection are on, and a gitleaks job scans the whole history on every
  run. Dependabot raises alerts, security fixes and weekly grouped bumps of
  the npm packages and the actions; `checks` stops on a critical advisory
  in a production dependency and lists the high ones, and the same audit
  runs every Monday. `ws`, `wrangler` and `@lhci/cli` were bumped past their
  advisories; the four left are dev-only and dated in
  `docs/operations/vulnerabilities.md`.

### Features

- `[Shared]` **A ready table runs itself.** A console on the TV across the
  room no longer has to be walked up to: every seat pressing _Prêt_ in the
  lobby starts the game, on the last reveal puts the final board up, and on
  the final board plays the evening again — each five seconds out, counted
  down on the wall, the console and every phone, and called off by a seat
  taking its ready back. The host's own press still goes at once. _Tu lances
  tout toi-même_, in the table panel, now keeps every one of those presses
  for the host, not only the next round.
- `[Game]` **Lumières is now a way of playing Réflexe.** One card on the
  shelf for both: open _Réflexe_ and pick _Top départ_ or _Lumières_ in its
  settings, between any two rounds. The chase keeps its window and its traps,
  both wear Réflexe's colour, and a link, a tick or a saved evening naming
  Lumières still works.

- `[Game]` **Plus ou moins is now a way of playing Le juste chiffre.** One
  card on the shelf for both: open _Le juste chiffre_ and pick _Estimer_ or
  _Plus ou moins_ in its settings, between any two rounds. The level and the
  table's country carry over, each format keeps its own clock, and a link,
  a tick or a saved evening naming Plus ou moins still works.

- `[Game]` **Lumières is on the shelf.** One cell lights at a time on a tray
  of nine, the same run on every screen: hit as many as you can in the
  window, and a trap beside the light freezes your board for a second. The
  wall races one bar a seat — a trap lays its pawn down — and the reveal
  ranks the lanes with each seat's hits, traps and pay. A desktop plays it
  from the keys, whatever the keyboard's layout; a duel shows its two lanes
  alone, to the wall and to every seat watching it. Its front door opens a
  table, its settings choose the window and the traps, Free-for-all deals it
  and _Partie éclair_ plays it.

- `[Game]` **Cinq indices is on the shelf.** A country hidden behind five
  clues — its size, its region, its outline, three of its cities, then its
  flag and capital — climbed as a ladder a clue at a time: every screen sees
  the rungs open, each seat stays on the rung it found on, and the reveal
  sets the country on a green summit over every finder, ranked. Its front
  door opens a table, and the game's settings choose the time each clue
  stays open (5 to 30 seconds), the level and the language. On the buzzer
  the ladder stays up under a buzz, and the host judging reads the country
  at its top. Free-for-all deals it, and General knowledge plays it. The open
  rung is ringed in the phase's colour and every rung, worth and finder sits
  on its chipboard edge, which no screen drew at first.

- `[Server]` **Lumières is served, reachable by a settings frame.** `lights`
  joins the games the server deals, not the shelf: a 15 to 30 second window
  (20 by default) on a 3 × 3 board, traps on by default, five rounds, the
  `tap` mode alone, duels allowed. The round draws a seed, every tap is
  counted on arrival inside the window — 400 ms of grace past it, a floor
  under every hit — a trap is recorded and moves nothing, and a pause holds
  the window and gives back what it had left. The counts reach every screen
  four times a second rather than on every tap, and each seat is paid its hits
  over the round's best.

- `[Server]` **Cinq indices is served, reachable by a settings frame.**
  `fiveclues` joins the games the server deals, not the shelf: a country
  climbed to through five clues in the room's language, each open 5 to 30
  seconds (10 by default), the next opening early once every seat still
  racing has answered on it, and the round closing once everyone has found or
  is out. Four names to pick once, or one typed guess a clue, a wrong one
  holding the seat until the next clue. A right answer pays 100, 80, 60, 40
  or 20 by its clue, the clock ordering a clue's ties. No screen, the console
  and the wall included, holds a clue before it opens nor the country before
  the reveal. Screens owed.

- `[Server]` **Cinq indices plays on the buzzer too.** Its third mode, as
  every game that serves its own questions: a buzz takes the floor and stops
  the clue's clock, the host judges the country said aloud, and a right
  answer ends the round, paid by the clue open when the buzz arrived. A wrong
  one, or a floor run out, holds the seat until the next clue opens. The
  console sees the country to judge it, a seated host sitting the round out;
  no seat and no wall does before the reveal. Screens owed.

- `[Shared]` **Le juste chiffre shows the country it asks about.** A
  country's population or area comes with its outline on the question card,
  the one the silhouettes rubric draws: large on the wall, a reminder on the
  console beside one, above the field on a player's screen until a keyboard
  needs the room. The microstates the atlas cannot draw, and every other
  family, show none yet.

- `[Shared]` **Le juste chiffre shows the summit, the tower, the river or
  the object it asks about.** 322 questions come with their photograph: on
  the wall beside the name lying down and above it standing up, a reminder
  on the console beside a wall, small over the ruler at the reveal. A phone
  answering upright shows none, the field and the keyboard needing the room;
  lying down it sits above the name. The card keeps the photograph's shape
  while the file arrives, and the picture fades in, so nothing moves.

- `[Shared]` **Plus ou moins shows the two things it compares.** A pair of
  summits, towers, rivers or countries comes with a photograph or an outline
  on each tile — large on the wall, filling what the name leaves on a
  player's tile — and the lower one goes grey at the reveal. A pair shows
  pictures on both sides or on neither.

- `[Shared]` **Mêlée speaks European Portuguese.** _Português_ joins English
  and French in the menu, and every page is served under `/pt` with its own
  title, description and share image. A table opened in Portuguese plays in
  Portuguese: the quiz deals from its 3 531 Portuguese questions and asks
  flags, capitals, outlines and rebuses in Portuguese, mystery word, longest
  word and think alike deal from the Portuguese dictionary and prompts (on a
  QWERTY keyboard, as Portugal types), and estimate and higher or lower seat
  the table in Portugal. Timeline, most likely, challenge and black square
  carry all three languages, so each screen reads its own: a French guest at
  a Portuguese table reads the cards in French. Counts read _0 pontos_, as
  Portugal says it.

- `[Shared]` **Atlas plays Portugal's cities on a map of Portugal.** _Cities
  of Portugal_ joins the places to find or to name: the eighteen district
  capitals and the towns a table knows — Sintra, Óbidos, Guimarães, Nazaré,
  Lagos — on a map of mainland Portugal drawn as Portugal's own maps are, a
  pawn paid in full within 12 km and nothing from 75. _Lisboa_ answers to
  _Lisbon_ and _Lisbonne_ typed. A Portuguese table's blind test decades play
  Portugal's hits beside the world's — Xutos, GNR, Rui Veloso — and
  its ready-made evenings place Portugal's cities and open the music special
  on its own eighties and nineties.

- `[Shared]` **Report a problem from any screen.** The menu, on every screen
  at every phase, gains _Report a problem_: an optional line and _Send_, then
  a thanks that holds for the thirty seconds before the device may send
  another, or the refusal and _Try again_. The report carries what a bug
  hunt kept asking for — the full user agent and its client hints, the app a
  shared link opened in (Instagram, Messenger, WhatsApp, Facebook, TikTok,
  Snapchat), the screen, the visual viewport, the safe areas, the theme and
  language, the role (seated or not), the table's game, phase, round and
  settings, the screen's own room view, the socket and its clock — and the
  last two minutes of what the screen went through: every visual-viewport
  and window resize with its values, rotations, which field took and lost
  the focus (never what was typed), the tab hiding, socket opens and closes,
  page changes, uncaught errors and `console.error`, kept from the first
  script on in a ring of 200, so the moment a keyboard broke the page is
  still there once it has been closed. Reports land beside the error reports
  in D1 for thirty days (`kind = 'bug-report'`), readable on `/admin` and
  with `wrangler d1 execute`; `/legal` says what one holds.

- `[Shared]` **Close enough asks prices.** _Le juste chiffre_ was meant to be
  a _juste prix_ and never asked one: 194 prices written by hand join the
  bank, from a kilowatt-hour of electricity to the Grand Paris Express — a
  baguette, a PS5 at launch, a Renault 5, a Paris square metre, Neymar's
  transfer, the Salvator Mundi — each worded with its year and reference,
  checked against a named source, and counted in euros with their cents. The game's page gains
  _Questions on_: populations, areas, heights, lengths and prices, all ticked
  by default. Each round draws a topic first, so a room on every topic meets
  a price one round in five instead of drowning it under two thousand rivers.

- `[Shared]` **Test the sound before the first round.** In the lobby, the
  console's menu offers _Test the sound_ under the room volume: five seconds
  of a well-known track, played at the room volume on whichever screen is the
  speaker — the console itself, or the room's screen when a wall sounds — and
  stopped from the same press. A notice says how it went on the console, and
  on the wall too: the sound comes through, the browser refused it (with
  _Start the sound_ to play it again), or the music server is blocked, naming
  the usual culprits. The sample is resolved fresh at `GET /api/sound-check`,
  limited to ten a minute per address, so its signed link never goes stale.

- `[Game]` **A fault with the music is said where the room sees it.** Every
  screen has one place for notices, under the menu's row and over the page,
  each arriving and leaving with its room opening and closing. A clip the
  speaker cannot sound — the browser refusing it, the music server blocked,
  the file stalling — stands there until it is fixed instead of a small line
  in a panel, with _Start the music_ when a press is what it needs; once the
  music plays a passing word says so and goes. The console says it too when
  the wall is the speaker, and a blocked server names the usual culprits: an
  ad blocker, the browser's tracking protection, a network filter.

- `[Shared]` **A back office at `/admin`.** Behind a key the server checks
  (any other request there answers 404), it lists the tables open now — game,
  phase, round, seats, walls — refreshed every ten seconds, each room writing
  its row as it changes, and the error reports kept, filtered by kind,
  browser, game, build, table and window, each opened to its whole context,
  frame trail and stack. Its filters are the design system's new `Select`.
  `docs/observability.md` says how to log in.

- `[Shared]` **Every screen reports what breaks on it.** An uncaught error, a
  boundary's catch, an unhandled rejection, a frame the server refused, a
  fatal refusal nobody chose and a silent clip are each sent once to
  `POST /api/reports` with `sendBeacon`, ten at most per page load: the
  error and its stack, the browser's name, version and system read off the
  user agent (never the agent itself), the viewport, the room's code, game,
  phase and round, the role, whether the screen is the speaker, its volume,
  the cue context's state, the last media error, and the types of the last
  twenty frames. The schema is closed, so a nickname, an answer or a
  session id has nowhere to go. The server keeps them in a D1 database per
  environment beside its own unhandled errors and every reported clip,
  twenty a minute per room, and a daily cron deletes them after 30 days.
  `/legal` says so in both languages; `docs/observability.md` says how to
  read them.

- `[Shared]` **Pense comme la table plays the evening's own prompts.** An
  evening prepared by an assistant may bring a deck of prompts for a Pense
  comme la table entry — _Grandma's signature dish_, _where this family goes
  on holiday_ — and the host may write their own on the entry's page, kept on
  their device like the lines of _Qui de nous ?_. The room deals the entry's
  deck, then the host's prompts, then the bank, on a round nobody pressed as
  much as on a picked one, and no screen reads a prompt before it goes up.
  The assistant is told what makes a good one: an obvious answer and a few
  runners-up, never one right answer, never fifty. The prompts travel in the
  host's export file, and `/legal` lists where they are kept.
- `[Game]` **Pense comme la table is on the shelf, played from every seat.**
  A prompt goes up — _a red fruit_, _something in a fridge_ — and each seat
  writes one answer on a paper card, its pawn in the corner, and lays it face
  down. The wall shows a card landing face down for each seat that sent and
  the names still writing, never a word. At the close the cards gather into
  face-down piles, smallest to biggest, and turn over one by one: the top
  card's word large, the pile as thick as its authors, one edge a pawn, the
  pay and the names under it, the biggest crowd last; lone answers lie flat
  beside them. The console regroups at the reveal — drag _frigo_ onto
  _réfrigérateur_, or pick it from the row's menu — and takes a merged answer
  back out, the round paid again on the spot and only what changed moving on
  every screen. A console with no wall turns the piles over itself. The setup
  takes the prompt language and 10, 20 or 60 seconds, _Mêlée générale_ deals
  it, and its spine is an aubergine.
- `[Server]` **Pense comme la table is served, reachable by a settings
  frame.** `thinkalike` joins the games the server deals, not the shelf: a
  prompt from the bank in the room's language, one line a seat sent once
  within a 10 to 60 second clock (20 by default), the round closing as the
  last seat sends and a line left in the field sent for it. A seat is paid by
  how many of the others wrote the same — case, accents, a leading article and
  a plural folded — with no speed. Nobody reads another seat's line before the
  close; the reveal puts every answer up grouped, smallest first, and the
  console can merge two groups and take one back out, the round paid again on
  the spot. Screens owed.
- `[Game]` **Le compte est bon is on the shelf, played from every seat.**
  The target stands at the top and the six tiles at the bottom: a tile pressed
  is lifted, an operator chosen, and a second tile pressed takes the result —
  the first slides onto it and leaves an empty socket, the result lifted for
  the next step. A step the rule refuses is out of reach, its tiles dimmed,
  and a made tile wears the warm face with a printed bar. The calculation so
  far and the figure it reaches sit over the keys, undo takes back the last
  merge, and _Envoyer_ sends the lifted made tile or the one nearest the
  target. The seat lists what it sent by value, the kept one marked with its
  distance, and the calculation left on screen when the clock runs out is
  paid when it is nearer, unsent and with no speed. Its reveal writes the
  seat's kept calculation beside the draw's shortest. The setup takes 45, 60
  or 90 seconds, Grand mix deals it, and its spine is a petrol. The wall and
  the console deal the six tiles big and stand a ruler under the target:
  every seat a pin on the rung its distance names, under or over, past nine
  at the far end, the exact ones stamped beside the target, and never a
  calculation; a pin slides to its new rung as the seat comes nearer, and a
  crowded rung stacks, then cuts names at whole words, then to initials, then
  to pawns. Beside a wall the host alone reads the draw's shortest
  calculation during the round. The reveal writes that calculation out, then
  ranks every seat's kept one, nearest first: on the wall the furthest rows
  fold to their name and value, then two columns, and it never scrolls.
- **A host can keep the next round to themselves.** A new switch in the
  room's settings, _Tu lances chaque manche_, stops a whole table's Ready from
  starting the next round: the reveal asks no seat whether it is back, the
  player's Ready press folds away, and only the host's _Manche suivante_ — or
  the reveal hold they chose — goes on. Turning it on mid-reveal clears every
  seat's ready and lets a hold the table had armed go. It is remembered with
  the host's other table-wide settings, and off by default.
- **An evening brings its own black square themes.** An assistant can now
  write up to three themes for a Case noire entry — a broad label, 12 to 20
  answers each tiered by how obvious it is, their spellings, and a black word
  that belongs to the theme and is a trap — played in one language and dealt
  before the bank, the cells still dealt by tier and held on the console until
  the reveal, typed or said team by team. `prepare_evening` checks a theme by
  the bank's own rules, now one function in core that the bank's tests call
  too, and refuses one more: a black word a letter away from an answer, since
  a table typing that answer slightly wrong would lose its round to a
  spelling.
- **An evening brings its own numbers to estimate and pairs to compare.** An
  assistant can now write Le juste chiffre's questions — _how many kilometres
  did we drive this summer?_ — in the table's own words and unit, and Plus ou
  moins' pairs — _who has the longer commute, Léa or Hugo?_ — each dealt before
  the bank, one a round, the values held on the console until the reveal and a
  pair's sides shuffled. Every screen draws the evening's prompt where a
  family's sentence stood, and the field prints the deck's unit, or none for a
  bare count. `prepare_evening` refuses a year, an age, a percentage or a rank
  to estimate, a whole number that reads as a year, and a pair closer than
  ×1.15, each by its path, because a ratio pays everyone near a known value.
- **An evening brings its own timeline dates and slate answer keys.** An
  assistant can now write a timeline deck — the family's births, five a round,
  ordered by distinct years alone, so two dates two years apart still deal —
  and the answer key of a slate entry's sheet. The server deals the dates before
  the bank, filling a last short round with dates the table already ordered so
  every one plays, and keeps their years on the console until the reveal; a
  sheet opens on its deck's keys however it opens, a round the reveal's hold
  started included, and a slate entry whose deck holds keys is no longer
  offered as a skip. `prepare_evening` refuses two dates of one year and a key
  past the sheet, each by its path.
- `[Game]` **Longest word is on the shelf.** Nine letters are drawn on every
  screen, and every seat lays its tiles into a row of nine to make the longest
  word it can, each letter once, sending as many words as it likes: only the
  longest counts, paid against the longest the draw held. A word that is not
  in the dictionary, or uses a letter the draw lacks, is said under the row
  and costs nothing. The table watches a tower of face-down tiles per seat,
  its length on top and never the word, and the reveal turns over the draw's
  longest word and ranks every seat's under it. The host picks the
  time (30 to 90 seconds) and the language, which follows the screen's.
- `[Game]` **Mystery word is on the shelf.** Every seat gets six tries at a
  hidden word whose first letter and length everyone sees, on a grid over a
  keyboard drawn on the screen — AZERTY for French words, QWERTY for English —
  each key inked by what its letter has shown. A try that is not a word is said
  under the grid and costs nothing. The table watches a tower per seat rise one
  step per letter in place, crowned once found, and the reveal spells every
  grid out, ordered by the try that found the word. The host picks the length
  (5–8), the time, the level and the language, which follows the screen's.
- **The host's own lines play on every round, and most likely takes them
  too.** The challenge lines a host writes ahead now go to the room the
  console opens, so the server deals them — after the evening's own lines and
  before the bank — on a round that opens by itself as much as on one the host
  picked, and a line written mid-evening is dealt from the next round. Most
  likely gets the same list on its page of the setup, kept on the device and
  carried by the export file, and every entry page says how many of the
  evening's own lines are left.
- `[Server]` **An evening brings its own challenge and most likely lines.**
  A deck of lines rides beside the line-up like a quiz deck: the server
  deals a challenge deck into the console's hand ahead of the bank's and a
  most likely deck before the bank, on a round nobody pressed as on one the
  host opened, and no seat or wall sees a line before its round. A redealt
  deck line is set aside for good. `describe_games` now explains every
  setting its defaults leave unclear — Petit Bac's fixed sheets, slate
  labels, atlas places, matchstick goals, a blind test about anything — and
  the most likely bank's rule an assistant must keep.
- `[Server]` **An assistant can compose an evening.** `/mcp` speaks the Model
  Context Protocol: `describe_games` tells an assistant every game, its
  default settings and how an evening is put together, and `prepare_evening`
  checks the evening it composed and answers with a link that carries it. It
  opens no room and keeps nothing: the evening rides in the link.
- `[Game]` **A line-up opens from a link.** The link an assistant hands back,
  or one copied from a saved line-up, lands on the line-up drawn as its lid:
  _Open a table_ starts it, _Save_ keeps it among your line-ups on the home
  page. A link cut short says so and leads home.
- `[Game]` **Copy the link** beside each saved line-up sends it to another
  host, who opens it on their own screen.

- `[Game]` **A page says how to plan with an assistant.** _Plan with an
  assistant_, in the front door's menu, gives the address to copy, where it
  goes in Claude or Claude Code, and an example to ask in words; the link the
  assistant hands back opens the line-up.
- `[Server]` **An evening can bring its own quiz questions.** `prepare_evening`
  takes `decks` beside the line-up — up to 30 questions a quiz entry, each
  with its answer, three decoys, other spellings and a note — checks every
  decoy against the answer by its path, refuses a field no schema has and a
  link too long to copy back. A room loads them with `host.setDecks` in the
  lobby, deals them before the bank and hands over to the bank once they are
  spent; no view carries them, and the console is told only how many are left.
- `[Server]` **A closed table leaves nothing behind.** Closing a table or
  letting it expire wipes its whole Durable Object, not just the room's key,
  and `/legal` says the questions a line-up brought go with it.
- `[Game]` **A line-up's own questions reach the table.** The link page says
  how many home-made questions a line-up brings, never which; _Save_ keeps
  them with it, the export file carries them, and _Open a table_ hands them to
  the room. The console counts what is left on the entry's next round and says
  when they are used up, and keeping the line-up again keeps its questions. A
  table run again from the home page's history plays every game's own bank.
  The assistant page offers a family quiz to ask for, and says its link holds
  every answer.

### Improvements

- `[Game]` **The error screen says the report already reached us.** Its
  technical line used to ask the reader to pass it on, when the screen has
  sent it on its own since it first appeared.

- `[Shared]` **Free-for-all is a bit of everything.** It plays the decades,
  film scores and three charts — rap, rock and, outside Portugal, French
  chanson — instead of all twelve, so ten blind tests rather than nineteen
  share the evening with every other game, and its caption reads _a bit of
  everything, no judge, for as long as you like_.

- `[Server]` **Estimate and higher or lower know Madrid.** The world's cities
  now take in twenty-two Wikidata filed outside the classes the bank read —
  Madrid, Seville, Valencia, Buenos Aires, Brussels, Los Angeles, Budapest,
  Kyiv, Tehran, Riyadh, Kinshasa among them — and Lisbon is dealt to
  every table rather than to a Portuguese one alone. Brussels is counted as
  its region, the million a table means, and every row already banked keeps
  its figure.

- `[Game]` **A shared link shows every game.** The image a link to Mêlée
  unfurls into is now the logo beside a tile for each of the twenty games, in
  its colour with its icon — _Mystery word_, _Longest word_, _Make the number_
  and _Great minds_ included. It carries no sentence and no game name, so one
  image serves every language: the preview already prints the title and
  description in the page's own.

- `[Game]` **A name inside a sentence is set in the read face.** Somebody
  arriving, _playing as_, Petit Bac's stop, the duel, black square's fall, its
  keeper and team, the track's leader, the slate's blanks, a team to move to
  and the remove item now set the name in the read face as the buzz line
  does, so a capital I and a small l stand apart there too; the rest of the
  sentence keeps its face.

- `[Game]` **The next-round press names the next game on its own spine.**
  With no wall paired, the console's press carries the next game's spine at
  its start — its box colour, glyph and name — in place of the line above it;
  it slides in and out with the name, repaints when the next game changes,
  and runs across the top as a band below the split.

- `[Game]` **Every page loads a little less before it can be used.** _Report
  a problem_ had put everything it needs to build and send a report into the
  script every page loads first. Only the recorder of the screen's last two
  minutes still loads up front; the rest now comes with the menu, which every
  screen already fetches before it is opened — about 1 kB less on each front
  door and a scanned code's page.

- `[Game]` **What somebody typed tells I from l.** Players read _Ilan_ and
  _llan_ as the same name: Bricolage Grotesque draws a capital I and a small l
  as one bar and carries no alternate for either. Every name a seat chose —
  the standings, the rosters, the podiums, the score track, the buzz, the
  Shades and most-likely tallies, the word games' rows — every Petit Bac word
  on the sheet, the vote and the reveal, every typed answer on a reveal, the
  slate's and think-alike's words, black square's typed lines and every text
  field are now set in Atkinson Hyperlegible Next at the weight around them
  (serifed I, tailed l, footed 1), through the new `typography.typed` mixin.
  Titles, the letter tiles, scores, the room code and game names keep
  Bricolage. The buzz line splits its name from the sentence
  (`buzz.theyBuzzed` marks it), so only the name changes face.

- `[Game]` **A scanned QR code opens on the name form alone.** The player's
  arrival loaded 432 kB of script — every game's answer and reveal screens —
  before a name was typed; it loads 289 kB now, below every front door. The
  lobby comes in a chunk fetched on the first keystroke in the name field, or
  at once from a stored name, and the round screens in another fetched from
  the lobby, which lands inside the countdown even on a slow connection. Its
  cap in `lighthouserc.cjs` goes from 440 000 to 300 000.

- **[Game] The running order shows the next five rounds.** A Mêlée générale
  line-up plans some fifty rows, and the side panel's draw, _Ajouter un jeu_,
  the level and the saved line-ups sat three thousand pixels below them. The
  rows past the fifth now fold inside the same list, opened by _Voir les N
  suivantes_ and closed by _Replier_ in one motion: the toggle stays where it
  was pressed — or comes down until the first five fit above it — and they
  settle in as the rest close. The keyboard still walks every row and opens
  the fold as it reaches one, and a line-up of seven rows or fewer shows
  whole, with no toggle. A row dragged past the list's edge — over the
  panel's sticky foot — is now dropped there rather than left lifted.
- **A round clock reads in minutes past a minute.** The figure beside the
  clock's bar read `80` for eighty seconds; it reads `1:20` now, on the wall,
  the console and every seat. A clock of a minute or more keeps `m:ss` all the
  way down — `0:45`, `0:05` — and one under a minute keeps its bare seconds,
  so a figure never changes shape mid-round. A floor held until the host judges
  counts `59`, then `1:00`. The figure stays trimmed to its digits, so the bar
  keeps the height it had, which a reflex race's finishing order needs on a
  small phone held upright.
- **The menu opens at the first press.** A touch screen has no hover, so its
  first press fetched the menu's code — some twenty files — and showed nothing
  until they landed, a second or more on a phone. In a room the menu is now
  fetched once the page is quiet; a front door, which draws none of a seat's
  rows, still waits for the press, and the seat's name, pawn and invitation
  square are a chunk of their own it never downloads — the menu fetched unasked
  had grown every front door's script by an eighth, past its budget. Every file
  under `/assets/` is served `immutable` for a year, since its name changes
  with its content: a reload no longer asks the server again for each chunk it
  already holds.
- `[Server]` **Black square's Wikidata themes are ones a table can play.**
  Four themes whose answers an ordinary table cannot name three of are gone —
  Queen's albums and the films of Francis Ford Coppola, Wes Anderson and Sam
  Raimi — and Monet and Vermeer are back. The painters now hide the titles a
  table names first, missing until now because they are filed as a mural or a
  series of versions: _La Cène_, _Les Tournesols_, _La Chambre à Arles_, _La
  Vierge aux rochers_, _Les Nymphéas_ counted once. Each theme's answers are
  ranked on a typical month of the last year instead of the last sixty days,
  so a news week no longer buys a cell: _Psychose_ heads Hitchcock, _Gladiator_
  Ridley Scott.
- `[Server]` **Black square's 3-point cells are hard ones.** A Wikidata theme
  now hides every answer a table still names — nine to twenty-four, as deep as
  its list goes — instead of its nine best known, and its rare cells come from
  the bottom of that depth: the American presidents pay three points for
  Jefferson, Ford or Wilson instead of Eisenhower and Biden, Spielberg for
  _Munich_ or _Empire du soleil_ instead of _Les Dents de la mer_, and a theme
  met twice hides other answers. Dumas and Tolkien are gone, their rare cells
  titles nobody says; the characters of _Game of Thrones_ and _The Lord of the
  Rings_ no longer count Mordor or a language as one, and best actress
  lists actresses, not two films.
- `[Game]` **A room's screen standing tall seats its teams in the height.**
  On a television on its side, four teams now stand two by two and five or
  six three by two, their names larger and on one line, instead of four
  narrow trays in the middle of an empty screen. A seat that was still
  settling into a full tray no longer stands half cut at its foot.
- `[Game]` **A cancelled Petit Bac stop sits where the press was.** On a
  player's screen the note that a stop was taken back now fills the dashed
  socket the Stop press leaves, its words centred, instead of hanging from
  the top of a press-high gap.
- `[Game]` **A seated host's field keeps its width on a console held
  sideways.** The column under the menu is too narrow to stand the send
  press beside the field, which was left about a hundred pixels wide, and
  what a guess banked or missed was printed inside it. In a narrow column the
  label now goes into the field first, what was banked keeps its row above,
  and the press drops under the field while the height holds it.
- `[Game]` **The last cuts between two moments move too.** On a player's
  screen the countdown fades off over the round it counted in, which still
  takes a press from its first frame, and Petit Bac's sheet gives way to its
  vote on every screen instead of blanking for a frame; its Stop press, the
  note that a stop was cancelled and the stop banner fade into one another.
  The countdown's last second sinks into the token as the next is struck. In
  the lobby a seat lands on its socket, a seat leaving fades where it stood
  with the empty socket coming back under it, and the seats a join or a leave
  moves slide to their new places, a name on two lines growing its row
  rather than jumping it. The note that a player sat down opens its
  place in the header and closes it after fading. A press that becomes
  unavailable settles into its dashed socket and back out, the copy press
  widens and narrows with its word, and the players tab's badge pops in and
  out. On the console, the seated host's notice folds open and shut, inner
  clock's Stop fades into its word, Petit Bac's stop line, refused stamps,
  refusal count and presses fold and cross-fade, a buzz no longer re-wraps
  the floor's name as the stage changes, and a Challenge row whose player
  leaves fades and closes. The room's screen fades its arrival line off as
  the lobby lays down, makes room for _the host has stepped away_ at 9:16
  instead of covering the round number and the join code, and keeps a duel,
  a black square turn and the join reminder on one line as they open, as the
  console's header now does, its black square turn standing the team over
  the keeper at every width so the join reminder no longer drops a line as a
  round opens on a laptop, and the final board's winning pawn lands once
  instead of shrinking and growing again. Black
  square's cells ease in and out of found, its keeper's list, hidden sheet,
  black word and confirmation fade into one another, the map's pawn and its
  presses fade in and out, the board's `+n` opens beside the pawns, the
  mystery word's crown fades in growing, a removed line-up ticket fades
  before its socket appears, a cold room load fades its loader off over the
  page, a refused pawn scrolls its message into view in the menu, and a
  refusal beside a wide console's reveal presses widens into their row
  instead of throwing them sideways, and a refusal replacing one still open
  eases its badge to the new text's size. A seat the lobby's grid stretches to a
  taller or shorter row as another joins or leaves grows or shrinks as it
  slides, rather than taking its new height in one frame — and so does one
  stretched again between two joins, when a filled socket goes or a seat takes
  its socket's height. In the side panel a block laid out anew for the second
  time — _Tout public_ coming back with a French quiz, a spot of the room
  tab picked again — glides to its height instead of landing on it. The
  planned games fade over a row a round takes from them or the game's end
  gives back, the level and the presses under them sliding with the list.
  What such a block takes on fades in under the old one rather than standing
  below it from the first frame — an entry's _already played_ note, the
  _Tout public_ switch — and a question added to a game's own list makes
  its room instead of pushing the field under it down at once. An entry's
  page opens and closes the stamp in its header, _1×_ as a round is dealt,
  rather than growing the header by it in one frame, and a question of the
  host's own that a round deals opens its _played_ word beside it. The
  saved evenings page fades its list and the line saying it is empty into
  one another as the first evening is kept or the last forgotten. The press
  that adds the rounds an evening lacks fades and folds out of its strip once
  more than fifty would be needed, and back in when the plan shrinks again.
- `[Game]` **The console's stage no longer changes in one frame.** The lobby
  giving way to the countdown, the countdown to the round, the round to its
  answer or the final board, a pause taken or lifted, and a game played
  again each fade the stage left off over the one arriving, on the console
  and the wall alike. A host playing from the console answers from the first
  instant the round opens, comes back from a pause or gets the floor back:
  there the stage left fades off over a round that already takes a press,
  where it used to hold the host's first one for a third of a second while
  every other screen raced. In the lobby, the seat form and the launch cross-fade
  as the first player sits down or the last one leaves, the reason the
  launch waits folds in and out, and the count of players swaps in.
- `[Game]` **The room's screen no longer cuts a line in or out.** The
  round number, the screen's own number, a duel, a black square turn, the
  sound offer and the way in late fade into the top line and out of it, and
  what stands beside them slides over instead of jumping. _The host has
  stepped away_ is laid over the top line and fades in and out, where it used
  to push the round under the bottom of the screen. A fresh pairing code, the
  page saying the screen now shows the table and a pairing that failed each
  give way with a motion too.
- `[Game]` **A refusal or a field's error no longer pops in and vanishes.**
  The red line under a press that could not open a table — on the home page,
  a game's own page and a shared line-up — the code box's error, a pawn
  refused in the menu and a visit count that could not be saved now unfold
  under what they answer and fold away still saying it, the hint under a field
  trading places with its error the same way; naming yourself before playing
  right away unfolds the name field as the line it replaces folds, and a
  loading line fades in. The menu's latency unfolds once it is measured and
  folds away when the connection drops; its _Menu_ word and the ≡ that takes
  its place during a round trade places instead of swapping in one frame; the
  menu's _reveal_, _pause_, _leave my seat_ and _end the game_ fold away when
  the round moves on under it, and its build line unfolds when it lands. A
  toggle fills and empties instead of switching colour at once, a copy button's
  _Copied_ fades in and back out, and an open section's content fades as it
  folds.

- `[Game]` **A player's screen no longer cuts from one moment to the next.**
  The lobby giving way to the count, the round giving way to its answer, the
  final board coming and going, and a round paused or left by its host now
  fade off over what replaces them; a pause lifted fades its card off over the
  round come back, without holding the first press. On the answer, the word
  that the host stepped away opens and closes in place, the wait to the next
  round folds away as everyone gets ready, and the Ready press's check slides
  in and out instead of popping. The host coming back fades the word that
  they stepped away off over the round the same way, and in the lobby trades
  it for the game's card in one slide. An answer sent — an estimate, a
  colour, an order, a pawn on the map, a pick of the pair — fades its form
  off over what was sent, and a matchstick move folds its two presses away.
- `[Game]` **Nothing in the host's side panel cuts in or out any more.** The
  note that a round is in play, the teams' count and scoring, the answer mode,
  the level, the answer window, the black square's lone finds, the blind test's
  strands and typed source, and the save-over line of the saved line-ups fold
  open and shut; the table's settings settling as the game starts, the end of
  the game with its speed bonus and _Tout public_, the room's spot detail and
  the first seat taken fade from one shape to the next; a switch's reason and
  a tab's summary fade in when they change. The undo bar, the ready-made
  note, the rounds over the count, the add row, the evening's level at the
  last round, the playlist preview's refusal and count, the slate's sheet
  settings and the empty own lines fold too, and the search and playlist
  fields, the seat's name, the own lines and categories as one goes, and a
  round's page turning fixed cross-fade.
- `[Game]` **Switching the board between points and a track moves instead of
  cutting.** The track's rules unfold under the board choice and fold back up
  the same way, and the end of the game and the speed bonus beneath fade from
  one shape to the other while their box eases to its new height.
- `[Shared]` **_Free-for-all_ plays every setting of every game nobody
  judges, with no last round.** Its entries are generated rather than written
  out: every decade, film scores and each of the twelve charts for the blind
  test, every quiz subject alone, the map six ways, and each setting the
  console offers for colours, matchsticks, black square and Petit Bac — 56
  entries, and a game shelved later joins on its own. The server deals the
  order and draws past it, so the evening never loops on one fixed order, and
  it now spaces near cousins as it spaces a game: two word sheets, two races
  against the clock or two numbers to weigh never come back to back. An
  evening may tick 100 entries, up from 50.

- `[Game]` **The front door's line-ups are tickets and coloured lids.** Your
  line-ups are paper tickets that wrap — the star, the name, when it was last
  played, the cross — and past six the row folds behind _and N more_, which
  unfolds the rest in place, the list easing open as they arrive one by one
  and closing the same way. The ready-made line-ups each sit on a lid of
  their own colour: the grand mix wide, with a crowd of pawns in every game's
  colour, and the four others in a rack, each with a picture of what it
  plays. No row scrolls sideways any more, and neither shows a band of games
  or a round count. The served page keeps the room your tickets were last
  drawn in, so nothing moves when they land.
- `[Game]` **Every planned game is titled by its game alone.** A blind test
  or a quiz planned twice put the setting telling it apart in its title
  (_Blind test · Film scores_) while every other row kept its settings in the
  grey line under it; every row now does that, and the grey line tells the
  three blind tests of _Spéciale musique_ apart. A number tells two rows apart
  only when their settings read the same. The next-round press and a round's
  heading still say which one (_Blind test · 70s_).
- `[Game]` **A game planned twice is numbered in the host's list alone.**
  _Shades 1_ and _Shades 2_ tell the host's rows apart, but on the wall, a
  player's screen or a round's heading the number read as the round count;
  there the game is named without it.
- `[Game]` **The level for every game no longer shifts the panel.** Picking
  one swapped a line of text in under the strip, and everything below it
  jumped; the strip now says nothing under it, its name already saying a
  press sets every game.
- `[Game]` **Pulling past the top no longer reloads the page.** On Android
  the gesture reloaded mid-round and lost a half-typed answer; it is off on
  every screen, and a screen showing none of the browser's bars — the
  installed app, a fullscreen tab — offers **Reload** in its menu instead.
- `[Game]` **A screen left on the previous version reloads itself.** After a
  deploy that changes what the server and the screens say to each other, a
  screen still on the old version used to stop on “This page is out of date”;
  it now fetches the new one and takes its seat back, points and all.
- `[Shared]` **A glance at another app no longer marks a player away.** A
  phone cuts its connection the moment its player switches app, and every
  screen used to grey the seat at once. The seat is now shown away only once
  it has been gone fifteen seconds — the time the round already waits for it
  — and a round left with nobody else to wait for ends then rather than on
  its clock.
- `[Game]` **Coming back to the game reconnects at once.** A screen brought
  back to the front, or back on a network, used to wait out a delay that grew
  while it sat hidden, up to eight seconds; it now reconnects straight away,
  and replaces a connection that died while the phone slept rather than
  waiting for the phone to notice.

- `[Shared]` **A better answer always scores more than a faster one.** The
  speed bonus now goes to a perfect answer alone — a pin inside the country,
  a timeline in the right order, both halves of a track. An imperfect answer
  keeps nine tenths of what it earned and no speed, so a pin 140 km off placed
  at once no longer beats one inside placed at the bell; among perfect
  answers, the fastest still takes up to ten points more.

### Fixes

- `[Game]` **Petit Bac's sheet no longer collapses on the last line's first
  letter.** The note saying why a full sheet cannot stop yet took the list's
  height; it now folds open under the press.
- **A perfect answer walks further than any other.** On a track, three
  squares now belong to a perfect answer alone — the order with no pair
  swapped, the exact colour, the right pick — and anything short of it walks
  two at most, so a near miss never lands level with a right answer. Catch-up
  no longer lifts the pawn at the back level with someone who answered better.
- `[Game]` **A reveal ranks the round on the answers, not on the squares.** A
  perfect answer the finish stopped after one square is first, and says
  _Arrivée_ rather than _+1 case_; a seat that answered and walked nothing says
  _+0 case_, so no Shades card sits lower than its neighbours.
- `[Game]` **No second list repeats the podium.** Under a reveal, the chips
  grouping the answers show only when they hold one the podium does not.
- `[Game]` **The board's numbers sit in the middle of their squares**, and
  rise to the top edge as a pawn lands, settling back once it leaves.

- `[Shared]` **A rack built before the clock runs out is kept.** A tile
  merged while the screen's connection blinked is sent again once it is
  back, the last half-second's merges still land, and an unsent result is
  banked at the close — in Le compte est bon and every game that keeps
  unsent work. The trophy badge reads in the dark palette.
- `[Shared]` **_Rejouer_ plays the evening again as it was.** A finished
  Mêlée générale replayed on its blind test, on the buzzer, every time: the
  replay opened its first game on the last round's answer mode, which a
  blind test does not offer, and the console then remembered that buzzer
  for every blind test after. Each game now comes back the way it opens —
  or the way this host left it on an evening of their own — in the same
  running order.
- `[Shared]` **A seated host is waited for.** When the table opens the next
  round, the console's own seat counts like any other: its reveal shows the
  _Prêt_ press, and one other seat's ready no longer launches the round
  alone. _Manche suivante_ still goes on without anyone.
- `[Game]` **The next-round press holds together on a television.** The
  next game's coloured band spilled out of the red press over its
  neighbours — _Depuis le début_ cut behind it at 1920×1080 — because the
  home shelf's styles leaked onto it. It now sits inside the press at
  every width.

- `[Server]` **The assistant composing an evening is told the whole of
  each game.** The quiz answers in Portuguese too, a blind test draws from
  genre charts, decades and film scores by default — with the genre ids
  spelled out — a table’s home country deals its own songs and numbers, and
  the estimate’s topics and the quiz’s subjects are explained.

- `[Game]` **A browser listing `en;q=0.9` among its languages opens the
  site.** One Chrome on macOS handed that header weight in
  `navigator.languages`, every number formatted over it threw, and the home
  page fell to its error screen. The weight is dropped and any tag `Intl`
  refuses is skipped.

- `[Game]` **No blank screen between the count and the round.** The token
  lifted off a quarter-second before zero while the round lands just after
  it, so every screen sat empty in between — 300 ms on a phone on staging,
  where the exit then faded a copy of that empty screen over the board. The
  last second now stays on the token until the round arrives, and the
  screen's own exit carries it off over the round.
- `[Server]` **A Lumières tap sent after the reveal no longer counts.** A
  revealed round's clock stands still, so its window, read off the time of
  each tap, slid along with it: a tap after an early reveal — or one landing
  as the window closed — raised a seat's hits after the round had paid.
- `[Server]` **The quiz difficulty test no longer times out under load.** It
  parsed the whole question bank inside its five seconds; the bank is read
  as the file loads, and the test takes the time its four rooms need. The
  inner clock's suite plays its counts ten times fast rather than twenty: a
  pay window of 125 ms let a stalled run swap two presses.
- `[Game]` **A wall turned upright mid-reveal keeps the standings in order.**
  Lying down, a table past twelve seats takes two columns, where the rows
  did not travel; turned upright, their move started over, and the board
  stood in the order before the round for a second before re-ranking.
- `[Game]` **The seats' table on a player's screen no longer breathes.** Two
  rows side by side set each other gliding in height, back and forth, so the
  lobby's table swelled and shrank by a few pixels twice a second, and the
  console logged a resize loop each time.
- `[Game]` **A round paid by how close you came no longer says how many
  _found_ it.** _Trouvé : 18 sur 24_ under a Lumières race counted the seats
  that scored at all; the line stays for answers that are right or wrong.
- `[Game]` **The menu opens on its first press.** It was downloaded only
  after a first press, key or scroll somewhere on the page, so a press on the
  menu that was the page's first waited for it: 1.4s on a computer, 1.8s on a
  phone. It now downloads as the page arrives, and a press landing before that
  shows a spinner on the button and opens as soon as it is in hand.

- `[Game]` **Le juste chiffre's reveal keeps the round on the first screen of
  a short console.** A phone lying down as the table's only screen drew the
  round's podium under the edge; the question's sentence now gives way there,
  the unit being printed after the figure.

- `[Game]` **A population typed beside its send press keeps room for the
  digits.** At 320 wide under a keyboard, _habitants_ left the field 60px; a
  unit the question already says now gives the slot to the number.

- `[Game]` **The console's games tab says what a round pays again.** With one
  game planned, its scoring sentence sits above the planned games, as it did
  before the tab was rebuilt; it folds away once a second game joins, since it
  could only speak for one of them.
- `[Game]` **A round podium no longer cuts the winner's name to make room
  for a figure.** On _Le juste chiffre_ at 1280×800 the first row printed
  `B..` beside `2 500 000 habitants`; a row whose answer is a figure, a
  moved match or a rebuilt colour now sends it and the points under a whole
  name.
- `[Game]` **Black square no longer prints per-answer points that cannot add
  up.** The reveal printed 6, 11 and 17 three times each on a nine-answer
  sheet (102), and a lone find paid 33 while its card said 6 + 17 × 2,
  because a sheet re-weighs what it found. The pips (and the _×2_) say the
  tier, the seat's real pay stays on the podium and the standings, and a hit
  is echoed as _found_.
- `[Game]` **Think alike's piles change places instead of colliding.** On the
  screen the room reads, a merge that reorders the piles had two of them slide
  through each other, cards and names overlapping: the pile moving up the order
  now rises over the other in an arc while that one shrinks and pales under
  it, and stays pale until the other has gone by — its score no longer shows
  through the last names of the pile climbing over it. On a narrow console, one pile a line, a regroup moved nothing at all —
  the piles jumped to their new places — and now travels the same way. A pay
  pill whose figure gains a digit (+9 → +13) widens smoothly rather than by a
  character in one frame.
- `[Game]` **A console whose host sits far down a full table no longer runs
  wider than the screen.** The score track's hidden _(you)_ and _(away)_ laid
  out against the page and stretched it to the strip's far end — 675px on a
  320px phone, which could pan sideways; they now stay inside the track.

- `[Game]` **A map to name keeps its zoom-out press on a phone held
  upright.** As the room's screen, the press stuck out past the map's foot;
  the round's sand now sits on a strip beside the menu and the map gets the
  height back.

- `[Game]` **The first countdown no longer slides down as it lands after the
  lobby** — 9px on a console, 13 to 15px on a wall and the console beside it:
  the round's number and the way in now arrive in the header at their full
  height, and still open and fade in.

- `[Game]` **The nickname form and a seated Petit Bac sheet keep clear of the
  menu with a keyboard up.** Under a keyboard laid over the page, the nickname
  form's card ran its corner and the end of its question under the corner
  menu: it now starts under the menu's line, its padding and its press cut so
  the question, the field and the press stay above the keyboard. A seated
  console's letter and clock stood 12px under the menu's line at 320×284,
  360×320 and 390×300, and now stand on it as the player's do; under a
  keyboard laid over the page the seated console kept its header and drew its
  sheet as a 24px sliver, its short-screen rules now reading the shown height.

- `[Game]` **The room code's copy press shows its whole label on a narrow
  console.** In the lobby it read _Copy the_; it now wraps onto two lines and
  keeps one size as it turns to _Copied_.

- `[Game]` **Opening _Report a problem_ no longer files an error report.** The
  menu widened frame by frame as the section opened, and the browser's
  resize-loop notice went out as an uncaught error; the menu now has a fixed
  width, and that notice is kept in a report's trail but never sent as an
  error.

- `[Game]` **The menu opens as fast every time.** Every open, not only the
  first, took a quarter to a third of a second on a phone before the menu
  drew: the console's corner was placed by rules that made the browser
  restyle the whole screen on any change, the language and theme strips
  measured themselves while the menu was still being built, and a seated
  player's menu drew the whole pawn picker folded away under its row. The
  corner and the strips now cost nothing on open and the picker is drawn when
  its row is opened, so the menu draws in about half the time on every
  screen.

- `[Shared]` **Make the number's ruler pins a seat from its first merge.** A
  seat that merged tiles and never pressed _Send_ stayed under _Nothing sent
  yet_ on the wall and the console until the reveal, so a whole round could
  run on an empty ruler that read as a results screen shown too early — while
  the close paid what was left on that rack all along. Every screen now pins
  the nearer of a seat's sent value and the one on its rack, still never how
  it got there, and the pin follows the rack as it moves. The empty ruler
  says what it waits for — everyone shows up once they hold a number, the
  closer to the target the higher — and folds that line away as the first pin
  lands; the seats still without a number keep their names under it, the
  ticks fade away from the ruler so the empty rungs read as a scale, and the
  target stands larger.

- `[Game]` **The countdown lands where it stays.** On a console wide enough
  to sit its presses under the round, the countdown _Next round_ opens slid
  down 13px in its first third of a second — 28px beside a wall — because
  the round's number in the header reopened from no height and a folded
  refusal note handed back the height the reveal's footer had left it. The
  number now fades in over the last where it stands, the folded note holds
  no height, and a guard (`e2e/countdown-stays.spec.ts`) holds the token to
  one pixel from its first frame to its second tick.

- `[Game]` **A keyboard up no longer slides the round under the menu.** With
  a phone's keyboard open, Petit Bac's sheet ran its card on under the corner
  menu, the clock squeezed into what the menu left, and a seated console's
  question card did the same in every typed round. Where the screen keeps
  24rem, the sheet now stays whole under the round's line and the console's
  card starts under the menu, its clock across it; shorter, the letter and the
  clock take a strip of their own on the menu's line, stopping short of it,
  and the list keeps its card under them. A unit longer than _Le juste
  chiffre_'s field leaves room for wraps inside the field's end rather than
  running out of it. The keyboard layout test now fails on anything of the
  round the menu is drawn over.

- `[Game]` **A Shades name no longer touches its chip at the reveal.** On the
  wall and the console, each seat's pawn and name sat 2px under its colour
  chip, inside the chipboard edge drawn below it, so the pawn's head rested
  on the edge. The name now clears the edge by a quarter rem at every cell
  size, and a full table of 24 still fits the wall without scrolling.

- `[Game]` **The menu opens on its first press as fast as on its second.**
  The menu fetched once the page was quiet still waited on its first open: it
  was read through `React.lazy`, which suspends even on a chunk already in
  hand, and React holds what a fallback stood in for 300ms behind it. A front
  door did not fetch it ahead at all, and paid the download on the press. The
  menu is now drawn in the frame it is asked for once its chunk has landed, a
  front door fetches it at the first press, key or scroll anywhere on the
  page, and a press that comes first waits for the download alone. On a phone
  slowed four times, the home page's first open after a key went from 704ms
  to 411ms and a seated player's from 688ms to 384ms.

- `[Game]` **A keyboard no longer blanks the screen.** On a phone that lays
  its keyboard over the page, a field low on the screen — a late line of a
  Petit Bac sheet — could leave nothing but the board in view: the page shrank
  to the strip above the keys on the first reading of where that strip was,
  which Safari gives late, and stayed at the top of the screen while the strip
  showed further down. The screen now reads it again until it settles, and a
  page it cannot place keeps its full height, where the browser's own scroll
  keeps the field in sight.

- `[Game]` **A phone upright under its keyboard stays upright.** A browser
  that shrinks the page to what the keyboard leaves hands a 390-wide phone a
  screen wider than it is tall, and every screen took it for one lying down:
  Petit Bac's sheet split into two columns of fields three letters wide with
  its categories broken mid-word, and a seated console moved its tabs into a
  rail beside a field 24px wide. Lying down now also asks for a screen wider
  than any phone held upright. On a seated console, Petit Bac's host stop
  waits with the tab bar while one of the seat's own lines is typed: at the
  smallest phone it left the sheet's list shorter than the line, which was
  cut off, and the line now comes back into the list whole with its category.

- `[Game]` **A timeline card lands where it is dropped.** Released between two
  places, a dragged card leapt a whole row past its place and eased back,
  and the card it had passed did the same. It now glides the rest of the way
  from under the finger, its lifted shadow settling as it goes, and a card
  moved by its arrows travels its row instead of appearing there.

- `[Server]` **Black square's _Disney princesses_ are all princesses.** The
  theme dealt Mulan, Pocahontas or Vaiana beside a table arguing they hold no
  crown. It now pools the official Disney Princess line and every heroine
  titled princess in her own film — Anna, Elsa, Kida, Vanellope, Atta,
  Eilonwy, Sofia — with _Fiona_, DreamWorks', as its black word. Beside it,
  _Disney or Pixar heroines, princesses aside_ pools nineteen others, from
  Alice and Megara to Mei and EVE, with _Anna_ as the trap. _Pulses_ is
  renamed _Legumes (the pea family)_ in English, since it holds clover,
  liquorice and carob.

- `[Game]` **A notice follows a language switched while it stands.** A
  passing notice held its words in the language of the moment it was said;
  every notice now holds its keys and is read in the locale it is drawn in.

- `[Game]` **A browser of 2020 plays instead of showing the error screen.**
  A smart TV running Chromium 94 met `toSorted` on its first render and fell
  to the error screen, unstyled, because every stylesheet sits in a cascade
  layer and colours in `oklch()`. The syntax is now lowered to Chrome 87 and
  Safari 14.1, the built-ins they lack are defined where missing, and a
  browser that cannot `color-mix()` is handed a flattened `.legacy.css` copy
  of each stylesheet — what a current browser reads is unchanged. The error
  screen keeps its own few rules for a browser that read none, and prints the
  error and the build to report. See `docs/deploying.md`, _Browser support_.
- `[Game]` **Narrowing the console past the desk no longer replays the
  stage.** For the one frame between the window crossing the breakpoint and
  the console laying out its tab bar, the stage was hidden, and everything
  moving in it started over: a Think alike reveal turned its piles over again.
- `[Game]` **A row leaving a list closes up instead of jumping it.** A row
  gone from a list that scrolls in its card — a seat's piles when the host
  merges two answers — took its height away in one frame, and a list scrolled
  to its foot jumped. It now fades, then hands its room back. A row still
  growing to its new height while another closed above it also set off from
  where it had stood, a row's height lower.
- `[Game]` **Coming back to the game from another tab of a narrow console no
  longer replays it.** The stage was hidden with `display: none` while a tab
  stood in its place, so going back restarted every motion in it: a Think
  alike reveal turned its piles over again, a quiz reveal laid its panel down
  again, the lobby replayed its arrivals. The stage is now skipped while
  hidden, keeps what it played, and lays itself down once as it comes back.
- `[Game]` **The console's regroup list and its piles close up behind what
  leaves.** A row merged into another, a card taken back out, and a pile one
  a line went at full height, and a list scrolled to its foot jumped. They now
  fade, then hand their room back, and the regroup list no longer scrolls
  itself on a merge to keep a row in view. The row taking an answer in grows
  as the row giving it closes, where it grew first and sent the rows under
  both down and back up; a row only moved by a regroup no longer fades in
  again; and after a merge or a take-out from a row's own presses, focus goes
  to a row in view rather than falling to the page. On the wall and a wide
  console, a pile's column shuts as it fades instead of the others widening
  at once, piles trading places trade their widths as they travel, a pile
  coming back makes room for itself, and the lone cards travel to their new
  places when one leaves or comes back.
- `[Shared]` **The dealer spaces every game again once Make the number joins
  _Free-for-all_.** Dealing the nearest-rested game row by row stranded the
  last rows of a line-up with no game rested, so a game came back before its
  share of the evening. The dealer now backs out of a dead end and tries its
  next choice, within a bounded number of tries, and counts a game not played
  yet as played the row before the first rather than as waiting forever.
  _Free-for-all_ also drops its blind test on every decade at once: the
  decades already deal it, and as the twentieth blind test of sixty entries it
  left no order at all that spaces every game.
- **A change made in the last moments of a round counts.** Atlas, Shades,
  Timeline and Mot le plus long save what a screen holds at most every 300 ms,
  so a pawn moved, a colour nudged, a card dropped or a letter laid in the
  round's last 300 ms was still waiting when the clock closed, and the reveal
  paid the screen's state before it. The save now gives way as the clock runs
  out: what is held back goes before the close, and every change in the last
  quarter second is sent at once. The server still closes on its own clock.
  [Game]
- **A tie for the win fits the wall's final board.** The winners' names were
  sized by their longest word alone, so five tied names of short words ran
  nine lines on a 9:16 wall and pushed the standings off its foot. The heading
  is now sized by how much it says as well. Standing up, the race's heap
  under its steps claims the height its chips take, where it had none and
  set every chip at the floor, hanging under the stage; on a 720p wall, the
  gap between two rows gives way at the floor after the chip's padding.
- **Mot le plus long keeps the word left on the row.** A word laid in tiles
  and never sent was lost when the clock ran out. The row is now saved as it
  changes, like a pawn left on the map or a colour left on the picker, and the
  close judges it as a sent word — the nine letters, the dictionary — paying
  it when it beats what the seat already sent, with no speed bonus, and the
  reveal says it was taken off the screen.
- **The host can always move a Petit Bac round on.** While the sheets were
  being written the console offered nothing: the round waited for its clock,
  up to five minutes, or for a full sheet to call stop — which a table with
  the stop switched off never could. The console now offers _Call stop_: every
  sheet closes after the same five-second grace as a seat's stop, the wall and
  the sheets say the host called it, and the vote opens. Every other game already had its
  way forward mid-round — a reveal, a verdict, the slate's collect and its
  items, the challenge's placing — and the reflex race and the countdown end on
  their own within seconds.
- **[Game] On a track, every standings list draws the case.** The overall
  standings read _Case 12_ in words on a player's reveal and final board, and
  the wall's podium steps, the score track along the top of a narrow console
  and the folded roster's one-line summary did too, where the track and the
  console's panel draw the case as the track's own square, the finish flagged.
  Every ranked list of a room on a track now draws that square, the slate's
  marking stage included, each as wide as two figures, so a 9 under a 12
  keeps the column's edges.
- **A line-up never plays the same game twice in a row.** The room moved to
  its next entry only on the console's word as each reveal went up, so a
  console asleep or reconnecting at that moment replayed the entry just
  played — two French-city maps, two mystery words, rounds 42 and 43. The
  server now deals the next entry itself when the room is still on the one
  just played, unless the host asked for it again; and an order played round
  again no longer ends on the game it starts with.

- `[Game]` **The map arrives with its round instead of popping in after it.**
  Its frame enters with the stage and the drawing fades in once ready, a
  loader centred in the frame while it is not; and a line-up holding an Atlas
  loads and draws the map ahead, while the screen is idle, so it is usually
  there before the round is.

- `[Game]` **The countdown's old figure gets out of the new one's way**: it
  fades in a beat rather than lingering behind the next for a quarter of a
  second.

- `[Game]` **A focused field's ring shows whole in Petit Bac's sheet and vote**,
  where the box that scrolls them cut it under its bar and below the last line.

- `[Game]` **The old bar no longer flashes as the Ready press fills.** On a
  player's screen, the moment every seat was ready the wait to the next round
  drew its former bar for a third of a second, shrinking away above the press
  that now fills instead; only a room's own hold, drawn from the reveal on,
  still counts on the bar.

- `[Game]` **A seat's score sits between the presses that change it** on the
  console's roster, `− 12 +`, where it stood alone above two presses pressed
  together; beside a wall the name takes the first line whole and the presses
  keep their full size. The clip's _Pause_ and _From the top_ stand apart under
  a blind test's reveal there too, where nothing spaced them at all.

- `[Game]` **The start's house and the finish's flag sit in the middle of
  their case** in the standings, where they leaned into the corner a number
  is printed in.

- **The QR code's link is no longer indexable.** It encodes `/PLAY/<code>` in
  upper case, and the asset server's `noindex` rule matched `/play/*` only, so
  the one room address everybody scans was the one served without it.

- `[Server]` **Black square counts a renamed article's readers.** French
  Wikipedia counts views by title, so an article renamed during the year lost
  every month it spent under its old name, and Frodo and Sam — _Frodo Bessac_
  and _Samsaget Gamgie_ since October — had dropped out of the Lord of the
  Rings characters. A theme's answers now sum the months under every title
  their article left during the year, and a title renamed since it was looked
  up is asked again: Frodo, Sam and Saruman are back, and Ajax, Porto,
  Spielberg's _Duel_ and a few more films are found where a rename hid them.
- `[Game]` **A crowd of far-off guesses no longer pushes Le juste chiffre's
  reveal off a wall.** Every guess past three times off stands on the same
  spot, and the pile of pawns there grew a lane per guess: fourteen of them
  pushed the round's podium and its tally under the edge of a 1280×720 wall,
  which never scrolls. Past six lanes the pile now packs tighter instead of
  growing.
- `[Game]` **The menu and every popover open and close where you can see
  it.** They grew in from the press that opened them in a blink and closed
  as the opening played backwards, which held them whole and then cut them:
  they now open over a beat, a little small and from the press, and fade
  out evenly as they close.
- `[Game]` **The menu sheet on a phone slides away as soon as it closes.**
  It sat still for most of its exit and then dropped in a flash, and it
  turned see-through on the way down, its text over the page behind. It now
  falls from the first frame, gathering speed, and stays solid while the
  shade behind it fades.
- `[Game]` **An empty seat in the lobby is a dashed outline again.** The
  pawns waiting in the box were drawn solid, in the first pawn's colour, as
  if every empty seat were taken.
- `[Game]` **The side panel folds at once over a long board.** On a board of
  a hundred cases the panel took seconds to open or close: the lobby's empty
  seats asked the browser for their running motions while the fold moved
  every case, and each answer walked hundreds of them. The board now rides
  every fold, change of side and change of tab as one picture rather than a
  hundred cases moved one by one, which started the move twice as soon and
  freed every frame of it; only a new length still walks each case to its
  new cell.
- `[Game]` **A seated host's field and a long name keep to a phone lying
  down.** On a console held sideways, what a guess banked or missed rose
  under the menu once its column ran short: the menu's corner now comes off
  the top of the field's box, and the field gives way to the height left. And
  the name the estimate asks about shrinks with its length past twenty
  characters, the way black square's answers do, so _tour centrale de
  radio-télédiffusion de Pékin_ no longer runs the card past the screen's top.
- `[Game]` **The last moves no longer push anything off a phone.** A piece
  traded away kept a piece nested in it hit-testable and visible to the
  checks (Petit Bac's stop under its banner, black square's word under its
  note); the keeper's black word and its question now trade places as folds,
  so the press is its own height and _Voir la liste_ stays on a phone lying
  down; a closed refusal note no longer takes a line of its own in a footer
  that wraps its presses, which had lifted a seated host's round 20px; a
  hidden console header no longer keeps the menu's inset, which laid the
  round's index out at no width; and a shut ready mark no longer widens the
  name beside it.
- `[Game]` **A host playing a four-choice round can resume a pause.** Paused,
  the host's own screen kept the four answers up with no pause card and no
  way to start again, in the menu or anywhere else; it now shows the pause
  card and the press that lifts it, like every other round. Coming back, and
  as the round opens after its countdown, the whole screen fades into the
  four answers instead of cutting to them, and the press under the round
  fades from one to the next rather than jumping.
- `[Core]` **Dealing Free-for-all's running order no longer rescans the
  evening for every candidate.** `spacedCycle` searched every row dealt so far
  for each game's last round and recounted each game's share on every pick,
  so an uncapped Free-for-all dealt again after every round went cubic, and
  its played-through test ran past Vitest's five seconds under a full
  `validate`. The last row of each game and entry and the count each game
  still owes are now kept as it deals — the same order, about four times
  faster.
- `[Game]` **A full table no longer trips React's update limit on a seat.**
  Every screen in a room reported its pawn room and scored seats to the menu
  as the snapshot's own arrays, so each frame set the menu's state a second
  time; with two dozen seats spending tries, frames landed between those two
  renders long enough for a phone to log `Maximum update depth exceeded`. The
  report now keeps what it last sent while the contents match, and narrows the
  pawn room to the four fields the menu reads: one render a frame instead of
  two, and the burst that tripped a throttled phone three runs in three passes
  clean.
- `[Game]` **Mystery word's reveal stays in its half of a wall.** With 24
  seats the spelled-out grids and the word ran across the standings beside
  them; they now deal into their own column, and each card puts its pay under
  the name, so a name reads past its first letter. On a console beside a wall,
  where two rows of towers get a short card, the crown sits on the tube instead
  of taking a slot of its own, and the steps show where they drew nothing.
- `[Game]` **The reveal leaves in a fade.** Pressing _Next round_, or a hold
  running out, fades the reveal out over the countdown on the console, the
  wall and every player, where it vanished in one frame, in every game. The
  final board takes over from the last reveal the same way.
- `[Game]` **Longest word's ranking reads whole names on a console beside a
  wall.** It stands in one column scrolled inside the round's card, where two
  columns cut a name at four letters.
- `[Game]` **The wall's lobby holds 24 seats on a phone's shape without
  scrolling.** The game's rules give way first, then the seats share the
  height left down to the text floor, one name a line; lying down, the
  invitation and the table stand side by side.
- `[Game]` **Loading a ready-made line-up, and _Change_, move.** The list
  drawn before fades out over the one drawn now while the panel eases to its
  new height, at every width.
- `[Game]` **The menu no longer covers a row's `…` on a narrow console.** The
  tab's title is a bar held at the top, and the rows scroll under it.

### Internal

- **The pre-push hook runs the unit tests.** After lint, spell and
  typecheck, `.githooks/pre-push` runs `pnpm test`, since CI only reads a
  commit once it is on `main`. A push whose commits change Markdown alone
  still skips them. The hook skips the two server bounds that rest on
  timing — a burst landing in one send window and a press stamped on
  arrival, which drifted up to 2.9 s with other sessions running — and CI
  still holds both.

- **An erasure request has a written answer, and the data its licence.**
  `pnpm reports room <code>` lists a table's reports and
  `pnpm reports delete <id>` erases one, behind a runbook in
  `docs/observability.md` (_Erasing a report_) saying what each place a
  person's data could be holds. Migrations are numbered once each with no gap
  and open on the statement that undoes them, both held by a test, and
  `0002` indexes reports by table code. The question bank and the English and
  French word banks state CC BY-SA 4.0 at their head, the Portuguese one LGPL
  2.1, and the README says why beside the code's AGPL. `security.txt` and
  `SECURITY.md` say how to report a flaw, `docs/accessibility.md` which laws
  bind Melee and the level aimed at anyway, and the two typefaces carry their
  OFL text; the four faces of the dropped Taverne stage, never loaded, are
  gone from `public/fonts/`.

- `[Server]` **The env boolean that keeps staging unlisted has a test.**
  `parsedEnv` reads `INDEXABLE` from `'false'`, `'0'`, `'true'`, nothing and
  junk, so a move to `z.coerce.boolean()` turns red instead of listing
  staging. `docs/operations/deploying.md` gains a go-live checklist that
  `pnpm deploy:production` points at, and `hosting.md` says why the D1
  database is disposable, with the Time Travel restore tried on staging.

- **Operations follow the toolkit's convention.** `pnpm ship` pushes `main`
  and watches CI until staging has the commit; `pnpm secrets:sync` writes the
  deploy's repository secrets from the personal Bitwarden account, through
  a Bitwarden CLI profile of its own. `docs/operations/` covers
  deploying, hosting, secrets — the three `melee ADMIN_TOKEN` items among
  them — dependencies and troubleshooting, one page per action; the browser
  floor moved to `docs/browser-support.md`.

- **Every worktree runs its end-to-end servers on ports of its own.** Three
  ports hashed from the checkout's path (`e2e/support/worktree-ports.ts`,
  `MELEE_E2E_PORT_SLOT` to force a slot), so parallel sessions' `pnpm
  validate` no longer stop on _is already used_ or queue behind one another.
  The app's modules are compiled before the first test, so a run's first
  specs no longer fail on a page still loading.

- **A full `pnpm test:e2e` takes a quarter hour, not fifty minutes.**
  `choice-fits` answers its socket in the page and opens no room, so it runs
  as a project of its own across every worker, while the specs that share
  the server run one at a time beside it — 14½ minutes on a loaded laptop,
  where `choice-fits` alone used to take 32. On CI the slowest shard went
  from about five minutes to four and a half, and `countdown-stays`, never
  run there, joins the shards.

- `[Game]` **`?crash` shows the error screen anywhere but production.** Any
  page with it in the address throws, so the screen can be looked at on
  staging or locally without waiting for a real bug; production ignores it,
  because every crash there files a report.

- `[Shared]` **Lights' rules, ahead of its server.** A 3 × 3 board lights
  one cell at a time from a run every screen builds from the round's seed —
  never the same cell twice running, a trap beside about one light in four,
  never on its target nor on the cell just hit. The server counts a hit only
  inside the round's window, 400 ms of grace after it, and from
  `opensAt + n × 100 ms` for hit _n_; a seat is paid its hits as a share of
  the round's best, with no clock. A `lights.tap` frame and a `count` verdict
  join the contract. Plan 74.
- `[Shared]` **Five clues' rules and countries, ahead of its server.** A
  right answer pays by the clue it landed on — 100, 80, 60, 40, 20 — the clock
  ordering the seats on one clue; a typed seat guesses once a clue and a pick
  is the round's only one; and 147 countries climb a ladder composed from the
  capital, quantity, flag and silhouette banks, none whose size or cities
  give it away. Plan 73.
- `[Shared]` **A photograph for 322 estimate rows, not yet shown.**
  `pnpm --filter @melee/server pictures:build` reads the Wikidata image of
  every well-known mountain, building and river, and the Commons file 84
  prices name by hand, keeps only public-domain, CC0, CC BY and CC BY-SA
  photographs, and writes each as a 640px WebP under
  `apps/game/public/pictures/` (12 MiB), with `picture-bank.json` saying
  which row shows which. The credits page lists every file with its author
  and licence. The question screens draw them next (stage 71).

- `[Game]` **The interface is written in European Portuguese**, not yet
  offered: `dictionary-pt.ts` is held to the English shape by the compiler,
  the map's country names and the page heads have their Portuguese, and the
  spell check reads them in `pt-PT`. The language turns on once every
  question bank speaks it (stage 72 in `docs/plans/`).

- `[Server]` **Five small banks speak European Portuguese**, not yet
  offered: every challenge, most-likely, timeline and think-alike line holds
  a `pt` label — the think-alike prompts written for a Portuguese table, so
  _a word for Paris_ asks for Lisboa — the capitals are rebuilt with
  Wikidata's Portuguese names and other names (_Lisboa_, _Cidade do
  México_, _Moscovo_), and a rebus list of Portugal's own waits in
  `rebus-pt.json`: films as released there, Portuguese songs and sayings.
  The schemas drop the key until the language joins them.

- `[Shared]` **The word games hold a Portuguese dictionary**, not yet
  offered: 143 310 forms from LibreOffice's European Portuguese dictionary
  in the 1990 spelling, 5 154 words to find ranked by how often Portuguese
  films say them, and a letter draw weighted the Portuguese way. Typed
  answers forgive the Portuguese articles a room leaves out (_Os Lusíadas_
  typed `lusiadas`) and the _e_ said for an ampersand, never an _E_ among
  initials (_R.E.M._ typed `rem`).

- `[Server]` **The quiz holds a Portuguese bank**, not yet offered: 3 531
  questions in European Portuguese across the nine subjects — the
  international rows of the French and English banks translated, what only
  one country knows left behind, and 385 questions about Portugal itself
  (the 25th of April, Eusébio and the Euro 2016, fado, Pessoa, the pastel de
  nata). The credits name the four sources the translation drew on.

- `[Server]` **Black square speaks European Portuguese**, not yet offered:
  all 259 themes, every answer and every black word with its reason, the
  names a Portuguese table says beside each (_napolitana_ for a pain au
  chocolat), and films, books and paintings under the titles Portugal knows
  them by rather than Wikidata's Brazilian ones (_Regresso ao Futuro_,
  _Sacanas Sem Lei_). The schemas drop the key until the language joins
  them.

- `[Server]` **Estimate and higher or lower speak European Portuguese**, not
  yet offered: every quantity and price named in Portuguese, 273 rows a
  Portuguese table knows (its towns, rivers, summits, the Padrão dos
  Descobrimentos) and 58 Portuguese prices (a _pastel de nata_, the Alfa
  Pendular to Porto, the A1 toll). A table now sits in a country, read off
  the host's language: it is dealt everyone's rows and its own country's,
  so an English table no longer meets EDF tariffs, and its famous and
  well-known tiers are its own country's.

- `[Game]` **The guard against root `:has()` rules that restyle the whole
  page reads every stylesheet**, the console's, the player's and the wall's
  included, not only the front door's, and catches two more ways of writing
  one. None was found.

- `[Game]` The notice region is fetched with the first notice instead of on
  every page, and the menu's glyph no longer brings every other glyph into
  the entry chunk: the player's arrival page loads about 15 kB less script,
  back under its Lighthouse budget.

- `[Server]` Log lines about a room carry its game and phase beside its
  code, and the role where a socket is known.
- `[Game]` A `.legacy.css` copy is named after a hash of every copy, so a
  change to the legacy script reaches a cached old browser.

- `[Shared]` **Think alike's rules and prompts, ahead of its server.** The
  crowd key folds a plural on top of the shared normalisation, the groups
  travel smallest first with the console's merges applied, a seat is paid the
  share of the other seats that wrote its answer, and 187 prompts are written
  by hand in French and English. Plan 70.
- **The script budget guards the player's arrival.** Lighthouse measured four
  front doors under one 300 000-byte cap and never the page a scanned QR code
  opens, which weighed 432 kB against the home page's 299. The budget is now
  per path in `lighthouserc.cjs`: the player's arrival held at 440 000 bytes
  while it is slimmed, the front doors at 330 000, each cap with its reason
  beside it and the intent in `docs/architecture.md`.

- **The home page stops downloading every evening deck's checks.** Keeping a
  saved evening's decks over a new line-up moved from `saved-evening` to
  `evening-decks`, beside the check it runs: the home page reads saved
  evenings, and the import had brought it the black square theme rules and the
  estimate, pair, timeline and slate deck checks the console alone uses.
- **The console's strip sweep stops running out of time.** Every tab, fold
  and resize it walks moves, and a click waits for its target to stand
  still: 231 clicks spent two and a half of its three and a half minutes
  waiting, and a loaded machine or a CI runner ran it past its five-minute
  timeout. It now runs under reduced motion, as the choice screens' spec
  does, and takes a little over a minute a locale.
- `[Server]` **The bank suites stop racing their timeouts under load.**
  `lineGraderFor` settles each name's forgiveness once a board, through
  `answerMatcherFor`, instead of once a line: grading every name of the banked
  black-square themes went from ten seconds to two hundred milliseconds. The
  quiz draw picks its category from a bank indexed by language and category
  before filtering a row, and the quantity bank remembers each row's id and
  tier: twelve hundred mixed quiz draws went from a second to two hundred
  milliseconds, four hundred and fifty estimates from a second and a half to
  three hundred. No timeout moved.

- `[Game]` **Fewer motions, written once.** `page-leave` reads
  `--travel-offset` and `--travel-scale` like `page-enter`, which retires
  `notice-leave`, `countdown-lifts`, `seat-arrives` and `card-strike`; the
  disclosure, the removed ticket and the saved line sit on shared mixins
  (`fade.shows-in-place`, `swap.trades-in-place`, `$until-found`,
  `fades-in-place`'s `$scale`); `useRowsTravel` gains a `gather` pace for a
  roster's seats; one `useLeavingRows` keeps a departed row drawn for the
  scoreboard and Challenge's placing rows; a stage swap is typed `screen-swap` so the page's gutter
  rule for a navigation leaves it alone; and `use-seat-pawn.ts` no longer
  trips the compiler's `PreserveManualMemo`.
- `[Server]` **A dictionary for the word games.** `words:build` folds Lexique
  3.83, ENABLE and SCOWL into `word-bank-fr.json` and `word-bank-en.json`:
  every form of two to nine letters a try may be (70 101 French, 105 241
  English), the hidden words of five to eight letters by tier, and the long
  forms a table would know, front-coded to 236 KB gzipped for both. The
  mystery word's colours, try checks and pay are in `@melee/core`; nothing
  plays it yet. `/credits` names the three sources.
- `[Shared]` **The mystery word is served.** A room set to it by a settings
  frame deals a hidden word of the host's length from the room's dictionary,
  checks every try and colours it, refuses a typo at no cost with its own
  code, closes once every seat has found the word or spent six tries, and
  pays a word found sooner more. The word reaches no screen before the
  reveal, a seated console's neither; every seat's grid travels as colours
  alone. Not on the shelf until its screens exist.
- `[Shared]` **The longest word is served.** A room set to it by a settings
  frame draws nine letters by the language's letter frequencies, three or
  four of them vowels, until the dictionary holds a word of seven or more,
  and solves the draw in under a millisecond. Every seat sends as many words
  as it likes; a word using a letter twice or one the draw lacks is refused at
  no cost with its own code, the seat's longest is kept, and it is paid by its
  length against the draw's longest, the clock read when that word was sent.
  Every screen sees each seat's length and no word until the reveal, which
  names the draw's longest words. Not on the shelf until its screens exist.
- `[Shared]` **Make the number is served.** A room set to it by a settings
  frame deals six tiles from a bag of twenty-four and a target from 101 to
  999, redrawn until the tiles make it exactly and need three of them, and
  solves the draw over the 63 subsets of the tiles in under two milliseconds
  on average. Every seat sends as many calculations as it likes, one to five
  steps over the tiles and the results before; a tile used twice, a
  subtraction to zero or a division with a remainder is refused at no cost,
  the seat's nearest is kept, and it is paid a tenth less for each unit off,
  an exact hit racing the clock from when it was sent. Every screen sees each
  seat's value and no step until the reveal, which shows the draw's shortest
  solution. Not on the shelf until its screens exist.

### Features

- `[Shared]` **Plus ou moins and Le juste chiffre know France.** French
  towns are now asked by the area of their commune as well as by their
  people, every prefecture joins the towns, and France's regions and
  departments join by both. Easy holds a French side on every pair while one
  can be paired — France against Spain, Rouen against Nantes, Bretagne
  against Normandie — and never deals two values closer than one and a half
  times or more than ten apart. Its famous tier takes the thirteen regions
  and the towns the map of France already counts as easy.

- `[Shared]` **Black square deals four answers from a pool, and takes a
  level.** A theme now holds twelve to twenty true answers and a round deals
  four of them — one obvious, two between, one rare — so a theme met again
  hides other answers, and the table says plenty before it lands on the
  four. A rare answer pays three times an obvious one, by the answer rather
  than by its place on the grid. Two hundred broad themes written by hand
  join the bank — green vegetables, cheeses, dog breeds, the solar system,
  rooms of a house, clothes, board games, Disney films, Pokémon, things that
  sting — and the Wikidata themes are cut to the sixty a table knows:
  famous directors, Pixar and Marvel, presidents, Europe's capitals. Easy
  deals the broad themes alone; mixed and hard bring the lists of works.

- `[Shared]` **Petit Bac takes a level for the lines it draws.** Easy deals
  the lines a child fills alone — an animal, a colour, a first name; hard
  never deals them and leans on a cheese, a plant, a famous person; mixed
  deals each in equal shares. A list the host wrote is played as written,
  and leaves the evening's level alone. The letters stay the host's: the
  rare ones are already left out until somebody ticks them back. The drawn
  lines and the host's own list now trade places by folding, where both
  cut out.

- `[Server]` **The timeline at easy deals events a child has heard of, a
  generation apart.** Columbus, the Titanic, the first Harry Potter: five
  events at least thirty years from each other, so a table with children
  orders centuries rather than decades. Mixed and hard deal as they always
  did — close dates are the game. Four events a child knows join the bank
  before 1900, so easy holds about eight rounds before it falls back on the
  whole bank, still thirty years apart.

- `[Shared]` **The quiz, the map, the timeline, _Le juste chiffre_ and _Plus
  ou moins_ take a level: easy, mixed or hard.** Mixed — what every one of
  them opens on — deals each tier of a bank in equal shares, where a draw
  uniform over the rows dealt mostly obscure flags and capitals; easy deals
  only what a table with children knows, and hard never deals it. A round
  pays what it always did at every level. The quiz's _Only well-known
  questions_ switch is read as easy, the blind test's three levels keep what
  they deal under the shared names, and a host's remembered setup keeps
  both. The banks are tiered game by game next; until then the map and the
  timeline play as before at every level, and the number games lean on the
  famous rows they already had.

- `[Server]` **Flags, capitals, silhouettes, emoji rebuses and the map are
  tiered easy, medium and hard.** Easy deals the flags every table has seen,
  France's neighbours and the G20 — never a territory — and shows them beside
  decoys from three other continents, so a child picks Japan's flag beside
  Brazil's rather than Bangladesh's; the map at easy asks the countries,
  capitals and French cities everybody knows and names a place among rivals
  from further away. Every rebus was read and tiered by hand. Mixed now draws
  the quiz's subject first and the level inside it, so the four tiered
  subjects keep their share of an evening.

- `[Game]` **A level on every game that takes one, and one for the whole
  line-up.** _Easy · Mixed · Hard_ sits on the page of the quiz, the blind
  test, the map, the timeline and both number games, saying under it what
  the chosen level means — easy is the one a table with children can play.
  Once two of the line-up's games take a level, one strip under the planned
  games sets them all at once; it lifts the level they agree on, or none
  once they differ, and a game added afterwards joins on the level it shows.
  A row names its level only while the games differ, and two entries of one
  game at two levels are told apart by it. Every strip's caption now fades
  in when a choice changes what it says.

- `[Game]` **A line-up comes off _Your line-ups_ with a press.** Every lid
  in that row carries a cross beside its star; pressed, it forgets the
  tables this device played on that line-up, and the saved one too when it
  was starred. The lid fades out and leaves its socket in its place, naming
  it and offering _Put it back_ until the page is left, so no other lid moves
  under the finger.

- `[Shared]` **Every pawn wears a head as well as a colour, and no two seats
  share a piece.** A seat's piece is one of twelve colours and one of three
  heads — round, square or pointed — so a full table of twenty-four never
  doubles up and twelve pieces are always free. The first twelve seats arrive
  in round heads as before, the thirteenth in the first square one; a team's
  pawn keeps the round head. The _Colour_ press and the menu's _My pawn_ open
  the thirty-six pieces grouped by head, a piece someone holds struck through,
  and name a piece by its colour and head (_Red, square head_). A crowd on the
  track shrinks each pawn to its head and keeps the shape — a round, a square
  or a triangle dot — and the world map's revealed pawns wear theirs too. The
  initial printed on a seat's pawn is gone, and with it the inks it was
  printed in. The device remembers the whole piece under `melee:pawn`, moving
  a colour kept under `melee:pawn-colour` there on its next table; a room
  stored before heads stands its seats in round ones. A tab still on the
  previous build keeps working, so `PROTOCOL_VERSION` stays at 71.

- `[Shared]` **Once the planned games are played, the host chooses what
  comes next: games drawn at random, or the same order again from the top.**
  _Then_ sits under the last planned game, offered while the line-up outlives
  its plan and every game in it has a planned round — one kept to the draw
  alone would never come up in a loop. The order again resumes after whatever
  was just played, so a game the host picked by hand moves the loop on rather
  than restarting it, and a game the host brings is passed over once it is
  played. Remembered with the host's other table settings.
  `PROTOCOL_VERSION` goes to 71.

- `[Shared]` **A table is family-friendly whatever it plays.**
  _Family-friendly_ is a table setting, on by default, offered in the Table
  tab while the line-up deals something rated — today a quiz in French, the
  only bank with adult-rated questions — and the table summary says when it
  is off. It replaces the quiz's own switch, so two quizzes in one line-up are
  no longer told twice; a host who had turned that one on finds the table
  family-friendly again. `PROTOCOL_VERSION` goes to 70.

- `[Shared]` **The speed bonus can be turned off**, for a table where being
  right is the whole game — children beside grandparents. A switch in the
  Table tab, offered only while something in the line-up pays the clock; it
  applies from the next round, the rule lines stop promising a bonus, and the
  table summary says when it is off. `PROTOCOL_VERSION` goes to 69.

- `[Shared]` **The host chooses how the game ends: the first pawn home, a
  round count, or never.** The three no longer race each other: on a track
  with no count the first pawn home ends it, a count ends on its count alone —
  a pawn home before it waits on the last square, ranked first — and with
  neither the host ends it. The round-count strip becomes _Game ends_, with a
  _Finish_ stamp once a track is laid, and the console no longer offers _Next
  round_ on the reveal a pawn got home while the final board went up.

- `[Shared]` **A blind test draws from the top charts, the decades and the
  film scores ticked together.** The picker asks where the tracks come from —
  the catalogue, a Deezer playlist or a search — and under the catalogue,
  which strands: any of the three, all of them by default, the last one never
  unticked. Each strand keeps its own rules and the mix is evened out so none
  drowns the others; the answer line says _title and artist, or the film for a
  score_ when the two meet. Setups, saved line-ups and rooms stored before the
  change come back on the strands they drew. The decade and film previews are
  gone: the catalogue never comes back empty, so they only spent Deezer's
  quota. `PROTOCOL_VERSION` goes to 67.

- `[Game]` **A stamp ticked among several is inked flat in its tray, with a
  check**, rather than lifted out like a single answer, so a strip with
  everything ticked no longer reads as a wall of answers. Unticking plays the
  tick backwards: the check shrinks and fades, then the label slides back.

- `[Shared]` **Every seat picks its pawn colour, not only a team.** A seat
  holds a colour of its own, the one its pawn stands in wherever no team
  covers it, and the menu carries it as _My pawn_ under the name: the pawn
  and its colour's name, opening on the twelve pawns, a colour another seat
  holds struck through until all twelve are taken. It changes between rounds
  and never during one, which the menu says rather than hiding it; in a team
  the same place repaints the team. The lobby's own card carries a _Colour_
  press too, and the team heads' palette press now says the word. The device
  remembers the colour the room accepted (`melee:pawn-colour`) and asks for
  it at the next table; a seat that comes back keeps the one it holds.
  `PROTOCOL_VERSION` goes to 66.

- `[Game]` **The front page opens on the host's own line-ups.** A row of the
  line-ups this host starred, then the tables this device played, latest
  first — one press opens a table on any of them, already laid out — beside a
  row of the ready-made ones, each row one lid tall and scrolled sideways. A
  star on a lid keeps its line-up at the head of the row from the next visit.
  The press that opens a table on the ticked games moves from the top of the
  page to the foot of the shelf it acts on, held to the bottom of the screen
  while the shelf is in view.

- `[Shared]` **A fifth ready-made line-up, _Free-for-all_: every game nobody has
  to judge, each entry on a setting of its own** — 40 rounds, nothing drawn:
  eight blind tests, twelve quiz subjects, the map six ways, and two settings
  each of matchsticks, colours, Petit Bac and black square beside the games
  that have none, ordered so no game nor a near cousin comes back within three
  rounds. A box band too narrow for its glyphs keeps its colours and drops the
  icons.

- `[Shared]` **A clip that will not load is tried again, then replaced before
  the round starts.** The screen playing the sound reloads a clip that fails
  once on its own — the clip alone, the page never moves — and joins the room
  where it is. A clip that still will not load during the countdown is swapped
  by the server: the same track on a fresh link, or another track, with fresh
  choices on a pick round, and the countdown waits for it. The console hears
  only of a clip that fails while the round plays, or of a replacement that
  fails too.
- `[Game]` **Ready-made line-ups, and the games ticked on the front page.**
  A first-time host no longer lands in an empty lobby. The front page offers
  four line-ups the app ships — _First game_, _Music special_, _General
  knowledge_, _Quick game_ — one press opening a table already loaded with
  their games, variants, length and order. Under them the shelf's games are
  ticks again: _Open a table_ opens on what is ticked, the ticks are kept for
  next time, and a first visit starts on every game nobody has to judge. A lobby
  with nothing chosen leads with the same four before the one-game list, and a
  loaded one is named above the planned games with a way back.
- `[Shared]` **A blind test that plays no music says so, on the console too.**
  The screen playing the sound watches its clip: a file that will not load, or
  a clip sitting on one second for three, puts a line on that screen and is
  reported to the console, which names the room's screen and what to do —
  press _Start the music_ on it, or reveal the track and go on. A refused clip
  no longer reads as a screen that cannot play: it stays armed for the next
  track. When Deezer itself does not answer, the message names Deezer and says
  it is not the speakers. The evening of 31 October that prompted this left no
  catalogue failure in the Worker's logs: the tracks were drawn, and the clip
  was lost in the browser.
- `[Shared]` **An answer not sent in time still counts.** A colour rebuilt on
  the picker, a pawn left on the map or cards moved into an order are saved as
  they move, and a seat that never pressed send is paid on where its screen
  stood when the round closed — with no speed bonus, since it did not answer.
  Its own reveal says so, and the room's names it. A picker never touched, a
  pawn lifted off the map or cards left as dealt score nothing.
- `[Shared]` **A team picks its colour.** A palette press in each team's head
  — on the host's table and on the team's own screens — opens every pawn
  colour, the ones other teams hold struck through. Taken in the lobby and
  between rounds, never during one; two teams racing for one colour, the
  second is told to pick another.
- `[Game]` **Twelve pawn colours, and an initial on every seat's pawn.** Lime,
  brown, magenta and sky join the eight, measured to stay as far apart as the
  closest two already were. Past twelve seats colours repeat, so a seat's pawn
  on the track carries its initial — two letters, or a number, where two seats
  of one colour share it.
- `[Shared]` **The host can pause the whole game.** A _Pause_ press beside
  the round's own holds the room for somebody who left the table: the clock,
  the answer window and the clip stop, every screen — console, wall and
  players — hides the question behind a paused card, and buzzes and answers
  are refused. _Resume the game_ picks the clock and the clip up where they
  stopped, and a console that reloads finds the room still paused.
- `[Game]` **An inner clock can be stopped by the host.** The count closes on
  its own at a quarter past its target, minutes away on a long one; the
  console now offers _Stop the count_, scoring what was pressed.
- `[Game]` **The last seconds are heard and felt.** The screen the room
  listens to — the wall, else the console — ticks the last five seconds of a
  round, of a floor that runs out and of the count into a round, higher on the
  last one, and sounds a falling pair of notes when a round or a floor runs
  out. A phone still in the race — no answer yet, not locked out, or holding
  the floor — pulses twice lightly three seconds out and once long at the end.
- `[Game]` **The console beside a wall is a podium.** Once a wall shows the
  game, nothing on the host's screen is for the room to read, so it lays the
  host's work out flat instead of a panel over the room's stage: on a laptop
  the players down the left — ranked, ties said, −/+ on each seat's line once
  the game runs and the removal behind a row menu — the round on now and the
  running order in the middle, the table's and the room's settings down the
  right. On a phone the round comes first, the players fold to a line under
  the bar and the settings open in a sheet. A seated host's four tiles stand
  their shape above their name, centred, wherever they are two by two.
- `[Shared]` **A blind test plays every source when none is picked.** The
  source strip lets go of its choice like the genres do, and nothing pressed
  mixes the charts, the decades and the film scores — what a room now opens
  on. Each catalogue pays in an equal share, a round tells every screen whether
  it asks for the film, and four propositions stay of one kind and never read
  the same twice. Protocol 63.
- `[Shared]` **The host strikes a Petit Bac word out.** On the results grid,
  every word the room kept is a press that strikes it out — gibberish nobody
  voted against no longer pays — and a second press puts it back; the round is
  paid again on the spot. `host.strikeRow` holds from the vote through the
  reveal, over whatever the votes said.

### Improvements

- `[Shared]` **Reflex pays a podium, not the fastest alone.** The quickest
  press takes 100 points, the second 60 and the third 30, which walks their
  pawns three, two and one cases. A few milliseconds part the first two
  presses — less than two screens' Wi-Fi differ by — so all or nothing on
  that gap paid the network more than the hand.

- `[Game]` **A quieter Players tab and a final board without a caption.** In
  the host's panel a seat's case is the track's own small tag, its number
  alone — the word _Case_ beside a large figure is gone — and the plain cases
  are legible on the panel's paper in the dark palette, where their number
  had been light on light. The offline mark beside a name is smaller on
  every list. The final board's line under _Play again_ — the game, the mode
  and the rounds, wrong on a line-up of several — is gone. Every scrollbar's
  thumb is a pill, and Petit Bac's sheet and results keep their scrollbar's
  room, so the rows stop shifting sideways when the list starts to scroll.

- `[Game]` **Ready fills itself when the table is.** Once every seat is
  ready, the wait to the next round now fills the Ready press from the left
  in the reveal's green, instead of a bar arriving above it — which pushed
  the press and the standings down a line, out from under the finger that had
  just pressed it. A table called back mid-way fades the fill out. A room
  whose own hold already drew its bar from the reveal keeps the bar.

- `[Game]` **Shades lays every guess against the colour.** At the reveal
  each seat's colour is drawn on a chip split with the one shown — the
  colour on top, the guess under it — so a near guess reads as one block and
  a far one as two. The wall and the console deal every seat's chip, nearest
  first, under its pawn, its name and what the round paid it, the first three
  carrying their place, in place of the podium and a strip of anonymous
  chips; a player's screen lists them after Ready. The colour's own chip gives
  the guesses the third of the screen it took.

- `[Shared]` **A blind test is a wide evening again, never The Last of Us
  twice.** A room playing the blind test opens on every strand, whatever the
  last evening closed on: a line-up ending on film scores used to open every
  later blind test on film scores alone. With every strand on, film is a round
  in six rather than one in three, and each decade weighs the same. A work
  plays once an evening and an artist twice, a decoy is never the round's own
  work under another release, and a decoy already offered comes back last. A
  game's soundtrack — and a sequel or a series named after the game — is no
  longer a film score. A playlist or a search the host names is not capped. The
  quiz drops a cluster of near-identical video game questions that dealt The
  Last of Us round after round.

- `[Shared]` **A table plays on points or on the board, never both.** The
  setting that said _off_ or _track_ now says _Points_ or _Board_. On the
  board no figure is printed on any screen — console, wall, phone, reveal,
  final board: pawns, steps and the finish only, and two pawns on one step
  share the place, because the score that used to separate them was one the
  table could not see. On points there is no pawn and no track. A step is
  counted on the answer alone, never the clock: a right answer walks three, two
  thirds of one two, a third one, so two pawns that answered alike walk alike
  whoever was quicker. The _rank_ strategy only stands a pawn on its podium
  when its answer earned a step's worth, so a far-off guess is no longer
  walked like a right one for being third. The host corrects steps on the
  board and points on points. A setup or a table stored with the board _off_
  reads as _Points_; protocol 73. A square is drawn as one — a small board
  case with its number, a house at the start and a flag at the finish —
  rather than a bare number that read as a score, a seat's round shows `+3`
  beside _squares_ or its pawn standing still, and the wall fits a full table
  on the board at every shape: the seats under the podium in two columns
  sized to what is left, a team's seats two abreast.

- `[Game]` **A seat whose screen has gone shows a crossed-out signal instead
  of the word _away_.** The word took a row of its own in a full table's seat
  grid; the icon sits on the name's line, the name in muted ink, and both fade
  in and back out as the screen leaves and returns. Screen readers still hear
  the word.

- `[Shared]` **Every round of every game pays at most 100 points, and being
  right comes before being fast.** A sheet — black square, Petit Bac, the
  slate — is one round, its items sharing the hundred; a typed answer pays
  what a pick does, since a room plays one mode and the old ratio only made
  one game worth more than another. Where the clock pays, an answer keeps 90%
  of what it earned and the clock adds the last 10%, so speed only reverses
  two answers within ten points; with the speed bonus off the answer pays the
  whole hundred. The blind test pays 40 a half and 100 both, Challenge and
  the podiums 100, 67 and 33, Timeline and Matchsticks the same for none, one
  and two off. Atlas pays on a curve instead of in steps — a country full
  inside down to nothing 1 500 km from its border, a capital from 100 to
  1 000 km, a French city from 25 to 150 km — so a pin inside the country at
  25 seconds now beats one 400 km off at 2. _Le juste chiffre_ pays every
  guess by its own precision, not its place: 100 exact, 91 at 10% off, 37 at
  twice or half the truth, nothing from three times, its reveal line spanning
  a third to three times. On a track a pawn walks a case per 30 points, three
  at most, and the host's + and − move a score by 10. `PROTOCOL_VERSION` goes
  to 72.

- `[Game]` **A sheet comes down from anywhere on it, and the back gesture
  puts it away.** The menu and the console's settings beside a wall follow a
  thumb pulling down from their content, not only from the grabber — a press
  under the thumb is cancelled once the sheet moves, a slider or a field keeps
  its own drag, and a list scrolled down scrolls back first. Android's back
  gesture closes the sheet or popover instead of leaving the table. The
  console's settings now open in the same leaflet as the menu, so they rise
  and leave with a motion where they used to cut in and out
  (`@adrienlcp/react-aria` 0.7.0).

- `[Shared]` **A player's screen says the game is over on its last reveal**
  — _Game over, waiting for the results_ where _Ready_ and the count to the
  next round stood. The server marks that reveal (`round.isFinal`, on the rule
  it ends the game on), because a seat cannot tell on its own: a game ending
  on a pawn home or on a spent line-up offered _Ready_ for a round that never
  came. The console's ready marks read the same mark.

- `[Shared]` **A Petit Bac sheet pays half what it did: 10 for a word nobody
  else wrote, 5 for a shared one**, the paper game's own figures. At 20 and 10
  one six-category sheet paid up to 120 where a quiz question pays 20, and on
  the track walked a pawn twelve cases in a round, so a single letter decided
  an evening of several games.

- `[Game]` **Every duration on offer is one the game takes, and Atlas gets
  one.** Higher or lower offers 5, 10 and 20 seconds — it offered 30, 45 and 90
  against a 30-second cap, two of them refused and none shown chosen — and
  Atlas, which had a duration and no control for it, offers 15, 30 and 60. The
  wall's rules for an endless track say _at the end_ rather than _when you
  stop_.

- `[Game]` **Two settings that decided nothing are gone.** The blind test's
  difficulty is hidden under a films-only source rather than greyed with an
  explanation, and comes back with a charted one. The room volume is set in
  the menu alone: the Room tab's sound section only asks where the table hears
  the game, once a wall could take it over.

- `[Game]` **The estimate and higher-or-lower questions name what is
  measured** — a summit, a building, a river, a city, a country — on every
  question, since a name alone rarely tells a table what it is.

- `[Game]` **A shared link shows the shelf as it is now.** The preview image
  still showed five games on the old front door: it is redrawn from today's,
  every game's spine beside the wordmark, once per language — French pages
  share `og-fr.png`, so a French description no longer sits under English game
  names. The home description stops listing games (it had missed the last
  four) and says what an evening holds instead, and the image's alt text no
  longer describes a burnt-orange field the image lost a redesign ago.

- `[Game]` **A new board length moves the course rather than redrawing it.**
  From 10 to 40 or 100 squares and back, the squares both boards share slide
  to their new place round the stage, the finish travels to the new end, the
  added squares are set down a beat later and the dropped ones fade, while
  the stage moves to its new margins — on the console and on the wall alike.

- `[Game]` **A game's row in the line-up no longer says its setting twice.**
  Two quizzes on two subjects are called _Quiz · History_ and _Quiz ·
  Geography_, and the line under each now leaves the subject out and says
  the rest — the language and the time to answer. The same goes for every
  game a setting tells apart: a blind test on one decade, a map on one kind
  of place, a slate's count.

- `[Game]` **The whole board scrolls on every player's reveal.** Beside a
  wall, a player's screen showed seven squares round its pawn and nothing
  more; it now draws the whole course, swiped sideways and opened on the
  pawn, as it already did with no wall — the line saying who leads stays
  for a table with no wall to show it.

- `[Game]` **A check slides in and out rather than switching.** Ticking an
  answer among several slides its label aside and fades the check into the
  room it made; unticking fades the check first and closes the room after.

- `[Game]` **The menu leaves out what the screen already shows.** No QR code
  in any menu before the first round: the console and the wall show it on
  screen, and a player's waiting screen now does too, under the seats, to be
  passed along a row. Once the game runs, the console folds it to one row,
  _Invite_ and the code, under the room's volume and full screen, and a
  player's menu shows it open; a table playing aloud offers none. Points by
  hand leave the menu for the Players tab, where they already were. A wall
  narrower than a laptop keeps the square beside its code.

- `[Game]` **A strip with one answer slides its choice across.** The board's
  length, the round count, the answer mode and every other one-answer strip
  move the chosen piece to the new stamp instead of switching colours, and
  letting go of the only choice fades it out. A blind test's decades and film
  scores no longer print how many tracks are ready; a playlist or a search,
  whose preview the host asks for, still does.

- `[Game]` **A board is ten, forty or a hundred squares, and a long one
  stays tidy.** The Table tab's strip offers _None · 10 · 40 · 100_ — about
  three rounds, the usual ten and a marathon of twenty-five — in one row, two
  by two on a narrow screen; a board laid at 20, 60 or 80 keeps its length
  on the strip. Where a case is too narrow for _Départ_ or _Arrivée_, a house
  and a flag stand in for the words rather than spilling past the case, and
  a pawn too small to read as one — a crowd on a hundred-square board — is
  drawn as a dot in its colour, the count beside it unchanged.

- `[Shared]` **The menu says which day's version is running.** _Version du
  2 nov. 2026 · 03e30b8_ rather than the hash alone: the day is what a person
  reads, the hash still what proves a fix is live. Both are the deployment's,
  from `/api/health`'s new `committedAt`.

- `[Game]` **What a round adds to a screen comes up rather than cuts in.**
  A wall, a seat and a pairing page are laid down once, over the room, where
  the sweep used to be spent on a waiting line and the room cut in after it.
  At a reveal the player's hold, _Ready_ press and standings settle once the
  card has struck, and the wall's and console's standings and hold bar fade
  up beside it; the game a count opens and the inner clock's target come up
  with its first tick; a seat joining the lobby or a team is set down on it;
  and an answer sent, a half banked, a slate item the wall moves to, a stop
  called and the presses of a reveal or a final board fade in where the last
  thing stood. Each Petit Bac category put to the vote is a sheet laid down
  of its own; a pause and the wall's word that the host is away come up
  rather than cut in; and a game's end sets its pawn down first — the
  winner's on the final board, each player's own beside its place — with the
  name and the score rising under it and the standings after.

- `[Game]` **What the host's setup and the front door add comes up rather
  than cuts in.** A setting a choice reveals — the room for answering after a
  buzz, the teams' scoring, the board's rules, a blind test's decades or
  playlist, Petit Bac's list — rises as the choice brings it, and stands
  still when its page simply opens; a row added to a key, a list of labels,
  the challenge lines or the kept line-ups rises once, and so does a seat
  joining the Players tab, whose count is stamped on. The game tab's list
  slides back in from the side a round's page leaves by, a round planned
  before the table has echoed it fills in as it lands, and the bar offering to
  undo a round taken out comes up and goes out rather than vanishing. Error
  lines, the resume link, the invite page's not-found, a spinner and the
  reconnecting pill fade or rise in, and a spine, a lid's star and the menu
  ease their colours instead of snapping.

- `[Game]` **The front page's line-ups arrive the way the shelf does.** Each
  lid of _Your line-ups_ and _Ready-made line-ups_ slides in from the row's
  start one after the other as the page opens, like the spines below, where
  they used to stand in place under the page's own sweep. The first four
  take their turn and the rest land with the fourth, so a lid off screen never
  holds one on it back.

- `[Shared]` **A board runs to a hundred squares.** The strip offers _None ·
  20 · 40 · 60 · 80 · 100_, since a forty-round evening walks its leader some
  eighty squares and the longest track was forty; a long track closes into the
  loop round the whole stage, as it always could. A new track starts at forty. On a narrow
  panel the six tile three by two, and _None_ sits in the middle of its stamp
  like the numbers beside it.

- `[Game]` **The front page's masthead shares the menu's row.** From 60rem
  the wordmark and the code box start where the menu does, the box stopping a
  gutter short of it, instead of under an empty band the menu's height.

- `[Game]` **One word for a kept line-up: saved.** The home page's star said
  _favourite_ and the console said _kept_; both now say _saved_, the console's
  own heading.

- `[Game]` **Timeline is _Before & after_ in English**, so the shelf no longer
  carries a published card game's title; French keeps _Frise chronologique_.

- `[Game]` **The ready-made lids are one line shorter.** _Free-for-all_ no longer
  lists fifteen games the band already shows, and each caption stops
  repeating its games or its round count: the row goes from 261 to 223px.

- `[Game]` **Every answering screen fits a phone, for every game.** Sixteen
  games, every answer mode, the player's screen and the seated console, from
  320×568 to a phone lying down: the question, the answer and the send press
  sit in the screen and the page never scrolls. Lying down, the question takes
  one side and the answer the other; a hint, a note or the answered pawns go
  first, then sizes come down to the floor. Petit Bac's sheet and vote and the
  slate's tiles scroll inside their own card, the letter, the clock and _Stop_
  held outside it; the most-likely seats lay out in as many columns as the
  height allows, all 24 in view. With the on-screen keyboard up, the question,
  the field and the send press stay in view (`interactive-widget` and the
  visual viewport). Fixed on the way: the dark clock figure drawn in card ink
  on no card, the seated quiz's question printed over its field, the seated
  timeline's presses drawn over its events, the matchsticks' _Buzz_ at 0px
  lying down, the stamp row that moved the field when a half was banked.

- `[Game]` **The reveal says which round the next press opens.** On a
  line-up of several games, the console with no wall names the next round
  just above _Next round_ — its game's glyph and name, and its most telling
  setting: _Blind test · 70s_, _Atlas · Find a country_. The card the console
  shows beside a wall says it the same way, where it used to give a game ticked
  once by its name alone.

- `[Game]` **The front page shelves the games the host judges last, under
  their own heading.** Slate, Buzzer and Challenge no longer sit among the
  others as three bare boxes a ticked shelf seems to have forgotten: they come
  after every game nobody has to judge, under _Judged by the host_, and nothing
  moves when a box is ticked. The first press over the shelf now reads _Tick
  all but those the host judges_.
- `[Game]` **The reveal tells this round apart from the whole game, on every
  screen.** Two blocks, each under a ruled heading: _This round_ holds the
  answer, the seat's own result and the round's podium with round places, in
  filled pieces; _Overall standings_ holds rank, pawn, name and total, in ruled
  rows, with no round gain beside any of them. A player's reveal scrolls again:
  the hold and the Ready press sit right after the round, in the first screen,
  and never over a row of the standings. A player's final board is headed
  _Final standings_, and the rank sits next to the pawn on every board.
- `[Game]` **The quiz's reveal keeps its question.** The answer no longer
  replaces the question on the console, the wall and every player's screen:
  the question stays above it, quieter, and on the wall it gives way to two
  lines before the answer shrinks.
- `[Game]` **A player's screen says the round's place apart from the game's.**
  Under what the round paid, _1st this round_ names the order the round paid
  in — the fastest right answer, the closest pawn — and the game's standing
  reads _4th of 6 overall_, which used to sit there unlabelled and read as the
  round's. A round that paid nothing claims no place.
- `[Game]` **A screen reconnecting stands its controls down.** While the
  socket is away, the page dims and nothing on it can be pressed — a press
  then went nowhere and read as a broken button — and one line says
  _Reconnecting…_. The menu stays usable, and everything comes back with the
  connection.
- `[Game]` **The Atlas confirm box points cleanly at its pawn.** Its notch was
  a square half drawn over the box; it is now the box's own outline carried
  down to a point, its ledge following it, flipped the same way when the box
  sits under the pawn.

- `[Game]` **The timeline's arrows stand one above the other.** Each card
  keeps the row's width instead of sharing it with two arrows side by side,
  and five cards and the send press fit a 360 × 640 screen without scrolling.
- `[Game]` **Matchsticks says what a number pays.** Under _the biggest_ or
  _the smallest number_, one line says the best pays 30 and the next two 20
  and 10 — or, said aloud, that only the best counts — and that a number
  never starts with 0, so a near miss or a _007_ is no surprise at the reveal.
- `[Game]` **Petit Bac tells a famous person from a personality trait.**
  _Personnalité_ read both ways at the table: the category is now _Personne
  célèbre_, and _Trait de caractère_ / _Personality trait_ is one of its own.

- `[Game]` **The rounds to come can be reordered while one is played.** The
  host drags them, or moves one earlier or later, without waiting for the
  reveal; the round on screen keeps its game, and the next one is drawn off
  the new order when it ends.
- `[Game]` **The shelf folds under an evening's planned games.** Once several
  games are ticked, the twelve boxes sit behind "Change the games" with how
  many are ticked, so the games tab fits the panel instead of running to twice
  its height. A shelf a second tick was just made on stays open.
- `[Game]` **The way back to the planned games stays on screen.** A game's
  page in the panel keeps its back link pinned at the top while its settings
  scroll, so a long setup no longer ends with a scroll back up.
- `[Game]` **The blind test's preview no longer lists titles.** Checking a
  decade, a playlist or a search says how many tracks are ready and nothing
  more, so a host who plays has not seen the answers.
- `[Game]` **The planned games read as a list of rounds.** They carry a
  heading with the round count (_Les jeux prévus · 6 manches_, then _La suite ·
  manches 2 à 6_ once the game is under way), stand above the shelf once two
  games are ticked, and print each round's number in the game's colour band.
  The rounds drawn at random are one row of the list, _En premier_ is gone from
  the list and the shelf, the add row says it adds another go at a game, and a
  game's page moves it _Plus tôt_ or _Plus tard_, so dragging is no longer the
  only way to reorder.
- `[Game]` **The QR code scans from further.** A join or pairing square
  encodes its link in upper case, the QR's alphanumeric mode: 25 modules a
  side instead of 29, so each one is larger. The printed, copied and shared
  link stays as it was.
- `[Game]` **A timeline card is ordered by the card itself, beside numbered
  places.** The grip is gone: a finger or a mouse drags the whole card, the
  two arrows beside it still step it one place, and an arrow that leads
  nowhere is no longer drawn. A column of places, 1 to 5, stays put while a
  card travels, under one line saying that 1 is the earliest. The list now
  re-renders every row on each move, where a row it had cached could keep the
  arrows of the place it had left.
- `[Game]` **A round launched by hand counts in on its own.** When the host
  presses _Next round_, the console and the wall no longer put the last
  round's results back up beside the 3-2-1: the countdown stands alone, under
  the name of the game coming next on a line-up of several. A round the hold
  opens keeps the results, since the room is still reading them.
- `[Game]` **Scores print a hundred times smaller.** A right pick reads `+10`, a
  typed answer `+30`, where a single round could print
  `+12 000`. The board still counts in thousandths of a point, so two seats
  equal on screen are still ranked apart by the clock; only what a screen
  prints goes through `shownPoints`. The black square tier and the host's ±
  buttons say the same scale.

- `[Shared]` **The ids follow the names: `blacksquare` and `atlas`.** The game
  kinds, translation prefixes and URL slugs drop `guessnine` and `worldmap`;
  `PROTOCOL_VERSION` goes to 62. A setup, a line-up or a saved evening stored
  under an old id is read as the new one, and `/fr/guessnine` is sent on to
  `/fr/blacksquare`.

- `[Game]` **Guess nine is called _Case noire_ / _Black square_.** Its French
  name was an existing commercial app's, _Devineuf_, for the same kind of game.

- `[Server]` **Black square hides one film per franchise.** A grid of
  DreamWorks films held four _Shrek_; it now holds _Shrek_ and the next
  studio's films fill the freed cells — _Toy Story_ alone at Pixar, one
  _Godfather_ for Coppola, one _Ocean's_ for Soderbergh, one _Spider-Man_ at
  Marvel Studios. The franchise's own title is kept over a sequel more read
  than it, and a film not out yet — _Shrek 5_, _Toy Story 5_ — is never
  banked. The rule holds for books and albums too: one _Charlie_ for Roald
  Dahl, _Queen_ without _Queen II_. The James Cameron, Peter Jackson,
  Marcel Pagnol and Illumination themes are gone, their grids reaching
  obscure titles once each franchise counts once; 163 themes remain.

### Fixes

- `[Game]` **A page opens at its top.** Following a link from a page read to
  its foot — _Back to the games_ under the credits — opened the next page as
  far down; back and forward still return to where they were.
- `[Game]` **A blind test's source is saved as it is chosen, on every
  round of the line-up.** The round coming next kept a decade or a playlist
  as a draft that only opening the round sent, and going back to the games
  or reloading the console lost it. Every pick is now saved at once, a
  playlist id or a search once its field is left.
- `[Server]` **Next round and Ready no longer answer “Too late” as the round
  opens.** Once every seat is ready the next round opens on its own, and a
  host's Next round or a Ready landing in its countdown was refused as late;
  both are now taken as already done.

- `[Server]` **Black square hides one answer per thing, never its
  varieties.** Pulses held seven beans — red, white, black, mung, borlotti,
  adzuki, lima — as seven answers; they are now one _Haricots_ that every
  one of them finds, beside soya, peanut, clover, liquorice and tamarind.
  Seventy-four themes were swept the same way: one ham in cold meats where
  there were four, one coffee among hot drinks where espresso, cappuccino,
  latte and four more sat apart, one snake among reptiles, one doctor among
  hospital jobs where seven specialists stood, one antelope, one plum for
  mirabelle and greengage, one ski for its five disciplines, one hurricane
  for the typhoon and the cyclone. A variety is still found, as the answer
  it belongs to, and a test now refuses two answers opening on the same word
  unless the word is the theme's own — _Sauce soja_, _Sauce tomate_.

- `[Game]` **The front page arrives once, in its own lettering, on a real
  network.** When the app took over after the page had finished arriving — on
  staging, never on a local build — the whole page blanked and arrived a
  second time; it now lands where the served page stood, a piece the served
  page never showed (your own line-ups) arriving as new. The page also waits,
  under the board, up to 1.2s for its two faces, so the wordmark and the
  open button no longer change shape half a second in, and the app starts only
  once the page is laid, because its evaluation froze the arrival on a phone
  and the page appeared all at once. The install prompt is caught before the
  app starts, since Chromium fires it once.

- `[Game]` **A square wall keeps a full table's standings on screen.** With
  twenty-four seats, the last row of the overall standings ran past its
  column on a wall about as tall as it is wide; once the text is at its
  floor, the rows now give up their padding there too, as a narrow wall's
  already did.

- `[Game]` **A long name no longer squeezes the colour off the podium.** On
  a phone's Shades reveal, a twenty-letter name in first place left the
  seat's colour a sliver; the chip now keeps its shape and the name ends on
  an ellipsis instead. A matchstick slip on the podium is held whole the
  same way.

- `[Shared]` **A game comes back as late as the evening allows.** Playing
  again kept nothing of _Free-for-all_'s hand-written order: it redealt the
  forty entries at random, started on the game that had just ended, and
  brought black square or shades back two rounds later. A replay now plays
  the same order from its first row. Every order the app deals — a ready-made
  evening, one the host ticked, the rounds drawn past the last row — spaces
  each game by its share of the entries, counted from the rounds already
  played: a quiz holding twelve of forty entries comes back every three
  rounds, a blind test every five, a game holding two every twenty, where
  the old draw only kept the same game from coming twice in a row.

- `[Server]` **Every quiz question says what it is about.** All 13 010
  questions were read for a prompt that leans on a context the screen never
  shows — _the club_, _the series_, _l'édition de 2023_ — or on a moment it
  never names. 335 now name their club, sport, competition, book or series,
  or anchor their year (_Lequel de ces joueurs a porté le maillot des
  Girondins de Bordeaux dans les années 1940 ?_), and 52 that no wording
  could save — a namesake, a record broken since, a ranking that moved —
  are gone. A shortened answer takes decoys of its own shape, so the right
  one no longer stands out among the four.

- `[Shared]` **Black square never pays a true answer the deal left out.** A
  round grades a line against the four answers it dealt, so a true answer
  left out was a stranger to it: _Irlande_ typed beside a dealt _Islande_ was
  forgiven as a typo of it, and a true answer one letter from the black word
  cost the round. Every name of the theme the deal left out is now a rival of
  each cell and of the black word, and reads as a miss. Two nicknames the
  Wikidata bank gave two answers at once — _The Blues_ to Chelsea and
  Manchester City, _RU_ to Russia and the United Kingdom — name neither.

- `[Game]` **The floor changes hands in a fade.** A buzz taking the floor
  and a verdict handing it back cross-fade the question and the buzzer's
  pawn on the console, the wall and every player, where each swapped in one
  frame. A player's buzzer is live again from the first frame of its return.

- `[Game]` **A round is laid down as the countdown lands.** The count's last
  second lifts off its token, and the round's question, grid or buzzer is
  laid down in its place on the console, the wall and every player, in every
  game, where it used to cut in whole the frame after. A wrong buzz handing
  the round back deals nothing again.

- `[Game]` **Black square's grid fits what it deals.** Four answers lie as a
  diamond of square cells rather than tall slips in a frame cut for nine, a
  tier the round dealt none of leaves no empty band, and the wall's reveal
  draws its cards again instead of a sliver under the theme. The rules say
  what an obvious, a less known and a rare answer pay.

- `[Server]` **A timeline event that happened twice says which time it is.**
  _Paris Olympic Games_ fit 1900, 1924 and 2024 alike, and four presidents
  were elected twice: the card is now the Games opened on the Seine, and
  Mitterrand, Chirac, Obama and Macron are each elected _for the first time_.

- `[Game]` **With a phone's keyboard up, the field and its press stay on
  screen in Safari and in the browsers messaging apps open links in.** Those
  lay the keyboard over the page and pan what the screen shows down to the
  field; the page then shrank to the top of the screen, out from under the
  view, and the field left it — a black square's answer sat wholly above what
  the screen showed. The page now follows the view down, and the rules a short
  screen opens — the seated console's tab bar giving way, Petit Bac's smaller
  _Stop_ — read the height the screen shows rather than the window's.

- `[Game]` **A tab left open across a deploy no longer flashes _Something
  went wrong_ on its way to the new build.** The reload onto the new build
  already happened, but the import it cancelled read as a crash and put the
  error screen up for the instant before it: a stale import now waits for the
  reload and leaves the page as it is (`holdWhileReloading`).

- `[Game]` **The quiz's cinema subject is called _Film and TV_** — _Cinéma
  et télé_ in French — because a tenth of it is series, game shows and
  reality TV, which the subject's name used to hide.

- `[Game]` **A full table's names read whole in the console's lobby.** A chip
  a third of the roster wide cut a long name to its first five letters, two
  _Anne-_ reading as one seat: a name now wraps, hyphenated where the page's
  language allows, onto as many as three lines at a size the roster's width
  caps, and the stage's chips drop the ✕ the Players tab already carries.
  Twenty-four names of twenty letters read whole at every shape the layout
  suite measures, in a room speaking English too, where nothing breaks
  _Charlotte_ and a 1440×900 laptop cut _Anne-Charlotte Vi 22_ to two lines
  and an ellipsis — the suite now fails a name its clamp cuts. On a laptop the side column
  scrolls inside itself when it runs past the screen, where its last row slid
  under the launch press with nothing to scroll; the seat offer folds away once the
  host sits or the table is full, and the Room tab says the table is full
  rather than offering a seat the server would refuse.
- `[Game]` **A lobby's roster never ranks its seats, so every chip keeps its
  pawn and its name.** A table scored before its first round — on a track
  above all — printed each chip's rank, case and points in a chip a third of
  the roster wide, and the name, the one column allowed to shrink, went to
  nothing: twenty-four chips of figures on the console and the phone alike.
  The roster lists who has sat down, by name, whatever the scores say, as the
  teams' lobby already did.

- `[Game]` **The rest of the screens arrive and leave in one motion.** Filmed
  frame by frame, five cuts were left. Off the desk the console's tab bar now
  docks from its edge with the stage instead of standing alone before it, and
  a tab is laid down like a page while the one left fades over it; on the
  desk the tab left fades into the next instead of vanishing. The seat form
  fades over the lobby, and a room's loader over the room, where both cut
  out. The menu rises with every page, and on a room's screen waits for the
  room's first view; a board already up fades in with the screen it arrives
  on. A seat's first connection no longer flashes the menu saffron, and the
  console that closed the table goes home without first cutting to _The host
  closed the table_.

- `[Game]` **A table closing, a seat removed or a console taken over fades to
  its refusal.** The screen was cut away and _The host closed the table_ laid
  down in its place; it now goes the way a page change does, on a seat, a wall
  and the console alike, and a wall the host lets go goes back to offering a
  code with no refusal in between. Off the desk the tab bar steps aside for a
  round of four tiles, or for a keyboard, by sliding off its edge rather than
  vanishing, and the menu moves aside with it. _Close the table_ opens its
  warning in place where it cut in, and the console that closes no longer
  flashes its own refusal before going home.

- `[Game]` **A second name refused at the door keeps what was typed.** The
  form came back with the last name the device had used and no word of the
  refusal; it now shows the name refused, and why.

- `[Game]` **Opening a table is one motion again, not a cut.** The page being
  left now fades over the new one rather than under it, where it was never
  seen; the desk keeps its scrollbar gutter until the change has played,
  because a viewport changing under it made Chromium skip the transition; and
  the waiting console no longer mounts its page a second time when the room's
  first view lands. The panel then slides in whole from its edge with its
  tabs in it, the stage is laid down beside it, the menu rises with them, and
  the _Connecting…_ pill no longer flashes for the instant a first connection
  takes — it rises only on a connection that is slow, and fades out once back.

- `[Game]` **A Petit Bac word the table refuses shows as refused on its
  author's screen.** The vote showed the author _Yours_ and nothing else, so
  the word fell without them knowing; it is struck through now, and _Yours_
  turns red with a cross, both moving in as the refusals land and back out if
  they are taken back — a judge striking it included.

- `[Game]` **Black square's cells stay whole with a keyboard up.** Nine to a
  row beside the theme, a cell was narrower than three pips and lost the
  third; they stack now. A found answer longer than its cell ran through its
  top and bottom edges; it ends on an ellipsis at the last whole line instead.

- `[Game]` **A console held sideways keeps the round clear of the corner
  menu.** Higher or lower's question and clock, the colour game's clock and a
  typed field's banked line ran under it, and the estimate field ran out of
  its column.

- `[Shared]` **A ready-made line-up answers every game the way it opens.**
  Each entry took the mode the host last left its game on, so _Free-for-all_
  played its blind tests on typing for a host who once had — and on the buzzer
  for one who had, handing the console a verdict in the line-up that promises
  none. Loading one now files each of its games on its opening mode — four
  candidates for the blind test and the quiz — and every draw reads it back;
  the host's other settings for those games stay.

- `[Game]` **On a screen wider than the stage, the front page's foot reaches
  the screen's edges.** The band under _Open a table_ and the rows of lids
  stopped where the page's content did, leaving a cut on either side of a
  2560px screen; the page now spans the screen and keeps its content to the
  same width through its gutters.

- `[Game]` **The front page no longer jumps when it finishes loading.** The
  served page is written at build time and knew nothing of the device, so
  _Your line-ups_ and _Back to table_ arrived a second later and pushed
  everything down. A script ahead of the first paint now marks the page when
  line-ups or a host token are stored, and the page holds their place: the
  row's title and an empty lid's height, the link's line — kept when every
  table turns out closed. The row's arrows keep their place while the row
  fits instead of mounting once it is measured, and from 60rem the code box
  sits level with the wordmark and the menu instead of dropping to the
  wordmark's foot, at its measured distance from the menu from the first
  paint.

- `[Game]` **A game's settings open without a blank band over them.** The
  back strip's fill painted over the game tab's heading; on a page of that
  tab — a game's settings, adding one, the draw, the saved line-ups — the
  heading now gives way to the page, and slides back in with the list.

- `[Server]` **A room that outlives a deploy wakes on the settings that deploy
  added.** Storage hands a room back exactly as it was written, so a setting
  added since — the draw, the track's catch-up, a game's new option — came
  back missing rather than on its default. The settings and the games opened
  this evening are now read through the schemas on every wake, which replaces
  the blind test's own catch-up after the catalogue; whatever a later deploy
  refuses goes back to the defaults, with the room code and the refused paths
  in the log.

- `[Game]` **A phone held up as the wall seats a whole table of teams.** The
  lobby says how many seats it has no room to name, with a `+N` after the
  last name it shows, and every tray of a team cuts its names the same way.
  On a screen that small a tray is its colour, its name and how many sit at
  it, and the empty trays wait out of the way until the draw. Lying down, the
  card takes one side and the seats the other, where the seats and the four
  trays used to sit under the bottom row of the board. Four teams on the
  start no longer cover the word _Départ_.

- `[Game]` **A full table fits its track, its lobby and its standings.** A
  case crowded with pawns draws fewer of them beside its `+N` where it is
  narrow, so the start of the strip in hand no longer hangs a pawn off its
  edge, and on the wall's smallest cases the count shrinks with the case
  instead of spilling out of it. A wall held up as the room's screen no
  longer scrolls in the lobby: the seats past what it holds are cut whole, and
  the room code stays on one line. A pawn on case 100 no longer widens its row
  of the standings.

- `[Game]` **A wall on a small screen shows its whole board.** Upright, the
  final standings no longer spill up over their heading. Lying down — a phone
  as the room's screen — the reveal and the final board stand beside the
  standings as on a television: the reveal's standings were piled onto the
  header, and the final board traded them for a strip that scrolled sideways
  beside half a screen of nothing. Twenty-four seats fit in two columns at
  every size, a short screen giving up its header and the rows' padding first.

- `[Game]` **A screen is laid down once, not again at every reveal.** The
  player's screen swept itself in afresh at the reveal of nearly every round,
  under the answer's own strike, and a console on a wide screen did the same
  at every buzz. The arrival now plays when the page opens and stays played
  through the round.

- `[Game]` **The board's length is in plain sight again.** One strip on the
  Table tab, _Board: None · 20 · 30 · 40 squares_, replaces the switch that
  hid the length until it was turned on, and the lobby draws the track with
  every pawn on the start. A length stored off the strip joins it, selected. It stays
  _settled for this game_ once the game is under way.

- `[Shared]` **Petit Bac keeps the word being typed when time runs out.** A
  line is sent while it is typed rather than after a pause, and when the clock
  or a stop's grace runs out every sheet freezes and sends what it holds; the
  server closes the sheets half a second later, so that word reaches the vote.
- `[Shared]` **Matchsticks: a `+` gives up only its upright.** A press
  anywhere on a whole plus — its side arms included — lifts the upright and
  leaves a minus; the flat bar, which left a sign that is none, can no longer
  be lifted, by pointer, keyboard or a forged frame.
- `[Game]` **The map's reveal shows the region the table played in, and
  crosses the date line the short way.** A table that all landed in Europe
  sees Europe rather than half the world, a pawn in Brazil widens the view
  just enough to hold it, and a Pacific answer turns the world so Samoa sits
  beside New Zealand instead of a line running the width of the map. Each line
  is the great circle to the border point the score was measured to, curved
  as the map draws it, with its distance on the curve.
- `[Game]` **On a track, the standings' cases stand in one column.** A case
  under 10 and a score under 10 no longer pull the cell sideways: the figure
  keeps two figures' width and every score the board's widest.
- `[Game]` **The round's podium prints a distance whole, and the name gives
  way.** The first place's larger row cut _à 180 km_ to _à.._ on a phone and
  dropped it altogether on the console; a figure the round paid on — a
  distance, an estimate, the pairs an order swapped, a sheet's score — keeps
  its width now, and a long name ends on an ellipsis instead.
- `[Game]` **The console's map reveal keeps its height.** Beside a wall it was
  a 128px strip with the round's podium drawn under it, and it ran out of its
  card on an upright screen; with no wall it was a strip at 1080p, vanished at
  720p, and covered the podium on a phone. The map now keeps a floor — never
  flatter than the world, never past 42% of the stage — and what the table
  said gives way first, then the podium down to its winner on a short stage.
  Beside a wall the round's card grows for a map, down to the next round's
  press, which stays in view; a short map lays its zoom presses in a row.

### Internal

- **CI runs its checks side by side.** The one `validate` job that took
  twenty minutes is split into jobs that start together: the checks with no
  browser, Lighthouse alone, and six end-to-end shards, each with servers of
  its own — four over the layouts and journeys, and one per locale of
  `strip-rows`, now a test per locale. `validate` stays as the one check
  standing for all of them, which staging's deploy and `deploy-production.yaml`
  wait on. The fonts Chromium needs are kept in the Actions cache, since one
  job of eight meeting a crawling Ubuntu mirror held the run four minutes.

- **A push lands on staging; production is deployed by hand.** Every green
  push to `main` deploys `melee-staging` at `staging.melee.adrienlcp.com`, a
  Worker with Durable Objects of its own, so a fix is tried there without
  touching a room on a real table. `deploy-production.yaml` puts the commit
  staging runs — or any green commit of `main`, which is also the rollback —
  on `melee.adrienlcp.com`. Staging answers `Disallow: /` in `robots.txt`.
  See `docs/deploying.md`.

- `[Game]` **The menu's leaflet is its own chunk**, fetched on the first open
  and preloaded on hover or press: its slider, radio groups and invitation
  square were on every page closed. `/en` drops from 305 098 bytes of script
  to about 278 000, under the 300 000 budget it had been failing since the
  front page's own line-ups, holding every deploy behind it.

- **The script budget goes to 300 000 bytes.** The ready-made line-ups on the
  front page took `/en` to 295 457 against 295 000, which held the deploy of
  both them and the silent-clip retry. zod remains the lever left.

### Features

- `[Shared]` **Atlas plays the other way round: the map shows, the table
  names.** The world map is called _Atlas_, and a host can set it to _name_:
  a country is lit, or a dot put on a city or a capital, and everyone picks
  among four neighbouring names or types one, scored like the quiz — right or
  wrong, with the speed bonus on top. The places are ticked as a set, so one
  game can mix France and the world. The country is sent as a point inside it,
  never its name, and each screen fills it from its own outlines.

- `[Shared]` **A host who plays keeps the seat through a game they judge.**
  A round the console must judge — the bare buzzer, the challenge, the slate,
  a buzzer-moded quiz or blind test — is sat out by the host's seat rather than
  taking it: the console gets the answer and judges, says _you judge this
  round, you play again from the next_, and the seat plays the next round that
  needs no judge with its score intact. A line-up mixing the two used to leave
  the host a spectator for the rest of the game, points gone. A frame playing
  such a round from the console is refused `judging_round`, and a seated host
  sees the whole hand of challenge lines.

- `[Game]` **A host's line-ups and challenge lines travel as one file.**
  _Exporter_ under the saved line-ups downloads them with the host's own
  challenge lines; _Importer_ folds such a file in on another machine — a
  line-up of the same name replaced, the rest added after the ones already
  kept up to twenty, a line already written skipped — and says what it took.
  Nothing leaves the device but through the visitor's own hands, and an entry
  the build cannot read costs that entry alone.

- `[Game]` **Petit Bac is on the shelf**, the twelfth game — _Categories_ in
  English. A letter and three to ten categories go up, every screen fills its
  own sheet until the clock runs out or a full sheet calls stop, then the room
  votes category by category, _doesn't count_ on the others' rows, and a word
  nobody else wrote pays double. The wall shows the letter, each seat's filled
  lines and the vote as it falls; the console picks the categories from a bank
  or writes its own, can take a stop back until the vote moves on, and judges
  the refusals itself when it runs the room as judge; the reveal is every
  seat's sheet as one grid, a lone find told apart from a shared one. It has
  its front door at `/fr/petitbac` and `/en/petitbac`, and an _Aa_ on its spine.

- `[Shared]` **Team score, balanced or added up**, a room setting beside the
  teams — _Score des équipes_ in French. _Équilibré_, the default, pays a team
  the mean of what a round paid the seats it opened on, so a pair does not beat
  a lone player by being two; _Additionné_ pays the sum, as every team was paid
  until now. A team answering as one is paid that answer once under either.
  `PROTOCOL_VERSION` goes to 56.

- `[Shared]` **As many teams as the seats allow, minus one**, picked with a −
  and a +: four seats may play in three teams, a pair beside two alone. Under
  three seats, still no teams. A count the seats can no longer fill comes down
  when the first round opens.

- `[Server]` **Guess nine on capitals**, thirteen themes: the capitals of
  every continent, of six of its regions and of the countries bordering
  France, and the countries whose capital is not their largest city. The black
  word is the city a table takes for the capital — Zurich, Casablanca, New
  York, Istanbul, Rio. A second capital counts: La Paz finds Sucre.

- `[Shared]` **World capitals on the map**, a third _What to place_ —
  _Capitales du monde_ in French. The map names a capital, _Place Canberra_,
  and keeps whose it is off every screen until the reveal, which dots it and
  names the country. Within 100 km pays three, 300 km two, 1 000 km one, so
  Sydney for Canberra always costs a tier. The capitals are those of the
  countries the map already asks. `PROTOCOL_VERSION` goes to 55.

- `[Shared]` **Capitals in the quiz**, a twelfth chip — _Capitales_ in
  French. _What is the capital of Australia?_, with Sydney and Melbourne among
  the four: the country’s own big cities stand beside its capital, the
  nearest states’ capitals fill the rest. Every seat is right — La Paz for
  Bolivia — and a city-state is never asked. The capital questions the bank
  held under geography moved into it. `PROTOCOL_VERSION` goes to 54.

- `[Shared]` **Guess nine, team by team.** A room in teams can play it out
  loud: each round one team says its answers and somebody from another team
  holds the list on their screen — hidden behind one press so it can be held
  up — ticking what they hear, the black word asked twice before it ends the
  round. Every team guesses in turn and everyone keeps once before anyone
  keeps twice. `PROTOCOL_VERSION` goes to 51.

- `[Shared]` **Guess nine is on the shelf**, the eleventh game — _Devineuf_
  in French. A theme comes up and nine answers hide behind a 3 × 3 grid, the
  less obvious paying more; everyone fires answers from their own screen, as
  many as they like, and a hit lights its cell with the words they typed. One
  answer that sounds right is the black word: whoever lands on it loses the
  round. The room's screen counts what the table has found, never which, and
  the reveal turns the nine over with who found each. `PROTOCOL_VERSION` goes
  to 50.

- `[Shared]` **A challenge deals its own line.** Left empty, a challenge round
  opens on a line from a bank of 89 ready-made ones — _bring back something
  red_, _something that starts with P_ — one object each, found at home as at
  the office, read on every screen in its own language and never the same
  twice in an evening. The host sees it ahead in the field, deals another with
  the die beside it, or types their own, which wins. `PROTOCOL_VERSION` goes
  to 48.

- `[Shared]` **The evening is its planned games.** _Planned games_ lists one
  row per game of the evening, in the order it is played, each saying what it
  is set to — the decades, the subjects, the round's length — and dragged into
  another order as before; the rounds the count holds past them are drawn by
  chance, which a line under the list says (_14 more rounds, by chance_). A
  game taken out or skipped hands its place to the next planned one.

- `[Shared]` **Every evening is in order**, and `PROTOCOL_VERSION` goes to 46. The _In order_ switch is gone: an evening of several games is dealt
  round by round the moment it is made — every game at least once, never the
  same game twice in a row when it can help it — and _The rounds_ lists it,
  numbered, to drag into another order with a mouse, the keyboard or a finger.
  Changing the count, adding or taking out a game, or skipping a round deals
  the rounds it leaves again, and keeps the ones the host placed.
  `settings.runningOrder` is never `null` and the server fills it.

- `[Game]` **The evening is a list of rounds.** _Settings › The table_ lists
  every round of the evening — its game, what it is set to, and whether it is
  next, played, played once or how often — and says how many rounds are left
  to chance, or how many too many the count holds, with a press that raises
  it. Each round opens a page of its own with its settings, _Play next_ and
  _Take it out_; _Add a round_ opens the shelf as a page. _The round_ group is
  gone: setting a round no longer makes it the next one. The last round of an
  evening with nothing left to deal now ends on _See the results_.

- **An evening can have a judge**, and `PROTOCOL_VERSION` goes to 43. _A judge
  runs the room and doesn't play_, under _Animer › The evening_: the console
  then takes no seat under any game, and each game of the evening is played
  the way the judge last left it — a quiz on the buzzer, answers said aloud,
  comes back on the buzzer every time it is drawn. Without one, an evening
  still opens every game on its own mode, and no longer overwrites the mode a
  host remembered for a game with it.

- `[Game]` **Matchsticks is played on every screen.** Each player picks a
  match up and lays it on an empty place — with a finger, a pointer or the
  keyboard — sees the puzzle as the move leaves it, can put it back, and
  sends it once. A move the matches cannot make is refused on the spot. The
  reveal draws every player's move beside the answer, and tells each player
  whether theirs was right, the second or third best, or not it. The shelf
  now pitches both ways of playing: _One match moves. Find which._

- `[Server]` **A matchstick can be moved rather than said**, and
  `PROTOCOL_VERSION` goes to 41. Matchsticks gains a way of answering of its
  own, _Move the match_, and opens on it: every seat moves one stick of the
  puzzle at once, once, and the server judges it — a true equation, or the
  biggest (smallest) number, is 3 points; on a number the next best is 2 and
  the one after 1; and the clock adds to it. A move the sticks cannot make is
  refused and costs nothing. Nobody judges, so the host may play too. The
  buzzer stays for a table answering aloud.

- **The emoji rebus is an eleventh quiz subject**, and `PROTOCOL_VERSION`
  goes to 40. A film, a series, a song or a saying written in emojis —
  🧊🚢💔 for _Titanic_ — drawn large on the question card on every screen,
  with what to name under it (_Which film?_), and kept on the card turned
  over beside the answer. Each language has its own hand-written list, since
  a French table reads _poser un lapin_ where an English one reads _piece of
  cake_. Every emoji is from Unicode 12 with no flag, so an older phone draws
  the same rebus as a new one. Eleven subject chips tile six, four, two and
  one across, the last row running short.

- `[Game]` **Timeline, the tenth game, is on the shelf**, in a bronze box.
  Every player gets the five events as cards between _earliest_ and
  _latest_, dragged into place by their grip or stepped one place at a time
  by two arrows, and sends the order once. The room's screen deals the same
  cards with an empty slot where the year goes; the reveal strings them along
  a line, each year printed on its card, with every seat's pairs swapped
  beside its name, and each player reads their own order back with the
  years on it. The settings fold sets the time per round.

- `[Server]` **The timeline is served**, not yet shelved, and
  `PROTOCOL_VERSION` goes to 39. A round deals five dated events at least five
  years apart from a bank of 214 written in French and English — history,
  science, games, sport, film, music — and every seat sends them back in the
  order it thinks they happened, once. The years stay on the console until the
  reveal. All five right pays 3 points, one pair the wrong way round 2, two
  pairs 1, and the clock adds to it. Its screens are the next session's.

- **Flags are a tenth quiz subject**, and `PROTOCOL_VERSION` goes to 38. The
  flag is printed on the question card on every screen, large on the one the
  room reads, and stays on the card turned over beside the country at the
  reveal; the credits name `flag-icons`. A flag question names the
  file to show — under a name taken from the drawing, never the country — and
  asks whose it is, with three flags a table mixes up as the wrong answers:
  Romania beside Chad, Ireland beside Ivory Coast. 229 countries and
  territories, 77 of them kept by _well known only_; a typed answer takes
  _UK_, _Holland_ or _RDC_ as well as the name on the map.

- `[Game]` **Matchsticks, the ninth game, is on the shelf.** The puzzle is
  drawn in matches on every screen, each empty place a faint groove, with what
  the move must do said above it; the first to buzz points at a stick while
  the puzzle stays up, the host judges against every answer, and the reveal
  draws the match travelling into its new place. The settings choose which
  puzzles are dealt and how long each stays up.

- `[Server]` **Matchsticks are served**, not yet shelved, and
  `PROTOCOL_VERSION` goes to 37. A round deals a false equation in
  seven-segment sticks that one moved stick makes true, or a number one stick
  makes the biggest or the smallest it can be — dealt and solved by the server,
  so there is no bank to run out and no puzzle without an answer. The host is
  sent every move that answers it and judges the first to buzz; players and the
  wall are sent the sticks, and the move only at the reveal.

- `[Shared]` **An evening ticks variants, not only games**, and
  `PROTOCOL_VERSION` goes to 36. A blind test on the charts and one on film
  scores are two entries of the same evening, each drawn round by round on its
  own settings: _Add a variant_ at the head of the round's settings copies the
  game being set, the fold then changes the copy, and the same row picks which
  entry the next round is on. Each entry is named from what tells it apart —
  _Blind test · Film scores_ — on the console, the wall and every player's
  screen. The draw prefers another game before another entry of the same one.

- `[Shared]` **Inner clock, the eighth game**, and `PROTOCOL_VERSION` goes to 35. The wall says _count to 42 seconds in your head_, a countdown, a start —
  and then nothing on any screen moves: no clock, no bar, no name appearing as
  someone stops. Each player presses once; the server stamps the press and pays
  its gap to the target, 3 points on the dot falling to nothing a quarter of
  the count away, early or late alike. The reveal ranks everyone by the gap:
  the time they stopped at, how far off, and what it paid. The count is drawn
  between 20 and 60 seconds for every round; the host can type another or draw
  again beside the press that opens it.

- `[Game]` **The Christmas party is the game night**, _Grande soirée_ in
  French: the same quiz, blind test, buzzer, world map and challenges in three
  teams, under a name that holds any time of year.

- `[Game]` **A touch screen can run the evening on its own.** _Cet écran est
  celui de la salle_, in the host's menu, turns the console into the room's
  screen for good on that machine: the stage the wall draws, every answer
  folded until the host shows it, one press bottom right for what the room is
  waiting on, and everything else — the setup, the hold, ending the game,
  removing a player, taking a seat, closing the table — in _Animer_, a drawer
  from the side, or from the bottom on a narrow screen.

- `[Shared]` **The map can ask for French cities**, and `PROTOCOL_VERSION`
  goes to 34. _À placer_ in the round's settings switches the world map to a
  map of France and a bank of 137 towns — every prefecture but Paris' inner
  ring, and the ports and resorts a table knows — priced to the city itself:
  under 25 km three points, under 75 km two, under 150 km one. The city is
  named from the first frame and dotted only at the reveal.

- `[Shared]` **Teams can play with no phone at all**, and `PROTOCOL_VERSION`
  goes to 33. _Aloud_ is a fifth way of making teams: they are named on the
  console, nobody joins, the wall shows the question and the host taps the
  teams that had it — the title and the artist apart in a blind test — through
  `host.awardTeams`, which pays and reveals, and corrects on the reveal. A
  challenge's podium pays the teams themselves. The map, the reflex race and
  the slate are greyed in the line-up under it, and a phone that scans the
  room is told the table plays aloud.

### Improvements

- `[Game]` **The front door shows its two doors side by side.** The host's
  _Open a table_ sits under the wordmark, printed on the board beside a
  one-line promise, and the code box faces it across the row; on a narrow
  screen the code comes first. _Back to table K7PX_ names the table it
  reopens and is a full-size target, the shelf says that a spine opens a
  table, the press keeps its label while the table opens, the menu no longer
  floats over the shelf on a scroll, and a long game name or the press's
  label wraps at a large text size instead of running off the screen. The
  buzzer's spine is a deeper red, no longer the coral of the _go_ press.

- `[Game]` **The menu keeps what a round needs, the console's panel the rest.**
  The ways to put the table on another screen — pairing a screen by its code,
  the game or the QR code in a new tab, handing the table over — are all in the
  Room tab's _Room's screen_ now, and the recovery code is under _This screen_:
  both are set up between rounds, and they made the host's menu the longest in
  the product. Points by hand are in both: still folded in the menu for a
  narrow console mid-round, and listed under the roster in the Players tab once
  the game runs, where a desk already has them beside the stage. The refused
  console says where the recovery code now is.

- `[Game]` **The console's panel moves instead of jumping.** Folding it,
  unfolding it or sending it to the other side slides the panel and the stage
  to where they now stand, and every case of the board track travels to its
  new place round the stage rather than the track being redrawn. Under reduced
  motion, or in a browser without view transitions, the change is immediate as
  before.

- `[Game]` **Teams and the running order move too.** At the reveal, a team
  that changed places slides from its old tray to its new one, like the seats'
  board; a round dragged in the running order slides into its place instead of
  jumping there, and one dropped by a finger stays where it was left rather
  than stepping back while the table catches up. A seat back at the table has
  its pawn stamped on under _Next_. All of it stands still under reduced
  motion.

- `[Game]` **Small things answer as they change.** Ticking a game's box
  presses its tick on, and the boxes left out fade back into the row rather
  than switching; copying the code or the link stamps its check; the menu's
  leaflet slides away rather than vanishing; and the line saying somebody sat
  down fades out instead of disappearing. All of it stands still under reduced
  motion.

- `[Game]` **The standings move at the reveal.** Once the round's card has
  struck, every seat that changed places slides from its old row to its new
  one, so the room sees who passed whom; on a player's screen, what the round
  paid is set down on its token a beat after the card. Both stand still under
  reduced motion.

- `[Game]` **The map zooms smoothly and the panel's tabs fade in.** A zoom
  button or a wheel notch glides to its view rather than jumping, while a
  finger or a pinch still follows the hand exactly; switching tab in the
  console's panel fades the new one in. Both stand still under reduced motion.

- `[Game]` **The console's panel tidies its edges.** Moving the panel to the
  other side waits at its foot, named, rather than beside the tabs; the time
  before the next round is set from the Room tab alone, no longer under the
  reveal; and the tabs have room to breathe.

- `[Game]` **The host is told when they judge.** _Host judges_ sits under
  every judged answer mode and on the boxes of the Buzzer, the slate and the
  challenge, judged however they are answered. Where the console holds no
  seat, the Players tab now says why in every case — a judge, teams answering
  aloud, a judged mode, a judged game — where the three games judged in their
  only mode used to say nothing.

- `[Game]` **Home opens a table and shows the games.** The game checkboxes are
  gone, since the lobby already asks what the table plays: _Open a table_ sits
  under the code box, and each game's spine on the shelf links to its own page.

- `[Game]` **Fewer sentences that say what the screen already shows.** Gone:
  the line under _Open a table_ and under _Play right away_, the one under
  _Become the room's screen_, the adult questions' hint, the line a seat
  watching a duel read under _A vs B_, and the hint under _Nothing else to
  draw_ and _Nothing left to chance_. Shortened: the game picker's prompt, the
  challenge line and the inner clock's target (no more _shown large on the
  wall_), the slate's labels hint, its answer key's hint and the saved-sheet
  line. The search hint stays, because it says the query leaves for Deezer.

- `[Game]` **The front door offers one way back, and only to the host.** The
  four _Resume_ pills under the code box are gone — a player who types the
  code again lands on the seat it already holds, so they said nothing the
  field did not. _Resume K7PX_ now sits beside _Open a table_, for the last
  table this device opened and only while it is still open. The code box
  loses its _The host has it in front of them_ hint.

- `[Game]` **An evening plays its quiz on four choices**, and every game of an
  evening the way it opens, whatever the console remembered from a game run
  alone with a judge: the buzzer mode needs somebody who sees the answer, and
  an evening has nobody set aside for it. The host can still switch a round's
  mode in _Animer_; the next game of the evening goes back to its own.

- `[Game]` **The room screen's header stays clear of the menu on a phone**: a
  duel's two names are cut short rather than widening the header under _Menu_.

- `[Game]` **The lobby picks games by ticking them, and splits the teams
  beside the draw.** The _Several games_ switch is gone: the shelf is always
  ticks — one game is a room playing it, several are the evening — and
  switching game is ticking the new one and taking the old one out. A table
  drawing its teams chooses how many next to _Draw the teams_; until the host
  picks or deals, the count follows the headcount (two teams up to seven
  players, three up to eleven, four beyond), and a new count after a deal
  deals again.

- `[Game]` **The front door reads in one pass.** Side by side, the lid with
  its two doors stays in view while the shelf scrolls; the shelf is two
  shelves, _An evening, ready to play_ and _Or one game_, every box squared
  to the same width; and the two folded doors under it are spelled out under
  _Another screen in the room?_ — putting the game on the TV, and showing the
  QR code on a screen of its own — each saying in a sentence what it does.

- `[Game]` **The games of the evening tell in from out at a glance.** A ticked
  box keeps its paper, its ring and a tick that was never drawn before; the
  others sit back on the socket with their band faded. Ten lids lay out in
  two rows of five, and a long name hyphenates inside its lid instead of
  running out of it.

- `[Game]` **The lobby says what its presses do.** _Draw the teams_ says how
  many players it needs instead of doing nothing; a seat's chip moves it with
  a labelled _Team_ press instead of a squeezed glyph; _Who plays the round_
  reads _Everyone_, _One team_, _One player_ and _One on one_, each with a
  sentence; and _Several games_ reads _Several games in a row_.

- `[Game]` **A player waiting in the lobby sees the game and the table, not
  the invitation.** The code and the QR code stay one press away in the menu.

- `[Server]` **A team scores the sum of its seats, not their mean.** Under a
  mean a teammate's wrong answer lowered the team's result; now every right
  answer only adds. A team answering as one — a turn, a challenge's podium —
  is still paid that answer once, not once per seat.

- `[Game]` **A reader in English no longer downloads French.** The French
  dictionary is a chunk of its own, fetched before the first frame of a French
  page and before a switch to French paints: 15.95 kB gzipped off every English
  page, and the script budget back to 260 000 bytes.

- `[Game]` **A 4K wall draws the 1080p stage at twice the size.** Past a short
  side of 1080px the root size grows with the screen, so a 4K panel at 100%
  scaling no longer floats 1080p's ceilings in the middle of the wall. The
  no-scroll spec opens the wall itself on its lobby, a round, a team's turn,
  the map and the final board up to 3840×2160 and 2160×3840, and on a tablet
  hung upright the wall's lobby sets the code and its square side by side
  instead of pushing the third team under the fold.

### Fixes

- `[Game]` **A laptop's reveal no longer scrolls on a long quiz question.**
  Beside the board, the question and its note are held to three lines each,
  so the answer card no longer grows with how a face wraps them.
- `[Game]` **Full screen can be left from the menu.** Once the page was
  full screen, Chromium reported the display as full screen too and the menu
  hid the press, leaving Escape the only way out.

- `[Game]` **Back from a game's settings lands on that game.** Leaving a page
  of the planned games brings its row into view and focuses it, where the list
  used to keep the page's scroll — a quiz's subjects left it a screen past the
  row, or at the top.

- `[Game]` **The board's rules read in the dark.** Under the board switch on
  the Table tab, the recess took the board's socket, night blue in the dark
  palette under the panel's paper inks; it is the paper's own well now.
- `[Shared]` **A line-up opens on a round count the strip offers.** Four
  rounds a game made nine games thirty-six, drawn as an extra stamp that
  vanished once another count was pressed; it now opens on the nearest of
  5, 10, 20, 30 and 40.
- `[Game]` **Between two rounds a player's screen counts in, full size.** The
  next round's countdown was a small token beside the last reveal, and read as
  no countdown at all; it now takes the screen as the first round's does, under
  the lid of the game it opens on when a line-up plays several. The reveal's
  hold ends where the countdown begins.

- `[Game]` **The back-at-the-table press keeps its words.** It read _I'm back at
  the table_, then _Ready_ once pressed, which read as two different buttons;
  it now says the first throughout and shows a tick while it is on.

- `[Game]` **A line-up's lobby says what comes after the first game**, on a
  player's screen and on the wall: _Then: Reflex · Quiz_, in the planned order,
  under the first game's pitch. Every game's lid now wears its own colour,
  where six fell back to grey.

- `[Game]` **Enter on a game's spine opens a table on it**, as a click does,
  instead of loading the game's own page on the way, and focus stays on the
  spine while the table opens. A refused room code is announced to a screen
  reader as it appears.

- `[Game]` A saved line-up entry kept as its game alone — what the console
  writes once its settings no longer read — is read back rather than dropped,
  which emptied the line-up on the next load.

- `[Game]` In a team room a seat's header, its place and its reveal speak for
  its team — the team's score, the team's place, the teams ranked — where they
  showed the seat's own.
- `[Game]` A long payout, `+14 000`, stays inside its disc.
- `[Game]` The wall no longer offers _Mettre le son_ to an evening of games
  that make no sound.
- `[Game]` A sheet on a phone and the console's side drawer no longer keep
  clear of the board track they cover: the setup gains 80px of width at 390.
- `[Game]` The countdown strip stacks in a narrow box instead of wrapping to
  two segments over one.

- `[Game]` **A text field shows its caret in the dark palette**, where the
  board's cream ink was drawn on the field's cream paper, and its edge
  thickens while it is being typed in, which a tap never showed.

- `[Game]` **The room screen's presses no longer cover the page under them**:
  the strip keeps room for the line saying why the press refuses, and the
  page scrolls under the board's own ground rather than into the buttons.

- `[Game]` **A long game name on the shelf no longer runs into its
  tagline.** _Grande soirée_, _Frise chronologique_, _Game night_ and three
  others spilled under the line beside them between a tablet and a laptop
  width; a name too long for its spine now breaks over two balanced lines.

- **A reload on the reveal no longer draws the next round a second time**
  when the evening holds two variants of one game. Each round now carries
  the line-up entry it was opened from (`round.lineUpAt`), so a console
  coming back to a reveal whose next round is already chosen — drawn, or
  picked by the host — leaves it alone, where it could only compare games
  before and two blind tests looked the same.

### Internal

- `[Shared]` **Petit Bac is served**, and `PROTOCOL_VERSION` goes to 58. A
  `petitbac` round draws a letter no round of the room has played since the
  last cycle and three to ten categories, and every seat writes its own sheet
  until the clock runs out or a full sheet calls stop, which closes everyone's
  five seconds later. The room then votes category by category: a row falls on
  a strict majority of the seats that did not write it, or on the judge's word
  under `hasJudge`, and an accepted answer pays 2 points alone and 1 shared,
  off-the-letter and blank lines nothing. No seat, console or wall reads
  another seat's word before its category is voted. A stop is refused unless
  every line is a word of two letters or more on the letter, and the console's
  `host.cancelStop` takes one back until the vote moves past its first
  category — the sheets reopen on the time left and the caller may not stop
  again that round. Reachable by a settings frame only until it has screens.
- `[Shared]` **Guess nine is served**, and `PROTOCOL_VERSION` goes to 49. A
  `guessnine` round deals a theme from the bank and takes typed lines until a
  seat holds all nine, lands on the black word or the clock runs out; each line
  is matched whole against the nine and the black word in both languages, a
  cell pays its tier (1, 2 or 3 points by obscurity) with no speed bonus, and
  the black word voids the sheet. A seat is sent its own cells, the room a
  count, the console the grid unless it holds a seat. Reachable by a settings
  frame only until it has screens.
- **Page views are counted under `melee`**, the analytics site id that took
  Taverla's history; the tracker sent `taverla` until now.
- `[Shared]` **A room can hold the order of its rounds**, and
  `PROTOCOL_VERSION` goes to 45. `settings.runningOrder` lists the entry each
  round plays, or a round left to chance, and the draw follows it; it stays
  `null`, and every evening drawn, until the console offers the switch.

### Breaking Changes

- `[Shared]` **No more _A screen per team_**, and `PROTOCOL_VERSION` goes to 47. It made each joining screen a team named after it — every player for
  themselves with a colour on the board — so a table that shares a screen
  joins under the team's name and plays without teams. A setup remembered on it
  opens without teams; the rest of it is kept.

- `[Shared]` **Every round is everyone's, and a duel is asked for one round at
  a time**, and `PROTOCOL_VERSION` goes to 42. The _Who plays the round_ choice
  is gone from the lobby and the reveal: no more rounds one team plays while
  the others watch, nor one player answering for a team. _As a duel_, beside
  _Next round_, sets one player of a team against one of another for
  that round alone, the room watching. `isDuel` on `host.nextRound` replaces
  `playStyle`, `round.duel` replaces `round.turn`, and `wall.answer` is gone.

- `[Shared]` **A set can be played solo or in duels**, and `PROTOCOL_VERSION`
  goes to 32. `playStyle` (`together`, `byTeam`, `solo`, `duel`) replaces
  `byTeam` on `host.startRound` and `host.nextRound`, and `round.turn` names
  the seats on turn. Solo: one seat answers for its team, the next one set
  after set. Duel: two seats of two teams head to head, every seat duelling
  before any duels twice. The console offers the four under _Comment jouer_,
  the badge names the seat or the pair, and a watching phone is told whose
  turn it is and that its own will come. A team-kind strip too narrow for two
  columns now falls to one, as it said it would.

- `[Shared]` **The board ranks, and helps the last team**, and
  `PROTOCOL_VERSION` goes to 31. A track's `strategy` can be `rank`: the
  round's best team moves 3 cases, the second 2, the third 1, ties sharing the
  better place. `catchUp` gives a team alone in last place one case more on a
  round it scores, under either strategy. Both are set beside the track's
  length in the lobby and locked past it.

- `[Shared]` **The board: teams race on a track**, and `PROTOCOL_VERSION` goes
  to 29. `settings.board` lays a track of 10–60 cases in the lobby, and every
  team carries `board: { case, move }`: as a round settles the server walks
  each pawn a case per whole `POINT` its team was paid (`onePointOneCase` in
  `@melee/core/board/`, one replaceable strategy), shows the move from the
  reveal, and ends the evening on the reveal a pawn reaches the last case. A
  team's `host.adjustScore` walks its pawn too. _Christmas party_ opens on a
  30-case track.

- `[Shared]` **Taverla is now Melee** — _Mêlée_ on screen, `melee` in code:
  the packages are `@melee/*`, the storage keys `melee:*`, and the game is
  served from `melee.adrienlcp.com` by a Worker named `melee`. The old address
  answered every path with a 301 to the same path on the new one. Nothing a
  browser remembered carries over: the new domain is another origin, so its
  storage starts empty and a remembered name, volume or seat is asked again
  once. Rooms open at the deploy close with it.
  **Superseded**: there is no redirect. Taverla is served from its own address,
  from the last commit before the rename, until Melee is validated; its Worker
  is then deleted, and `apps/server/former-host/` is gone.

- `[Shared]` **A ninth quiz subject, Citations / Quotes**, and `PROTOCOL_VERSION`
  goes to 24. The prompt is a line a table recognises — from a film, a series,
  a video game, an ad or a real person — followed by what to name (_Quel film ?_,
  _Qui l’a dit ?_, _Quelle marque ?_), and a table that ticks the chip alone
  plays a _where is that line from?_ round in either answer mode. 457 French
  lines, quoted as a French table says them, and 548 English ones, written by
  hand, each checked against Wikiquote or a citable source, in
  `apps/server/scripts/quotes-*.json`; the bank goes to 12 458 rows. Text
  only — no audio extract.

- `[Shared]` **Every setting can be changed while a round is under way, and
  lands on the next one**, and `PROTOCOL_VERSION` goes to 23. The answer mode
  and the round duration are stamped on the round as it opens and travel as
  `round.answerMode` and `round.durationMs`; the round on screen is scored,
  timed and drawn from that copy, so the console no longer greys them out. Only
  the game itself still waits for the gap between two rounds. A seated host who
  switches to the buzzer mid-round keeps the seat until the next round opens.

- `[Server]` **The game is served by one Cloudflare Worker, with a Durable
  Object per room, and deploys from CI.** A push to `main` that passes lint,
  tests and the journeys ships with `wrangler deploy`, to
  `taverla.adrienlcp.workers.dev`. A room keeps its state across a deploy and
  across a `wrangler dev` reload, and nothing sleeps between two evenings.
  Render, `render.yaml`, the Dockerfile, the bundled Node server and
  `SERVE_GAME_FROM` are gone; `/api/health`'s `build` reads `GIT_COMMIT`, and
  room creation is limited to 10 a minute per address by the platform's
  binding. `pnpm dev` runs the Worker on 3100, and the socket suites keep a
  Node app of their own in `infrastructure/node/`.

- `[Shared]` **Le Fake is off the shelf.** The game, its `/lefake` front door,
  its lobby card and its strings are gone, and with it the `voting` phase, the
  `lefake.submit` and `lefake.vote` frames and the `lie_is_the_answer` and
  `cannot_vote_for_own_lie` codes. A console whose remembered setup still names
  it drops that entry on the next read and keeps every other game's.

- `[Shared]` **The slate's key is revealed on purpose, and can be prepared
  before the evening**, and `PROTOCOL_VERSION` goes to 21. `host.revealItemKey`
  puts one closed item's key up: the wall draws it big and every sheet reads it
  from `round.content.revealedKeys`, `null` on an open item or a key held back.
  `host.startRound` carries an optional `slateKeys`, the key the host typed in
  the lobby — kept for the tab alone, in `sessionStorage` under
  `taverla:slate-keys`, never in the settings, which reach every player. It
  survives a reload and a new room in the same tab and goes when the tab
  closes; a `slateKeys` an earlier build left in `taverla:host-setup` is
  dropped the next time the console reads it.

- `[Shared]` **A latecomer's slate no longer calls a collected item blank**,
  and `PROTOCOL_VERSION` goes to 20: every line of `yourSheet` carries
  `closedBeforeYou`, `true` on an item that closed before the reader held a
  seat, so the sheet says it was collected before they arrived instead of
  _Left blank_.

- `[Shared]` **The console counts every item**, and `PROTOCOL_VERSION` goes to
  19: the slate's host arm carries `filledCounts`, how many sheets have
  something on each item — a count, never an answer — so the host sees an item
  is ready to close.

- `[Shared]` **The slate marks an item while the rest are still being
  written**, and `PROTOCOL_VERSION` goes to 18. `RoomPhase` loses
  `correcting`: the slate writes and marks inside `playing`, and each item
  carries `open`, `closed` or `marked` on `round.content.itemStates`. A new host
  frame, `host.closeItem`, locks one item on every sheet and puts its grouped
  answers on the wall while the others stay writable; `host.collectSheets` now
  closes whatever is still open; `host.reveal` waits until nothing is. Each item
  is stamped with the seats held when it closed, so a player arriving mid-sheet
  still writes every open item and is marked on those alone. No frame carries an
  answer to an item still open, the wall's included.

  Items can be **labelled** — `🔴`, `B`, `Glass 3` — through
  `settings.game.labels`: public, edited in any phase, up to 12 characters, and
  refused when two positions would read the same, a bare number included.
  Numbers stay the default.

- `[Shared]` **The slate is served**, and `PROTOCOL_VERSION` goes to 17: a
  sixth game where everyone fills a numbered sheet in private and the host marks
  it item by item on the wall. It was asked for as a chip tasting and is kept
  because it is any tasting, any quiz on paper. `RoomPhase` gains
  `correcting` — the sheets collected, the scores still moving — which is what
  an older tab would fail to parse.

  One player frame, `slate.write`, saves one line as an upsert, and five host
  frames run the sheet: `host.addItem`, `host.setItemKey`,
  `host.collectSheets`, `host.showItem` and `host.judgeGroup`. The last is its
  own rather than `host.judge` taught an item index: it names every player who
  wrote the same thing, pays on the spot, and can be taken back, so a verdict
  changed on an earlier item moves the board at once. Answers are grouped by the
  shared normalisation and nothing more — no typo tolerance, since a near miss
  is the host's call.

  **Nobody's answers reach anybody else, the host screen included, until the
  collection** — the host screen is the wall, so it holds counts. The host's
  answer key reaches no player frame at all. The round's roster is stamped at
  collection rather than when the writing opens, so a friend arriving at the
  fifth cup gets a sheet. It is in `gameKinds` and not yet on the shelf: its
  screens are the next session.

- `[Shared]` **A room can ask for cinema, and for video games**, and
  `PROTOCOL_VERSION` goes to 16. `arts` was not a subject, it was the
  leftovers — films, television, animation, video games, music, books, comics,
  celebrities and OpenQuizzDB's adult rubric forced in on top — and at 4 960 of
  10 186 rows it was the one chip whose name did not say what ticking it would
  give. `cinema` and `videogames` are split off it, which makes eight
  categories. The version moves because `questionPromptSchema.category` travels
  all the way to a player, so a tab left open across a redeploy would meet a
  `z.enum` value it cannot parse.

  **Splitting a subject is five fold tables to rewrite, not questions to find**:
  every row already carried the rubric it arrived under. `creator` is the one
  that did not move, and it is the hard case: the relation says _who made a
  thing_ and never _what kind of thing_, so one sentence shape asks about
  Chandler Bing, Solid Snake and the Sistine Madonna, and reading the prompt for
  a medium files two of those three wrong. `director` and `developer` each ask
  after one kind of work and nothing else, which is what lets them carry a
  category.

  The windfall is **Mintaka's `movies` and `videogames`**, both banked for the
  first time — they had been left out on the written grounds that they _would
  deepen the two subjects that need nothing_, a reason that was `arts` being fat
  and that retires for exactly two of its four unused categories. **They yield
  very differently for the same 2 500 raw rows, and the gap is French Wikipedia
  traffic rather than the fold**: 619 banked for `movies` against 287 for
  `videogames`, a studio being read about far less than a film. The bank goes
  10 186 → **11 097**, leaving `cinema` at 1 361 French rows and 704 English,
  `videogames` at 808 and 1 006, and `arts` at 1 253 and 740; every corpus floor
  still clears. `developer` is 56% of the French half of `videogames`, so what
  deepens it is a second source rather than a wider fold.

  **Refused, measured rather than assumed**: `music` (84 French rows against 431
  English, and music already has a game) and `books` (109 English against 366
  French). Mintaka holds 2 500 raw rows of each, so neither is foreclosed.

  A chip is also the **draw's odds dial**, because a category is drawn before a
  question: screen subjects go from one round in six to three in eight, and
  history, geography and science from three in six to three in eight. The
  console's fold gives the subject strip **900px**, so eight labels have an
  882px budget the old ones overran by 78 — and keeping both long labels while
  cutting only _Cinéma et séries_ came to **883, over by a single pixel**. So
  `cinema` reads **Cinéma** and `everyday` reads **Quotidien**, picked on what
  the short form costs rather than on what it saves, and the container query
  stays at 55rem. See
  `docs/plans/24-the-chip-that-says-what-it-gives.md`.

- `[Shared]` **A press in the reflex race is called a press**, and
  `PROTOCOL_VERSION` goes to 15. A tap is what a thumb does to glass, and this
  room has never been only phones — the pass that took the device out of the
  prose left it standing in the identifiers, which is where a name outlives a
  comment. The round's reflex content carries `presses` rather than `taps`, and
  with it go `ReflexPress`, `ReflexPressRecord`, `registerReflexPress`,
  `everyoneHasPressed`, `PRESS_WINDOW_MS` and `ReactionMoment.pressedAt`. The
  version moves because that field is read straight off the snapshot by every
  screen in the room, so a tab left open across a redeploy would find
  `content.taps` undefined and throw on the first heat.

  The screens moved with it: the console's stage button is `.press`, the
  player's line is `reflex.pressed`, and `ReflexStage`'s `onTap` is `onBuzz` —
  which is what the player's twin has called the same callback since it was
  written. The e2e specs hold `screen` where they held `phone`, the word the
  product already uses for whatever a player brought.

- `[Shared]` **A host can hold the questions to what the room has heard of**,
  and `PROTOCOL_VERSION` goes to 14. `wellKnownOnly` joins `QuestionDrawSettings`
  beside `allowsAdultContent`, so it reaches the quiz and Le Fake at once — both
  draw from the same bank, and the rating is the bank's rather than a game's. A
  third multiplicative filter on `drawQuestion`'s eligible set is the whole of
  the server side; off by default, so a room that says nothing plays all 8 355
  rows.

  It is a **switch and not a level picker**, which is the measurement stage 21
  spent a session on: the draw takes a category before it takes a question, so a
  level is only as good as the category it thins most, and thirds of the French
  bank leave _difficile_ ten geography questions. One threshold behaves where
  three bands do not. The word is the blind test's — `difficulty` at the
  protocol root already means `wellKnown | mixed | obscure` — so the quiz's own
  arm is `wellKnownOnly` rather than a second `difficulty`, and it reads the
  same in both halves of the bank even though the two sources decide
  `isWellKnown` their own way. It is not on `reshapesRound`, so it moves
  mid-game and lands on the next round, the same as the blind test's
  difficulty. See
  `docs/plans/21-well-known-questions.md`

- `[Shared]` A blind test can be filled from **film composers**, and
  `PROTOCOL_VERSION` goes to 13. `TrackSource` gains `{ kind: 'film' }` and
  `TrackIdentity` gains `film`, which is `null` on every other arm and is what
  the round asks for wherever it is set — a score cue is called
  `Cornfield Chase`, and what a room shouts is _Interstellar_. The source is
  drawn from a table of **49 composers resolved to Deezer ids by hand**, never
  from the soundtrack charts: those are a chart of _songs used in films_, whose
  top twenty is _Shallow_ and _Eye of the Tiger_, and every one of them is
  already playable under `chart` and `decade`. A track enters the pool only when
  a composer on the table is credited and the release names a film, so the
  category cannot be caught out on its second round. It is also the first arm to
  overrule a room setting: it pins its own popularity floor at 200 000, and the
  difficulty strip is ruled and says why. See
  [`docs/game-catalogue.md`](docs/game-catalogue.md)

- `[Shared]` A blind test can be filled **by decade**, and `PROTOCOL_VERSION`
  goes to 12 — so a tab left open across the deploy reloads rather than meeting
  a source it cannot read. `TrackSource` gains
  `{ kind: 'decade', decades }`, and an empty list means every decade the way an
  empty `genreIds` already means every genre. It is an arm rather than a preset
  wearing the `playlist` one because a decade is six words the room already
  says: _which_ playlists each costs is a Deezer fact, and Deezer facts live in
  `deezer-client.ts`. See [`docs/game-catalogue.md`](docs/game-catalogue.md)

### Features

- `[Game]` **A team evening ends on an individual podium too**: under the
  winning team, the wall and every player's screen stand the best three seats
  on their steps (`SeatPodium`), ranked by seat score as the scoreboard ranks
  them — a tie shares its step, and a seat on nought never climbs one.

- `[Game]` **The host lays the board in the lobby**: a _Plateau_ strip under
  the teams (_Sans · 20 · 30 · 40 cases_), shown only while the seats are
  dealt into teams. Splitting the room into teams lays a 30-case track, and
  taking the teams away lifts it; the evening's summary says _plateau de 30
  cases_.

- `[Game]` **A player's screen carries its own stretch of the track** at
  the reveal: seven cases centred on the team's pawn, ringed in its colour,
  the other teams' pawns where they fall, and _Case 14 sur 30_ over it with
  what the round walked. The strip fades where the track runs on and stops
  square on the start and the finish.

- `[Game]` **The host corrects the board at the reveal**: under each team's
  head the standings read what the round walked its pawn and the case it
  stands on (_+2 · Case 14 sur 30_), with a − and a + that walk it a case
  through `host.adjustScore`. A console too narrow for the standings offers
  the same rows behind _Corriger les cases_; the wall reads them with no press.

- `[Game]` **The wall draws the board's track** round the stage, from the
  first round on: up the left side from the start, across the top and down the
  right side to a checkered finish, its rows sized from the screen's aspect so
  a wall lying down and one standing up draw the same U. One pawn per team,
  walking a case at a time from where it stood at the reveal. An upright
  screen reveals a board of teams under the answer instead of beside it, and a
  team's tray widens with the head it carries, where both had cut every team's
  name short.

- `[Game]` **World map, on the shelf.** A sixth game: a country comes up —
  _Place la France_ — and everyone puts a pawn on a world map they pinch and
  pan, a tap to place it, a drag or another tap to move it, and _Je le pose
  ici_ perched over the pawn to send it, with _Annuler_ beside it. One code
  path on a phone, a mouse and the touch wall; the atlas loads with the round,
  never with the join page. Inside the country pays three, under 500 km of its
  border two, under 1 500 km one, and the clock adds up to as much again. The
  reveal names the country, inks it, frames it with every pawn and draws each
  pawn's line to the border with its distance; the console's list and a
  phone's board read _à 1 331 km_, nearest first. _Christmas party_ now opens
  quiz, blind test, buzzer and world map over sixteen rounds, and the
  console's game picker lays six lids out as two rows of three, or one row
  when they fit.

- `[Game]` **Play right away.** Every game a host can play in — the blind
  test, the quiz and the reflex race — has a second door beside _Open a
  table_: one press opens the table, seats whoever pressed under the name the
  device remembers (or asks for one in place, Enter included), applies their
  setup for that game and starts the first round, with no lobby on the way. A
  setup remembered on the buzzer opens on four choices instead, because a
  judge cannot take the seat. The table stays open: an _Invite_ piece on the
  seated host's four tiles opens the code and the square in a popover over the
  running round, and anyone who joins is announced for a few seconds in the
  console's header line, in place of the round and the score, and plays from
  the next round. The buzzer and the slate offer no
  such door and say why in one line. A spine on the home shelf now opens its
  box's lid with both doors on it, and an empty lobby's launch is _Play right
  away_ until somebody else sits down; stacked, the lobby puts the game and
  the launch above the empty sockets.

- `[Shared]` **The board counts in thousands, and the clock pays by the
  millisecond.** A point is now `POINT` = 1 000: a right pick is 1 000, a typed
  pair 3 000, and the speed bonus still falls linearly from as much again to
  nothing — but three players right inside the same second are now three
  different scores, the first one highest. Every score on screen is formatted
  for the locale (`12 450`).
- `[Shared]` **A blind test opens on four candidates and an eight-second
  reveal, with twenty seconds to guess**, and the clip goes on playing under
  the reveal: the console's audio alternates between two elements, so the
  next clip loads silently while the last one still sounds.
- `[Shared]` **The countdown is inside the hold.** The next round opens a
  countdown before the hold ends and starts its clip when it does, so an
  eight-second hold is eight seconds from the answer to the next note, and
  every player's screen keeps the reveal up with the 3-2-1 beside its groove.

- `[Server]` **Taverla lives at `taverla.adrienlcp.com`.** The Worker declares
  the custom domain in `wrangler.jsonc` and turns `workers.dev` off; the
  canonical link, Open Graph tags, sitemap and `llms.txt` name the new host,
  and the analytics tracker loads from `analytics.adrienlcp.com`. A room's
  screens (`/host`, `/invite`, `/pair`, `/play`, `/wall`) are served `noindex`
  by `_headers` rather than `Disallow`ed in `robots.txt`, so a crawler can read
  that they are not to be indexed.

- `[Game]` **The board-game shelf, first pieces: a new shell and a choice
  screen that never scrolls.** Every screen now stands on a matte printed
  board — pale sky by day, slate blue by evening — in Bricolage Grotesque and
  Atkinson Hyperlegible Next, both self-hosted; Archivo is gone, and so is the
  phase painting the whole field, which now inks a `--phase-ink` for the score
  track still to come. Controls are die-cut pieces with a chipboard edge. A
  player's choice round is held to the viewport: one line of chrome (round,
  pawn and score, the menu as an icon), the clock draining along the question
  card, and four answer tiles in four inks with a shape each, sized from their
  own length and the screen's ratio — four rows upright, two by two when wide,
  beside the question lying down. `e2e/choice-fits.spec.ts` holds it at sixteen
  viewports against the bank's worst rows, with nothing under 14px. The rest of
  the screens inherit the new ground and faces and are redrawn next.

- `[Game]` **The player's buzzer is a piece from the box, and never
  scrolls.** It is held to the viewport like the choice round, under the same
  line of chrome: a thick coral token that sinks under the thumb, beneath the
  question printed on a paper card — beside it lying down. A dead buzzer is the
  empty socket it sits in. The floor stands its holder's pawn where the buzzer
  was, with the clock on a paper token. The reflex race's buzzer waits paper
  side up and turns coral on the flip, a player's time is printed on a card,
  and a false start is a die-cut piece in the danger ink.

- `[Game]` **The rest of a player's screens are pieces of the box too.** The
  round's chrome line replaces the old header and scoreline on every phase —
  the table's code and the seat's name in the lobby and on the final board —
  so it never moves between screens. The lobby is the chosen game's lid,
  banded in its spine colour (the recess it will sit in while the table
  decides), the invitation, and the table's seats with a socket per pawn still
  in the box. The typed round prints its question on the paper card with the
  sand along its top. The reveal turns that card over to print the answer, a
  cover mounted on it; what the round paid is struck on a green token, or an
  empty socket for nothing, beside the player's place; and the room's board is
  a chip per player, filled for a right answer. The final board stands the
  player's own pawn beside their place. Waits — the host away, a seat that
  arrived mid-round, between two rounds — are a paper card lying face up, the
  nickname form sits on the box's lid, and a text field is a paper slot.

- `[Game]` **The console is in the box too, and nothing frames a heading any
  more.** The console's reveal prints the answer on its card with nothing above
  it, and the reflex time on a player's screen is the number alone: the
  _C'était_, _La réponse était_ and _C'est pris_ lines are read before the
  heading by a screen reader and shown to nobody, as every player screen's
  already were. `DESIGN.md` now describes the box rather than the title cards.

- `[Server]` **356 more French questions, 96 of them science**, from Vikidia rows
  the wiki wrote with three candidates. Each takes a fourth written by hand
  against its own row, in `vikidia-fourth-decoys.json`, and ten keep their
  refusal because _Oui_, _Non_ and a third are all there is. French science
  goes 339 → 435, history 513 → 598, arts 1 253 → 1 339, and the bank reaches
  11 453. Writing them surfaced four rows the source had wrong — Cadoudal
  fighting in Alsace, 10 November 1799 dated 18 brumaire, a decoy that restates
  why Mars is red, the Neolithic offered as a wrong answer to _since the
  Prehistory_ — repaired or dropped in `question-repairs.json`.

- `[Game]` **The slate's screens name their items and mark them one at a
  time.** A _Names on the items_ fold in the lobby, and beside the answer key
  once the sheets are open, gives each item a label; a box left empty keeps its
  number, and a label another item already shows is refused on the spot. Every
  tile, field, wall and sheet line draws the label. The console's sheets view
  is a board of every item — outlined while open with `3/4 written`, solid ink
  and a padlock once collected, faded once marked — where one press collects an
  item and puts it on the wall while the rest are still written. The wall steps
  between collected items, then collects the rest, then shows the scores; _Back
  to the sheets_ and _Back to marking_ move between the two. A player's
  collected tile is hatched, padlocked and refused; the item on the wall rides
  above their sheet as a band with their answer and its verdict, and takes the
  whole screen once nothing is left to write.

- `[Game]` **The slate is on the shelf**, sixth and last: _L'Ardoise_ in
  French. The host sets how many things there are to guess (1 to 60), every
  player gets a grid of numbered tiles that is both the way to a number and how
  much of the sheet is done, and tapping one opens a single large field for it.
  Lines save as they are written and survive a reload; a friend arriving
  mid-sheet gets one. The console shows _Julie 12/26_ and never a word, with the
  answer key folded away and one more number a press away. Once the sheets are
  collected the wall marks one number at a time: the key behind a tap, every
  distinct answer with who wrote it, one toggle each, and the standings moving
  with every press — back as well as forward. The marking wears the field a
  judged buzz does.

- `[Game]` **A press now answers back.** Taking the floor is one firm 100 ms thud
  on the screen that took it; losing the race is two shorter knocks (45–65–45)
  on every screen that entered it and was beaten — the false start a reflex
  round charges for included, because a lockout has exactly one cause there. The
  30 ms acknowledgement a press already had is unchanged, and the three now sit
  together in `infrastructure/browser.ts`: what tells a thumb which one it is
  holding is the contrast between them, never the length of any one.

  It is the one thing about a buzz a screen cannot show in advance — the race is
  decided in the fifty milliseconds after the thumb lands, on a machine that is
  not this one — so it is answered in the channel the press was made in. A
  screen that never pressed is told nothing: eight of them knocking at once is
  the noise the product already refuses to make with sound, and a phone
  face-down on a table is audible. A seated console gets the same, because the
  rule is the capability and never the role.

  Keyed on the stamp the server kept for the press, the way the buzz cue is, so
  a roster change landing the whole view again under a held floor knocks
  nothing. And read from the page rather than from the screen that took the
  press: **a reflex heat ends on its last tap**, so the snapshot carrying a slow
  player's own reaction is already the reveal and the buzzer they pressed is
  gone — which is exactly the player the answer was for. Absent on every iOS
  Safari in the room, and silently so, which is why nothing is built on top of
  it.

- `[Game]` **The console honks when a buzz takes the floor.** Two square
  oscillators a perfect fifth apart — 294 and 441 Hz — through a 2.4 kHz lowpass
  and a 200 ms envelope, synthesised in `presentation/audio/buzz-cue.ts` because
  the repository holds no audio asset and a board buzzer was not worth the first
  one. Its amplitude is the machine's own volume times 0.3, so a console muted in
  the menu plays nothing rather than playing quietly, and it is armed by the same
  press that blesses the clip's element — both permissions are granted only
  inside a gesture, and neither can be asked for afterwards.

  It is keyed on the buzz's `atServerTime` and nothing else, which is what keeps
  it to one honk per press: the `buzzed` snapshot is re-delivered on every roster
  change, every settings frame and every reconnection, and `expiresAt` is
  rewritten when a host comes back. **Nothing sounds on the reflex race's flip**
  and nothing can — each device flips against its own estimate of `flipsAt`, so a
  honk arriving on one machine's schedule would score the devices slightly ahead
  of it as having gone early. That silence is structural rather than remembered:
  the race is the one game that never reaches `buzzed`.

- `[Server]` **French science holds an evening of its own at last, and all four
  thin subjects are past 300.** Vikidia is the bank's fifth source and the only
  open French-native one with any science in it — the French encyclopedia
  written for eight-to-thirteens, CC BY-SA 3.0, 265 quiz pages read out of
  namespace 104 in seven requests. French science goes from **170 rows to 339**,
  geography to 685, history to 516 and sport to 390. The corpus floor in
  `question-bank.test.ts` carried an exception for science since Mintaka landed;
  it is gone, and the graded difficulty picker the stage exists to unblock is
  buildable over every French subject rather than three of them. Bank: 10 186.

  **566 rows banked out of 765 ingested, and the ratio is the entry's point.**
  The census flagged **373 of them** — 194 dropped, 135 marked choice-only, 44
  repaired — where Mintaka's census flagged 52 rows in 1 194. A wiki written by
  children for children fails in a way none of the four earlier sources did: **a
  quiz page is read top to bottom, so its rows use pronouns**, and _Où est-elle
  née ?_ names nobody once a room is dealt one row on its own. That is about a
  hundred and sixty rows. Eighteen per cent of what survived parsing is
  choice-only — a panda's tail in centimetres is a question only beside its own
  four candidates — against seven rows in 1 194 for Mintaka. And there is
  falsehood, as Mintaka had: the lynx's Latin genus printed as a _wrong_ answer,
  seven Koopalings banked as eight, a red fox litter capped below two of its own
  decoys, Vivaldi dead in June.

  **The unbound pronouns were dropped rather than repaired outside the four thin
  subjects.** Rewriting a hundred and sixty French sentences to rescue questions
  about a children's book series is writing questions rather than ingesting
  them, and they sit in `arts`, which holds 2 510 French rows and needed none of
  them. Inside science, geography, history and sport the subject was put back by
  hand — 44 repairs, each re-read against its row, and every answer correction
  verified individually because those are the only ones that can pay a player
  for a wrong answer.

  Four rules carry the parsing, each measured. **A template is content**:
  `{{unité|-63|°C}}` deleted leaves _la température moyenne sur Mars est à peu
  près de…_ with three empty candidates, so ten templates are unwrapped to what
  they print and **a row still holding one is refused** — a sentence with a hole
  in it is worse than a row the bank does not have. **The `type` marker lies**,
  appearing as `()`, `types="()"`, `{}` and `"{}"` over the same single-answer
  shape and over fill-in-the-blanks too, so counting the `+` lines is the only
  rule that holds. **The page title is the whole of the subject signal** —
  Vikidia's own categories say `Quiz` on 561 rows out of 827 — so `QUIZ_SUBJECTS`
  maps all 180 pages by hand, and the ten about the wiki itself map to nothing.
  **Redirects are followed before the rating and locally**: _Animaux_ redirects
  to _Animal_ and scores three hundred readers on its own, which would have
  rated the source's largest science block as one nobody has heard of — and
  following them inside `frenchViewsOfTitles` would have moved every row the
  other four sources already banked. Left on the table: **401 rows carrying only
  three candidates**, 101 of them science, because the bank asks for exactly
  three decoys and inventing a fourth is writing the question. See
  `docs/plans/22-thin-french-subjects.md`

- `[Server]` **Three of the four thin French subjects now hold an evening of
  their own.** Mintaka is the bank's fourth source and its second built on
  Wikidata: 20 000 crowdsourced questions translated into eight languages, CC BY
  4.0. French history goes from **64 rows to 499**, geography from 156 to 640
  and sport from 123 to 355 — past the 300 the English half sits at, which is
  what makes the graded difficulty picker buildable for the quiz at last. Three
  bands over French history now deal a hundred and seventy questions each where
  they would have dealt twenty-one. **Science does not move**: Mintaka has none
  at all, and it is what the stage's second source exists for.

  It is the first source that ships **no wrong answers**, so the three decoys
  are found rather than spread. `wikidata-kinds.ts` asks Wikidata what kind of
  thing each answer is — discipline, then trade, then class — and the decoys are
  drawn from the entities filed under the same one, nearest in how much French
  Wikipedia traffic they take. That is the reading `questionSchema` already
  demanded and the bank had never had to satisfy: _1789 is not a plausible wrong
  answer to which river runs through Paris_, and three other rivers are.

  Four rules carry the quality, each measured rather than chosen. **Four of the
  nine question shapes** are kept — `comparative` prints its own candidates in
  the prompt, `difference` accepts more answers than it records, `multihop` is
  where the corpus's staleness collects. **Questions naming the present go**,
  because the corpus is fixed at October 2021 and a screen saying _l'actuel plus
  jeune gouverneur_ is wrong out loud in front of the room. **The answer must
  have a French Wikipedia article people read**, which is also the American
  filter no word list could be: the French translation of _Rebels d'Ole Miss_
  names no league, and a French room's traffic has never opened it. **No answer
  comes up more than five times in a subject**, against 34 rows answering _New
  York_ and 31 answering _Roosevelt_ upstream.

  Of the 20 000 rows, 1 151 are banked — 1 194 read, 45 dropped by the census
  below and 2 recovered by the decoy rung. The build reports 20 unwinnable and
  68 repeated prompts across the whole bank, which now holds **9 620
  questions**.
  See `docs/plans/22-thin-french-subjects.md`

- `[Game]` **The front door offers the rooms this device can walk back into.**
  Closing the console's tab lost nothing — the room outlives its host by ten
  minutes and a single connected player keeps it alive indefinitely, the token
  in `taverla:host-tokens` always wins a claim, and the seat in `taverla:seats`
  survives a locked screen. What was missing was the lock to put the key in:
  `hostPathFor` had exactly one caller and it was reached only after a `POST`
  that minted a _new_ room. `HeldRooms` is that lock. It is offered **to the
  device holding the key** and to nobody else, which is what lets the console's
  door stay URL-only — a public list of open rooms would hand a stranger not a
  seat but the console, and it stays refused. Every candidate is resolved
  through `GET /api/rooms/:code` before it is offered and a confirmed absence is
  pruned from the store, so the morning after a party the list repeats nothing.
  A lookup that merely _fails_ is not a refusal and the room is still offered.
  It sits **under** the two doors rather than over them, because it arrives once
  the server has answered and above them it moved the button a thumb aims at by
  221px.

- `[Game]` **A shelf card opens the table.** Pressing a game on the front door
  led to that game's own page, whose only content was a second press: nothing on
  it feeds the request, which carries the game the card names and the locale the
  URL holds. The card is a button now — it acts rather than going anywhere — and
  it carries the two states a link had no room for. The pressed painting stays
  for as long as the room is opening, with a spinner beside the name rather than
  over it, and a refusal is stamped under the card that earned it rather than at
  the end of a list a phone reads five cards of. `useCreateRoom` became one
  state instead of a boolean beside an error, because six doors now share it and
  only the pressed one may spin — which is also what closes the second press,
  with no card disabled to say so. The game's own page is untouched: it is one
  of the fourteen prerendered documents, and the arrival a search result or a
  shared link makes

- `[Server]` **`/sitemap.xml`**, built from the prerender manifest the routes are
  already registered from. The home page was the only thing linking to the five
  game pages and its cards stopped linking anywhere, so ten of the fourteen
  documents would have been reachable by URL alone. `robots.txt` keeps its own
  prose and gains the one line that needs an absolute URL; both read the origin
  off the request and honour `x-forwarded-proto`, because Render terminates TLS
  in front of the process and a sitemap listing `http://` lists URLs that
  redirect

- `[Shared]` **The reveal says how long it has.** The hold before the next round
  opens itself was a server-side `setTimeout` that reached no screen, so a room
  reading a question's note had no idea whether it had two seconds or twenty. At
  eight seconds that went unnoticed; at twenty-five — a value the host can pick
  now — it is a table wondering whether the screen is stuck. `RoundView` gains
  `advancesAt`, a server deadline rather than a remaining duration, and the bar
  the round already drains counts it: on the phone in the slot the round's own
  clock uses, on the console across the full width of the reveal stage.

  It is **absent whenever nothing is counting** — a host who advances by hand,
  or a host whose screen has gone and the round is frozen — because a bar that
  never empties is worse than none, which is the rule the round's clock already
  followed. The deadline is stamped where the hold _starts_ rather than beside
  the timer that serves it: every path to a reveal broadcasts before arming, so
  a number computed next to the `setTimeout` would have reached the room one
  frame late. `armAutoAdvance` reads the stamp instead of the setting, which is
  also what stops a settings change mid-reveal quietly handing the room a fresh
  full wait. Changing the hold itself does restart it, from the change — the
  number just picked is the wait the host expects to watch. `PROTOCOL_VERSION`
  is unmoved: an older client ignores the field.

- `[Game]` **The way into a room is on every screen now, not only on the one
  running it.** The QR code was the console's and nobody else's, and a console
  is allowed to be a phone — so the invitation could end up in one hand and no
  other, which is the evening where nobody else can read the code. It moves to
  the shell: the **player's lobby carries it in full**, code, square and address,
  between the pitch and the roster; the **menu carries it everywhere else**, on
  every screen at every phase, behind the popover no thumb aiming at the game
  can hit; the player's header line becomes **selectable**, the way the
  console's own code already was; and `finished` gets its badge back, because
  the final board is precisely when somebody says _on en refait une, j'appelle
  Marc_. The badge also stops moving: it holds the end of its line whether or
  not a round index is there to push it, where `space-between` had been handing
  a lone child the start.

- `[Game]` **`/invite/:roomCode` is the invitation on a screen with nothing else
  on it**, for the machine wired to the projector — which is rarely the machine
  hosting. It opens **no socket and holds no seat**: the code comes from the
  address bar and the address from this origin, so it draws before anything is
  asked of the server, and the existence check that follows only ever takes the
  invitation _down_ — an unreachable server says nothing about a code, and
  blanking a wall on a dropped request is the same fault wearing a different
  hat. Three doors reach it, and the difference between them is what makes the
  third safe: the URL alone, the console's menu (**a new tab**, because a plain
  navigation off that screen closes the host socket and the server cannot tell
  that from a closed tab), and a folded code field on the home. That field
  **grants nothing** — no seat, no console, no token, no frame — which is the
  whole difference between it and the one this repository refuses on the same
  page. It is folded and last rather than a third field beside the two real
  doors: a fork every visitor reads past, for a job almost none of them have.

- `[Game]` **Every page a crawler reaches now has a URL per language.** The
  seven indexable pages live under `/fr` and `/en`; the rooms deliberately do not,
  because nobody indexes an evening and a locale segment would lengthen the two
  things a room travels by — what the QR code encodes and what somebody reads
  out across the table. `/` and every path from before this stage negotiate and
  redirect, so a link already shared still resolves and `hreflang="x-default"`
  has something to point at. The locale a URL names wins over what the device
  remembers and over what its browser asks for, and is remembered — a room
  reached from a link shared in the other language would otherwise come back in
  the reader's own on the first reload, since a room's URL names none.
  Switching language in the menu navigates on a page that names one and stays
  put in a room, where leaving the path would drop the socket and hand the seat
  back. This is half of stage 19; the served
  documents, their heads and the prerender are the other half

- `[Game]` **The page now paints before the JavaScript runs, in the language its
  URL names.** The build renders the seven indexable pages in both languages and
  writes **fourteen documents**, each carrying its own `lang`, `title`,
  `description`, self-referencing `canonical`, reciprocal `hreflang` with an
  `x-default` on `/`, and a full `og:` set down to a localized `og:image:alt`.
  Until now every one of those URLs was answered by one English `index.html`
  with an empty `#root`: an unfurl bot, which runs no JavaScript at all, read
  the English head whatever the link said, and a phone on a party's Wi-Fi looked
  at an empty field for as long as the bundle took — **83% of the largest paint
  was render delay**, not network. The tab after an in-app navigation follows
  too, and follows a language change with it.

  Three things are worth knowing about the shape. The document list is read off
  `shelvedGames` and `LOCALES`, never written down — this stage's own plan said
  six pages and twelve documents and was already wrong by two, because `reflex`
  had reached the shelf since. The server registers **one route per URL** from a
  manifest the build writes, rather than leaning on a directory index, and says
  so out loud when the manifest is missing, because falling through in silence
  is exactly the bug being fixed here. And the head copy lives in
  `presentation/head/document-head.ts` rather than the dictionary — the
  exception `.claude/rules/i18n.md` already carved for the document head, kept
  rather than widened: the home screen says _Taverla_ and _The tavern is open._,
  and neither is a search result. See
  stage 19

- `[Game]` **A phone waiting on the room is told what it is waiting on.** Four
  facts the server was already sending reached no screen a player holds: who
  else is at the table and whose screen has gone, how long the floor lasts when
  somebody else took it, how much of a reflex heat is still out there, and that
  the innkeeper has stepped away while the room is still in the lobby. The lobby
  draws the roster unranked — nobody has scored, so there is no rank and no
  score column to draw — the buzz window is the same `FloorClock` the player
  holding the floor already saw, counting down where the host set a limit and up
  where they judge it themselves, and the heat's tally is drawn on the one of
  that game's three screens belonging to a thumb already down. Nothing moved on
  the wire. **The running scoreboard mid-round was deliberately dropped**: a
  player mid-round is racing a clock, the standings are what they read after it,
  and the persistent strip already says _2nd of 6_ at every phase.

- `[Game]` **A phone now knows what the round did to the room, not only to
  itself.** The big screen is often somebody else's — across the room, angled
  away, or in the hand of a host who has taken a seat — and a player who could
  not see it finished a round knowing whether _they_ scored and nothing more.
  The reveal carries the room's round as **one list**: one row per player,
  ranked by where the round left them, with what they said under their own name
  and what it paid beside it, your own row stamped. The room's screen draws
  those as two blocks side by side because it is read across four metres;
  folding them into one list is what the same two facts cost on a screen read at
  forty centimetres, and it is why this is not the console at 414px. The cover
  art lands with it, at the one moment in the loop when nobody is racing. The
  round number and the round count join the chrome beside the room code, on
  every phase. Nothing moved on the wire: every field was already in
  `PlayerRoomView` and arriving on every snapshot, so there is no protocol
  change and no version bump. Three things went the other way to pay for it —
  the payout is a step smaller now that the row under it says the same number,
  the line naming the player above is gone because the board says it by name for
  everybody, and a board with nothing to say draws nothing at all

- **The screen stays awake for as long as the game does.** A phone here is read
  far more often than it is pressed — and a screen lock counts presses rather
  than attention, so the screen a player was reading went dark while they read
  it. The lock is taken when a seat is, not
  when a round starts: a screen that sleeps through the lobby is one that misses
  the countdown. It is taken again every time the tab comes back, because a
  browser drops it on the way out and never returns it on its own. Refused or
  revoked — an old iOS, a LAN address over plain HTTP, a phone low on battery —
  is an ordinary outcome and says nothing on screen
- `[Game]` The console holds one too, for a reason of its own: it is the room's
  only speaker, and a laptop that sleeps takes the music with it. **Playing
  audio protects nothing** — the browser's media wake lock is built from a
  video track, so the clip a console is playing never kept its own screen lit

- **Pick the years instead of the genre.** _Années 70_ through _Années 2020_,
  one press each and as many as the table wants — the 80s and the 90s together
  is one strip, not a choice between them. Picking none is every decade, which
  is a whole evening of hits with nothing to decide. Each decade is two Deezer
  editorial playlists merged, one international and one French, because a table
  here sings along to both: measured at 90 to 130 tracks a room will actually
  recognise per decade, against a room that never plays the same track twice
- `[Game]` A decade **shows what it holds the moment it is pressed** — the count
  and the first five titles, without asking. It is the one source that names
  itself and says nothing about what is inside it, where a playlist id or a
  search has to wait for the typing to stop. That is also what makes a withdrawn
  playlist a thing the host sees in the lobby rather than a round that comes up
  empty with the room watching

- **A name you give once.** A screen that has played before lands straight at the
  table: no form, no press, nothing between scanning the code and being in the
  room. What that step used to show, the menu now carries — the name is on every
  screen at every phase, readable without opening anything, and changed from the
  same row. The two halves ship together on purpose, because skipping the form
  means never seeing the name you arrived under
- `[Shared]` `player.rename` changes the name a seat is held under **without
  reopening the socket**. Renaming used to mean saying hello again, which is a
  screen dropping the round it is in the middle of to edit a label. It is named
  for the seat rather than the role, the way `player.leave` is: the console that
  took a seat renames itself with the same frame
- `[Game]` The device remembers the name the room **accepted**, never the one
  that was typed. A name refused at the door used to be what the next room filled
  its form in with

- **The reflex race is the fifth game on the shelf.** No question, no content and
  nothing to know: the screen holds still, then it changes, and the first thumb
  down takes the round. Everybody who moved gets their own time back at the
  reveal, ordered the way the room saw it happen, and going before the screen
  changes costs the round
- `[Shared]` The moment the screen changes travels **ahead of itself**, so every
  screen in the room flips on its own clock rather than when a frame lands —
  otherwise the race is won by the best Wi-Fi in the room rather than the
  quickest thumb. Handing that moment out early is safe because a tap arriving
  less than 100 ms after it is refused as a false start: no human reaction is
  that fast, so an honest thumb never meets the floor and a scheduled one always
  does
- `[Game]` The flip is the field and its ink trading places — the largest change
  either palette can make, so it lands in peripheral vision from across a room —
  and the screen before it is the only one in the product that is completely
  still. Anything that ticked or drained during the wait would hand the table a
  way to count the flip out loud
- **A room has an owner now.** Opening one mints a **recovery code** and hands it
  to that screen alone. Anyone reading the room code off a screen could take a
  room over the moment its console blinked, and the host came back to a flat
  refusal with no way in — the takeover was never the problem, its being final
  was. The recovery code always wins a claim, so the screen holding it takes the
  room back from whatever is running it
- `[Shared]` A second console arriving in the minute after a room lost its own is
  told the room is waiting for its screen, rather than handed the game: a lid
  closing, a reload and a Wi-Fi handover all land inside that minute. Past it the
  room can still be picked up with the code alone, because a room nobody can take
  over is an evening ended by a flat battery
- `[Game]` The recovery code is read out of the host's own menu, behind a press
  because the console is often a television the whole room is looking at, and
  typed into the screen a second console is refused on. That is _the laptop died,
  we host from the TV_, without the room ever seeing it
- **Le Fake is the fourth game on the shelf.** A question with a surprising
  answer, everyone writes a convincing lie, the screen puts them all up beside
  the truth, and the room votes. Two points for finding the real answer, and one
  more for every player who falls for yours — the first game here where a wrong
  answer is worth something, which is what keeps a table that does not know the
  answer in the game
- `[Shared]` It runs on the question bank the quiz already ships, so there is no
  second download and nothing new to keep online. Two shapes of question are
  filtered out because they cannot carry a round: one that names candidates the
  room cannot see (_"which of these was cut from Melee?"_) and one whose answer
  is a bare number, where every lie is another year and the vote goes back to
  being trivia. That leaves 5 247 usable prompts across the two languages
- `[Shared]` Two players who write the same lie become **one line credited to
  both**, rather than the second being told to think of another. A lie that _is_
  the answer is refused, and the player writes another — accepting it would put
  the truth on the board twice and leave the vote with nothing to find
- `[Shared]` A short table gets a full board: the question's own authored decoys
  top it up to five lines, which beats demanding a fourth player
- `[Shared]` **Leaving a room is something a player says.** The menu's way out
  reads _Quitter le salon_ on a screen holding a seat, gives it up on the
  server, and the roster on the big screen loses the name at once rather than
  keeping it greyed out. A closed socket could never carry that: a phone that
  locks its screen closes one too, and that seat has to come back
- `[Shared]` **A host who took a seat can give it back**, without ending the game
  or closing the room. The menu carries the three scopes as one ladder — a seat,
  a game, a room — and the console offered the last two only, so the phone in the
  middle of the table stayed a player for the rest of the evening. The answer
  comes back to that screen the moment the seat does, so the next buzz is judged
  by somebody who can read it
- `[Shared]` A seat nobody has been behind for ten minutes is released on its
  own — the same patience the server already gives a room with nobody connected
  at all. A room outlives a game and chains several, so a phone that closed its
  browser during the first would otherwise sit on the scoreboard through every
  game after it. The host can drop a name from the roster on the spot when they
  know somebody has gone
- `[Shared]` **Fixed: a network blink could end a round on everybody else.** The
  room closes a phase the moment everyone has acted, and a player whose socket
  dropped stopped being counted instantly — so a stutter in the second their
  table-mate answered closed the round on the players who remained, and they
  came back to something they were never able to answer. A dropped phone now
  holds its place for fifteen seconds
- `[Game]` The volume only appears under a game that plays something. It is the
  blind test's alone today — nothing else carries an `audioUrl` — so on the
  buzzer, the quiz and Le Fake the slider commanded nothing at all. Chaining
  rounds stays under every game, because that one is the room's setting rather
  than a game's
- `[Shared]` Both of Le Fake's clocks can be turned off. **Tu décides** joins the
  writing and the voting ladders, and the phase then stays open until the host
  gives the answer — the same control that put the board up. Neither clock was
  ever what ended a phase in the ordinary case: both close the moment everybody
  has acted, and the deadline is only there for the table that is one player
  short. The vote's choices are 20 / 30 / 60 seconds now rather than 20 / 30 / 45,
  and the host gains an action during the vote, where the screen previously
  offered none
- `[Game]` The board splits the screen rather than stacking under the question:
  the question and the count of who has voted take a column, the candidates take
  a wider one. That is what turns six visible lines into ten on a 1080p screen,
  because the board now runs against the whole height of the field instead of
  what was left under the question. Its type is sized from the box it is given,
  so a table of five still reads at full size and only a room that wrote ten
  reads them smaller
- `[Game]` A candidate too long for one line wraps on the phone instead of
  running off the side of it. The list was pushing the whole page sideways —
  a flex item's minimum is its content, so `Le Grand Chasseral` fitted and
  `A suspension bridge over the Rhone` did not. The rows grew with it, and the
  labels stepped down a size now that ten of them are read in a column
- `[Shared]` A long one gets a readable board. Past ten lines a vote stops being
  a vote — by the tenth the third is gone — so a bigger room's surplus lies are
  cut, the ones a single player wrote before the ones two arrived at
  independently, since one such line keeps two players in the round. Nine
  writers and the truth still fit whole, so an ordinary table never loses a line;
  and being cut costs only the points a lie earns, never the vote or the two for
  finding the truth
- `[Game]` The host screen is told nothing the room cannot already see. Everyone
  is looking at it while they write, so the answer reaches it the way it reaches
  a phone — unlabelled on the board, then marked at the tally

- **The quiz plays in English too**, on 4 506 questions from Open Trivia DB —
  human-verified, under the same CC BY-SA 4.0 as the French bank and bundled the
  same way, so neither language depends on anybody's uptime. The host picks the
  language in the quiz's settings, and it opens on whatever language _they_ are
  reading the interface in
- `[Shared]` The language belongs to the room and never to the reader. Two
  players in the same room can hold different interface languages, so drawing
  from theirs would deal each phone its own question — a player may switch their
  app between English and French mid-game and it changes their chrome and nothing
  else. Only the host moves the questions
- `[Game]` The menu credits both banks. They are written in each language rather
  than translated from one into the other, and the two halves have different
  authors, so both are named whatever a room happens to be playing

- **The room comes first and the game second.** The front page creates a room —
  the code goes up, the phones arrive, and the table picks the game on the
  console while they do, beside the QR code everyone is already looking at. A
  game's own page keeps its button and becomes a shortcut for a host who knows
  what they came to play; it stays a page rather than a link that opens a room,
  because a GET that mutates is a link preview in a group chat opening rooms
- `[Game]` A phone in a lobby says which of two things is happening: "the host
  is choosing a game", or "you are about to play _X_" with what the evening
  pays. That last sentence used to sit on a "waiting for the host" screen
  reached between rounds — the lobby is where the waiting actually is, and the
  only moment nobody is against a clock

- **The quiz is the third game on the shelf**, playable in all three modes on
  1 800 French questions bundled with the server — ninety-two of them adult and
  drawn only for a room whose host asked. Everything a round needs is in the
  repository: the bank is a 780 KB asset rather than a network call, so a game
  whose data weighs less than a photograph cannot go down because somebody
  else's web server did, in the middle of a party

- `[Game]` The question is the stimulus, so it is what the screens show. It
  stands where the clip's "listening…" stood on the host console and above the
  answer on every phone, with its subject in small caps underneath and the same
  drain bar running out below — a quiz round has a duration too, which is why
  that bar is no longer the blind test's. The reveal carries the answer and its
  note, the anecdote that travels _with_ the answer because it gives it away

- `[Game]` The menu credits whoever wrote the questions. CC BY-SA asks that the
  credit travel with the work, and the questions ship bundled rather than being
  fetched from anyone, so nothing else in the product would ever name them. It
  sits in the small print of the one piece of chrome on every screen rather than
  on the reveal, where it would take the loudest moment of the round, ten times
  a game, to say the same thing
- `[Shared]` A host may turn on the bank's adult themes, and they are off until
  they do. Its own field rather than a seventh category, because the six are
  _subjects_ and this is a rating — a question about a porn actress's first
  album is a celebrities question that happens to be adult, and putting two axes
  in one row is what makes such a control read as a mistake. The host is the
  only one who can make the call: the room code is read aloud and anyone present
  can scan the QR

- `[Game]` `TextLink` is a link inside a sentence, and it is deliberately not a
  fourth `Link` variant. Every variant there answers "which material is this
  control made of", and this one would have had to answer "it is not one" — the
  tell was a stylesheet that spent itself undoing the mixin above it, resetting
  the box, the case, the tracking and the press. Keeping it separate is what
  makes `size` and `variant` unavailable on it, which is the type saying the
  true thing.

  It replaced the product's only hand-written `<a>`, which had the browser's
  blue and its visited purple on a saturated field. A sweep for the rest turned
  up none: every other interactive element already comes from react-aria, and
  the only hand-written `role` attributes are live regions on paragraphs.

- `[Game]` **A host's setup survives the room it was made in.** Every setting the
  console can change is kept on that machine, so the next party opens on last
  week's evening instead of on the defaults — the countdown, chaining rounds, how
  many rounds, the answer mode, the clip length, the difficulty, the question
  language and the categories. Nothing travels: it is stored per browser, like
  the volume, and a room a host opens is set up from their own screen
- `[Shared]` **A game answers three of them, so those are remembered per game.**
  Which game, how it is answered and how many rounds are the game's to say — five
  rounds of Le Fake is an evening where five of the quiz is a warm-up — so
  choosing Le Fake restores what Le Fake was left on and choosing the quiz
  restores the quiz's. Everything no game answers is remembered once and survives
  every switch: a countdown you lengthened is not undone by changing your mind
  about what to play. A game never played still opens on its own defaults, with
  the host's countdown over the top
- `[Game]` It only ever applies to a room in its **lobby**, and only to the first
  screen the console draws. A console that reloads in the middle of a game
  re-applies nothing — the server refuses the three settings a round is built on,
  and the rest would be somebody's evening quietly rearranged between two rounds

### Improvements

- `[Game]` **The console fits a phone screen at every stage.** Below 900px the
  reveal, the countdown, the verdict, the final board, the slate and the reflex
  race no longer scroll, at all sixteen viewports `choice-fits.spec.ts` measures.
  The standings become a one-line score track, the reveal shows one chip per
  distinct answer with the pawns of who gave it, the slate's items become a dense
  grid, and the settings and the hold open from one press in the footer — the
  menu never held them. Lying down, the presses take a column of their own.

- `[Server]` **An English room that stays mainstream gets questions a table
  knows.** The English half's well-known flag was Open Trivia DB's own
  difficulty, and every one of its 3 883 well-known rows has now been read: 1 922
  stop being well-known in `not-well-known-questions.json` — album tracks,
  anime lore, Overwatch hero kits, South Dakota's capital. Cinema and video
  games are judged by a casual viewer or player of the subject, since that is
  who ticks the chip. 46 broken rows are dropped or repaired, and a repair can
  now set `accepted`. Well-known English rows per subject: arts 257, cinema 211,
  everyday 203, geography 160, history 181, quotes 392, science 244, sport 52,
  video games 245.

- `[Server]` **French video games get a second source, written by hand.** No
  openly licensed French video-game corpus exists, so 373 questions were written
  in `apps/server/scripts/videogames-fr.json` — characters, franchises,
  hardware, music, places, and French game culture from Alone in the Dark to
  Dofus — each checked against Wikipedia or a publisher's page. _Who developed
  it_ is under one row in twenty-five, where it was over half the subject. French
  video games go from 795 rows to 1 168, and from 253 well-known to 418.
  `authored-questions.ts` is the loader the quotes and this list share.

- `[Server]` **MMMLU `FR_FR` is the bank's sixth source**: OpenAI's
  professional French translation of MMLU, MIT. Of its 14 042 rows, 1 081 have
  a trivia shape (a stem of at most 150 characters, short options, no _which
  of the following_, no computation), and every one of those was read: 319 are
  banked and 762 dropped, each with its reason, in `mmmlu-dropped.json` — exam
  register, American civics, mistranslations, and a few wrong answer keys.
  French science goes from 414 rows to 528. None is rated well-known, since
  nothing measures it.

- `[Server]` **The French quotes reach 521.** Forty lines now read as the
  French dub says them (_Je suis le maître du monde !_, _Pourquoi cet air si
  sérieux ?_), fifteen whose dubbed wording no source confirms are gone, and 79
  new lines are in, each checked against Wikiquote, Wikipedia or the press. The
  bank goes to 13 021 rows.

- `[Server]` **Every French Vikidia row and every well-known Mintaka row
  outside sport has been read, one at a time.** Of Vikidia's 922, 70 are
  dropped (choice questions that lost their choices, fragments, wrong answers),
  149 repaired in place and 41 kept for the choice mode alone. Of Mintaka's
  1 824, 512 stop being well-known — American school trivia, the Nth episode of
  a series, box-office and running times — in a new census,
  `apps/server/scripts/not-well-known-questions.json`; 100 are dropped, among
  them answers the years have made wrong, and 205 repaired. The well-known
  French half goes from 4 112 rows to 3 440, every subject above 120.

- `[Server]` **A French room that stays mainstream no longer gets an American
  evening.** No PolyFact row and no Mintaka sport row is well-known any more:
  read on a seeded sample, PolyFact was more than half facts nobody knows and
  Mintaka's sport fourteen questions in eighteen about the NBA, the NFL and
  baseball, and French Wikipedia traffic could not tell either from a question
  everybody knows. 732 rows lose the flag and stay in the bank for a game that
  takes everything; the well-known French half goes from 4 844 rows to 4 112,
  sport keeping 126. See
  `docs/plans/33-questions-a-french-table-knows.md`.

- `[Game]` **The round's clock counts.** Every timer — the console's, the
  wall's, a player's, the hold before the next round — is one groove draining
  in the phase's ink with the whole seconds beside it in tabular figures, and
  the digit ticks from CSS alone, with no render. It keeps counting under
  reduced motion, where the groove holds still between snapshots. In the dark
  palette the groove is deeper than a socket, so the indigo of a running round
  reads against it at 3:1.

- `[Game]` **The words around the QR code no longer crowd it.** On a phone the
  square keeps its full size and its caption and address sit centred under it,
  instead of a square squeezed to under half the column beside them. The wall
  waiting to be paired splits its instruction: _Ou tape ce code dans son menu_
  under the code, _Scanne depuis l’écran qui tient la table_ under the square,
  both sized to read across the room. An address that has to wrap breaks
  between the host and the path, never inside the code.

- `[Game]` **The four candidates fit the screen.** Each tile takes the full
  width, its mark sits in a column of its own beside the title and the artist,
  a track is two lines of title and two of artist at most, and the four are as
  tall as the tallest needs rather than stretched over the screen. The line
  under them ("Réponse envoyée…", "Un seul essai…") is gone, and the round's
  groove no longer sits on the first tile in a game with no question card.

- `[Game]` **The console's settings carry the hold and this screen's volume.**
  _Time before the next round_ sits in the setup fold beside the round count,
  where an evening is planned, and stays on the reveal as well. The volume
  slider is offered again at the foot of the fold, the same value as the
  menu's, on whichever screen is the room's speaker.

- `[Game]` **Numbers take the browser's shape, words keep the interface's
  language**: a French screen on an en-GB browser writes its counts and times
  the British way. `@adrienlcp/browser` goes to 0.2, whose `reloadPage` replaces
  the local one.

- `[Game]` **The favicon is the four answer tokens** — coral circle, saffron
  triangle, sky square, leaf diamond on the night board — where the coral piece
  with a _T_ still read as the old orange square in a tab. The touch icon is the
  same four, inset on the board.

- `[Game]` **The setup's controls wear the box's rounded corners**: the choice
  strips, the switches, the number steppers and the sliders were still square
  from the previous world, and the pending spinner is a ring.

- `[Game]` **Opening the console's setup no longer drags the room code down
  the page.** The invitation is held to the screen beside the setup however
  far it scrolls, and _Gather round_ stays beside the fold's title.

- `[Game]` **Every game has a glyph, and the glyphs come from Lucide.** A
  note, a question mark, a pencil, a bolt and a bell stand before each game's
  name on the front page's spines and on the host's game picker, and the two
  folded doors carry a screen and a QR code. The nine hand-drawn icon files
  are one `icons.tsx` over `lucide-react`, redrawn in the product's own heavy
  stroke.

- `[Game]` **Opening one of the front page's folded doors no longer pushes the
  other onto a line of its own.**

- `[Game]` **The score track is gone from the console and the wall.** The ring
  of squares from _Départ_ to N raised a wide screen's padding from at most 56px
  to at most 120px on every side, and said nothing the standings do not already say. The page and the
  menu now sit at the plain `--layout-padding`, so the freed band goes to the
  stage, and `--track-room` is gone with the ring that published it. The phase
  is still read in `--phase-ink`, on the round's sand and pips; the floor
  holder's and the winner's pawn colour had no other wearer and went with it,
  with `trackInkHolderOf` and the `--on-pawn-N` inks.

- `[Game]` **Every state reads in the dark: a disabled piece is an empty
  socket, a marked item keeps its numeral, and a dropped socket stays off the
  stage.** A disabled control was a dark slab beside the enabled ones in the
  evening palette — _À table !_ greyed out looked like _Prendre place_ — and is
  now the socket the piece would sit in: no fill, a dashed die-line, the
  ground's muted ink. A large control's label now steps up from a medium one at
  every height, where it used to fall under it past 830px and set _Retour à la
  table_ larger than _Rejouer_. A marked slate item, on the player's sheet and
  on the console, prints its numeral in a new `--socket-ink` held at text
  contrast in both palettes. And the connection sentence no longer hangs under
  the menu over the question card's clock and the lobby's lids: it is announced
  without being drawn, while the menu button turns saffron with its dot
  pulsing.

- `[Game]` **The words match the box: the host is the host, a round is a
  round.** The copy left the tavern behind with the board-game redesign —
  _l'aubergiste_ / _the innkeeper_ is _l'hôte_ / _the host_, _la tournée_ is
  _la manche_, the doors to push and chairs to pull up are a plain _Rejoindre_ /
  _Join_, closing a room says _Fermer la table_ / _Close the table_, and the way
  back from the credits and dead ends is _Retour aux jeux_ / _Back to the
  games_. The front door's two folded panels say what they show: _Afficher la
  partie sur cet écran_ and _Afficher le code pour rejoindre_. The table stays,
  as the people playing round it.

- `[Game]` **Labels, stamps and scores sit on their optical centre.** Where
  the browser supports `text-box`, a control's label, a stamp, a segment, an
  error and a single-line figure are trimmed to their capitals and baseline, so
  an uppercase label no longer rides above the middle of its box. Stamps keep
  their exact size; the boards lose the leading over their figures, and the
  standings, the final board and a player's round board take the room back as
  larger type. A stacked console's standings stop running 7% past their budget.

- `[Game]` **A request the host has moved past is cancelled, not just
  ignored.** Toggling decades, switching the source or leaving a page aborts
  the track preview still in flight, and the server stops the Deezer calls
  behind it instead of spending the quota on an answer nobody reads. A change
  of difficulty asks the preview again, so the count beside it is the one the
  round will draw from. The wall polls one request at a time, and opens one
  pairing rather than two

- `[Game]` **The slate's sheet is prepared on the lobby's stage.** How many
  things to guess, their names and the answer key are one fold under the
  game's pitch, summarised by what is ready, rather than inside the collapsed
  settings where a host never thought to look.

- `[Game]` **The slate's console board holds still and uses the screen.** A
  card's press stays at the same height whatever its label says — a word used
  to lift it 24px — and the collect button keeps its padding, because the grid's
  floor is now measured on the widest press in both locales. The progress and
  the folds go under the board below 1200px, so it keeps five cards across at
  1024 and two on a phone.

- `[Server]` **Zod's compiler, on the one path that pays for it.**
  `import 'zod/compile'` is the first line of the server entry point, which
  compiles every schema built after it — and the wire schemas are all of them,
  since nothing constructs one before that import evaluates. Measured on
  `encodeChecked` over a playing room view: **15.2 to 3.0 microseconds a frame
  at twelve players, 23.3 to 7.6 at twenty-four**. That is the hottest loop the
  server has, because `broadcastRoom` runs it once per connection on every
  state change, so the saving scales with the table.

  **The browser is deliberately left out.** The same import costs 8 381 bytes
  gzipped on the entry chunk, which is the chunk that gates a player joining:
  `/play/:code` is served the empty SPA fallback, so nothing on that screen
  happens until it lands. Against it, a player's screen decodes _one_ frame per
  state change rather than one per player, which is tens of milliseconds over
  a whole game. Paying a phone's first load for that is the wrong way round.

- `[Game]` **The shelf is ordered by what a table reaches for**, not by the
  alphabet: the blind test and the quiz first, then the reflex race, Le Fake
  and the bare buzzer. `shelvedGames` is the one list — the front door's cards
  and the lobby's picker both read it — so the order is a product decision
  sitting in the protocol, and the comment above it says so before somebody
  sorts it back.

- `[Server]` **The English half now pays for the name a room shouts too**, on
  1 048 of its 4 506 rows and 3 681 spellings — more rows than the French half's
  largest source and more spellings than all of PolyFact. Typed mode is the
  default answer mode and it paid only the one spelling upstream wrote down, so
  a table that typed _Bush Senior_ at a screen holding _George H. W. Bush_ was
  told it was wrong. Open Trivia DB publishes no identifier of anything, so the
  entity behind an answer is reached through the English Wikipedia article of
  that exact spelling, and `accepted` is filled from the names Wikidata files
  under it.

  **The count came before the code, and it is what allowed it.** Of 3 844
  askable answers, 738 have no article at all — the rows whose answer is a
  sentence, _The inability to make decisions_ — and 693 land on another concept
  through a silent redirect, _July 4, 1776_ on _United States Declaration of
  Independence_. That second one is the failure that disqualified OpenQuizzDB a
  day earlier, and it is refused here for free by comparing the _landing_ title
  against the spelling asked about. Of the 2 413 that reach an article of their
  own name, 1 338 name something rather than describe it: **34.8%**, against the
  third that had been set as the bar for touching the source at all.

  The gate is Wikidata's own labelling convention — a proper noun is
  capitalised, a common noun is not, _Madrid_ and _Charlie Chaplin_ against
  _spoon_, _yellow_ and _chocolate_ — which matters because a common noun's
  `skos:altLabel` holds its _neighbours_: banking _blue_'s would pay a room that
  typed **turquoise**. Two classes clear that gate and are named separately: 87
  answers that are classes rather than things (_Bulldog_ is a dog breed) and 361
  that are Wikipedia's own pages about a spelling, _Lift_ and _Libra_ and
  _Turkic_ all being disambiguation pages.

  **The query service is not the database**, which cost a measurement to learn:
  `rdfs:label` is silent on Q9358 — Friedrich Nietzsche — and `wdt:P31` on
  Q54173, General Electric, for 66 of 2 407 entities asked. Labels come from the
  action API instead, and a missing `P31` is read as _unknown_ rather than as
  evidence, because a gap that refuses is a gap that quietly costs rows. The
  decoys are resolved on a looser gate and only for the rows whose answer
  resolved — three quarters of the work skipped — because a wrong decoy id
  widens what the bank refuses and can never widen what it pays. `accepted` is
  now filled by three sources of five, and the corpus sweep that refuses a
  spelling naming the row's own decoy runs over all of them.

- `[Game]` **A player's buzzer becomes the floor's dial while the floor is
  held.** A circle nobody can press is not a button, and it was still setting
  `BUZZ` in the ink reserved for what you cannot do, over a name and a number
  stacked under it — three objects, and the only one timing anything was the
  last. The ring is the window now, the clock is inside it, and the name stays
  below: the circle takes back the size the hand had been sizing it for, and a
  dead control leaves the tab order instead of sitting in it disabled.

  **The ring drains where there is a window and stands in full ink where there
  is not** — a floor the host judges by hand spends nothing, and a faint ring
  there read as a dial already run out. It is the round bar's own arithmetic on
  a circle, off the server's deadline and re-keyed per snapshot, so someone who
  asked for no motion still gets where the window stands. The console is
  untouched: the ring belongs to the buzzer, not to the clock.

  The number is divided by how much there is to read — one digit and three are
  not the same object — and the stage's headroom falls from `40rem` to `34rem`
  now the clock is inside the circle rather than under it. Seven widths from
  360 to 899 measure zero on the bank's longest question, and a 812×375 phone
  on its side overflows 137px where it used to overflow 152 to 218.

- `[Game]` **The console's final board says what _Rejouer_ will relaunch.**
  Taking the setup fold off that footer — it acts on a round in flight, and
  `finished` has none — took with it the one sentence naming the game, the mode
  and the round count, on the screen where that press commits the room to all
  three without stopping at the lobby. The fold's own summary is drawn under
  the button instead, which is also what tells it apart from _Retour à la
  table_ beside it.

  The board's budget is re-measured for the line it costs — 23px above the
  split and 42 below, where the longest summary the shelf can write wraps — and
  nine players now measure zero at every laptop height from 768 up, where
  `21rem` was already 7 to 9px short of the footer it was written for.

- `[Game]` **The player's lobby is two columns on a laptop**, for the reason the
  console's lobby is: the pitch and the roster are what this player is waiting
  on, and the invitation is the way in for whoever is beside them with no screen
  in the room yet. Stacked it came to 1 219px of content in a 900px laptop — the
  QR square and every name under the fold — with 570px of the column unused
  beside a 256px square. Split, the whole phase fits at every width from the
  breakpoint up, and a table of nine hangs 152px under it where it used to hang
  five hundred and sixty.

  The ratio is the console's inverted: there the invitation takes the wider
  track because it is what the room reads from four metres, and here nobody
  reads this screen but the hand holding it. What the invitation costs is
  bounded, so it takes the narrow one.

  Two defects the column of its own exposed, both silent. **The code's container
  term was dead** — `24cqi` never fired at any of seven widths from 320 to 1920,
  so the number had never been checked against the face, where the console had
  measured `20` and written down why. The split is what would have made it live,
  and live wrong: a 293px column asking for 70px of type draws a code of four
  `W` as `WW / WW`. And **a spanning item hands its surplus to every row it
  spans**, so a lobby nobody had joined yet drew one line of pitch and then two
  hundred pixels of nothing before the roster, the invitation's spare height
  having been split evenly between the two rows it crossed. Declaring
  `auto 1fr` names where it goes instead.

- `[Server]` **PolyFact pays for the name a room shouts too**, which doubles the
  reach of a fix that had only ever run on one source. 864 of its 1 900 rows now
  hold a second name and 2 248 spellings, so the bank goes from 744 rows with an
  alternate spelling to **1 608**, and from 2 057 spellings to 4 305. Its answers
  are people — _André Téchiné_ typed as _Téchiné_, _Marcel Pagnol_ as _Pagnol_,
  _Robert Zemeckis_ as _Zemeckis_, _Takeshi Kitano_ as _Kitano_ — and every one
  of those was graded wrong before, because `gradeQuizGuess` measures the whole
  of what was typed and `matchesAnswer` forgives a slipped finger rather than a
  dropped surname. 139 rows accept a strict shortening of their own label, and
  beside them stand the names a room actually uses: _royaume de Saxe_ answered
  _Saxe_, _Royaume des Pays-Bas_ answered _Pays-Bas_, _Russie_ answered
  _Fédération de Russie_.

  Nothing new was built for it. `wikidata-aliases.ts` and `acceptedOf` were
  already there and already tested; what was missing was the entity id, and
  **PolyFact had it all along** — `fact_id` is `subjectQID|propertyID|objectQID`
  and its third segment is the answer. Reading it there rather than through the
  labels is the one decision in the change: _Athènes_ is two entities in this
  pack, and it is the one label in 1 322 a label-keyed lookup would have
  answered with a coin toss. The decoys are reached the other way, through the
  positional alignment of `option_ids` with `option_a`–`option_d` that
  `birthYearsOfLabels` already exploits, because `withDecoysSpread` moves a decoy
  to a row whose own `option_ids` never held it. A label two entities answer to
  is a coin toss this can afford there: those ids are read to collect the names
  a decoy goes by, and a wrong one widens what the bank refuses rather than what
  it pays for.

  Wikidata offered 3 084 aliases and the bank took 2 248. **Every one of the 836
  refusals is `acceptedOf` doing its job** — _Eric Rohmer_, _Andre Techine_,
  _Benoit Jacquot_, _Ryusuke Hamaguchi_: spellings the matcher already forgives,
  which buy nothing. The refusal that matters never fired here and is kept
  anyway, so a corpus test now states it over the shipped bank rather than over
  the ingestion: **no accepted spelling of a row may grade one of that row's own
  decoys right.** Wikidata files Augustus as _Gaius Julius Caesar_ and the bank
  prints _Jules César_ beside him as a wrong answer, and that is the only way a
  second spelling can cost a room instead of paying it. It sweeps both sources
  that fill `accepted` and costs nothing to leave in place for the three that do
  not yet

- `[Server]` **Every Mintaka row has been read once, and forty-five of them were
  wrong.** The census the source owed found almost no `choiceOnly` — seven rows
  out of 1 194, where the two French banks before it gave 695 — because a
  Wikidata-backed row answers one entity by construction and a sentence naming
  a set is the exception. What it found instead was **falsehood**: Woodrow
  Wilson in office during the Depression, John Wilkes Booth as an assassinated
  president, Churchill as prime minister through the Berlin blockade, the
  Terracotta Army under the Qing, medals at a Summer Olympics of 2019 that
  never took place, and _Quel est le surnom de Boston ?_ answering _Boston_.
  Each is a `drop` in `question-repairs.json` carrying the sentence that says
  why. One is repaired rather than dropped: Thomas Jonathan Jackson's nickname
  is _Stonewall Jackson_, and his three wrong answers are Civil War figures, so
  naming it leaves a question that works picked as well as typed.

  **That is the census's real yield here and it was not what the plan
  expected.** A source translated from English crowdwork does not fail by being
  unanswerable, it fails by being false — so the artefact it fills is the
  repairs file rather than the choice-only list. Read by eight subagents over
  the banked rows, every verdict a proposal with a reason, and every one of them
  checked against the row before it reached a file.

- `[Server]` **A president who played college football is no longer dealt three
  athletes.** `poolFor` read the discipline rung before the trade for every
  subject, and Wikidata records a sport for anybody who ever played one: Joe
  Biden and Gerald Ford played college football, RFK ran cross-country, Rama IX
  won a sailing medal — so _Quel président américain a obtenu le plus de voix ?_
  stood Tom Brady beside Joe Biden, and seven of the eight history rows the
  sport rung reached were dealt athletes. The rung order follows the subject
  now: a sport question asks the discipline first, everything else asks the
  trade. Biden stands beside Xi Jinping, Lenin and Saddam Hussein.

  The eighth row is what it costs, and it is one: _Jackie Robinson_ really was a
  baseball player, and his widest occupation is **military officer**, so the
  first black man in the major leagues is now dealt three Union generals. That
  is the incidental-kind fault one rung down rather than a reason to go back —
  widest-bucket-within-a-rung is measured and settled, and seven rows for one is
  the trade.

- `[Server]` **A room that shouts _Lakers_ at a screen holding _Lakers de Los
  Angeles_ is now right.** Mintaka files an answer under the label Wikidata
  gives it, and a label is the full name — _dynastie Tang_, _Warriors de Golden
  State_, _Première Guerre mondiale_ — where a table types the half of it
  everybody says. The quiz grades a typed answer against the whole of what was
  written and forgives a slipped finger rather than a dropped surname, so those
  rows were told they were wrong.

  `wikidata-aliases.ts` fills `accepted` from French `skos:altLabel`, through
  the same batched, resumable SPARQL the title, kind and birth-date lookups
  already go through — four queries for the source. **769 of the 1 194 banked
  Mintaka rows now take a second name, 2 119 spellings in all, and every one of
  them was refused before.** 140 rows accept a strict shortening of their own
  label: _Lakers_, _Cavs_, _Ming_, _Shaq_, _Tanganyika_, and beside them the
  names a room actually uses — _Grande Guerre_, _39-45_, _Fleuve Bleu_, _RDA_,
  _Paname_.

  `acceptedOf` is the guard, and the third of its three refusals is the one
  worth naming. A spelling the row already wins on buys nothing, and one folding
  to under three characters is as likely a slip as an answer — but **a spelling
  one of the row's own decoys goes by pays for the answer the question called
  wrong**, and the printed labels do not find it. Wikidata calls Augustus
  _Gaius Julius Caesar_, and the man that names was standing beside him as a
  decoy under _Jules César_. So the three decoys are resolved to entities too,
  and the row refuses any name they answer to. Its dangerous neighbour was
  already guarded: `[bank] holds no question whose own decoy would be graded
  right` grades each decoy against the whole row, `accepted` included.

- `[Server]` **A wrong answer is no longer from another century than the right
  one.** PolyFact draws its decoys from entities that answer the same relation
  somewhere in Wikidata, and that test passes on everybody — _Aristote_ is the
  author of something, so he was offered as a possible author of a manga
  published in 2015, beside _Terry Pratchett_ under a fable by La Fontaine and
  _Randall Munroe_ under a novella by Mérimée. A room eliminates those knowing
  nothing at all, so a question offering three of them is a question with one
  candidate, and choice mode is where it is paid.

  The fix is one Wikidata property. `wikidata-years.ts` resolves a birth date
  for every candidate entity, resumable and cached the way the titles and views
  already are, and `withDecoysSpread` swaps out any decoy born more than a
  hundred years from its own answer. **A hundred is where the gaps say the tail
  begins**: half the pairs were already within forty-one years and three
  quarters within ninety-one, so the cut moves what upstream got wrong and
  leaves what it got right. Measured over the banked rows, decoy slots more
  than a century from their answer went from **24.6% to 0.3%** — the remainder
  being the handful of antique rows whose relation offers no closer candidate,
  where the old rule still stands.

  It needs no list of the relations it applies to: only a person carries a birth
  date, so `developer`, `place of death` and `country of citizenship` see it
  never fire, which is right — a century is not what makes a studio or a city a
  bad candidate. The trap it walked into first is worth the sentence: an undated
  entity is never _known_ to be an era away and has never been used, so ranking
  a replacement on the absence of a fault put the _United States Holocaust
  Memorial Museum_ under a La Fontaine fable. A known year that fits now beats a
  missing one. The rule is the one in the ingestion whose evidence is not in the
  built bank — no year is banked, deliberately — so it is the one asked in
  `scripts/polyfact-source.test.ts`, which is why vitest's server project now
  looks in `scripts/` as well as `src/`.

- `[Server]` **The French bank more than doubles, from a source that had to be
  filtered down by a factor of thirty.** PolyFact is 58 807 French
  multiple-choice questions generated from Wikidata, CC BY-SA 4.0 — and what it
  actually holds is **fourteen sentence templates** filled in over and over,
  most of them about entities no room has heard of. Seven of the fourteen are
  banked; the other seven fail for reasons of their own, and `country`,
  `continent` and `official language` fail three times over — asked about
  villages, answered by inherently famous entities, and leaking the answer into
  the prompt (_dans quel pays se trouve la cathédrale Notre-Dame de
  **Strasbourg** ?_). Of the 26 079 rows left, a row is kept when the subject's
  French Wikipedia article took **300 views over sixty days** and all four
  candidates took 60: **4 321 subjects clear the first bar and 2 144 rows clear
  both**. Three passes then take 244 of those back — see below. French rows go
  **2 018 → 3 918**, the whole bank **6 455 → 8 355**.

  **Notability is traffic, not sitelinks**, and that cost a day to learn. How
  many Wikipedias hold an article is a measure of _bot coverage_: the Cebuano,
  Waray and Swedish bots wrote one for every municipality on Earth, so
  _Torralba del Pinar_, sixty inhabitants, clears any bar _Jumanji_ clears —
  filtering on it keeps `official language` and throws away `author`. Two API
  traps came with it and both are written down in `frwiki-notability.ts`:
  `prop=pageviews` **paginates**, and a one-shot request over four thousand
  titles leaves three quarters reading zero, which is indistinguishable from an
  article nobody opens; and the HuggingFace `/rows` API cannot carry 56 324
  rows, refusing from around the eleven-thousandth whatever the throttle, so the
  three splits are fetched as parquet in one request each through `hyparquet`.

  **One entity was the wrong answer under 253 of the 327 `creator` rows** —
  _Gunter Demnig_ laid the Stolpersteine and is therefore the creator of tens of
  thousands of Wikidata items, and uncapped he would have been one French arts
  row in nine, twice an evening. `withDecoysSpread` caps any entity at 2% of its
  relation and swaps the excess for the candidate that relation has leant on
  least, checked against the real grader so a swap cannot cost the row.
  `[bank] leans on no single wrong answer` is what holds it, over any language
  and subject with enough rows for a share to mean anything.

  **The same defect sat on the answers, and it was the worse one.** _De quelle
  nationalité est X_ is answered **France in 154 of 418 rows and the United
  States in 94** — so a room answering _France_ without reading the question
  takes better than one round in three, free in typed mode and above the quarter
  a random pick is worth in choice. `withoutOverusedAnswers` caps an answer at 5%
  of its relation and drops the excess, which takes France to 9.9% and costs 231
  rows. Capped rather than filtered: dropping every France would teach a room the
  answer is _never_ France, which is the same exploit facing the other way.

  A read-through of all 2 144 found the rest, and one of them was a rule: **59
  prompts end _…a été réalisé ou mis en scène par ?_**, a template that forgot
  its interrogative word, and a sentence stopped short is what the screen shows.
  `par qui ?` is the repair that needs no gender agreement. Thirteen more rows
  are dropped and five repaired by hand — two unreleased games described in the
  present tense, a handful of titles that collide with a famous namesake
  (_La Jetée_, _Il bidone_), and four rows whose decoy answers the prompt as well
  as the answer does, all of them a first-party studio beside its own publisher.

  What it does **not** buy: PolyFact is Wikidata relations about people and
  works, so French history stays at 64 rows and geography at 156. The 1 900 land
  as 1 488 `arts`, 407 `everyday` and 5 `science` — and because the draw picks a
  category first, that makes those two more _varied_ rather than more likely.

- `[Game]` **The credits page names three banks, not two.** CC BY-SA asks for
  the credit to travel with the work, and PolyFact's sentence has to stay true
  to what the ingestion does to it — so it says which seven of the fourteen
  shapes were kept, that a row survives only when the room has heard of its
  subject and all four candidates, and that a wrong answer the source leaned on
  was swapped out. The list was one entry per _language_; it is one per source
  now, because the French half is written by two people who never met.

- `[Server]` **The French question bank grows by a seventh, and stops asking the
  same thing twice.** Three cheap sources, none of them a new upstream: the
  cached OpenQuizzDB listing was fetched in August and holds 516 packs where the
  live one serves 552; `MOTSCROISES` had been skipped on a taste call — _a
  crossword clue names the length and the first letter_ — which is what makes it
  **more** playable typed, not less, and `ALPHAQUIZZ` and `ORTHOQUIZZ` are the
  same family and were already banked; and `pack-20.json` was refused whole over
  a raw newline upstream left inside a JSON string, so `fetchPack` now folds the
  control characters a string may not hold into spaces rather than losing four
  questions to a character nobody can see. French rows go **1 767 → 2 018**.

  The pass over the 288 new rows is what found the older fault: the build had no
  deduplication at all, and the two banks carried **41 questions twice** under
  different pack ids — a crossword grid reissued, Gainsbourg asked the same thing
  in two packs about him. The guard a room already has against repeating itself
  is by id, so a game could serve the same question in two rounds.
  `withoutRepeatedPrompts` keys on the language and the normalised prompt, keeps
  the first of a group and names the ones it settles, because a group whose
  copies disagree on the answer — _the largest country in the world_ is banked as
  both `Russia` and `Russian Federation` — is a coin toss worth a repair.
  `[bank] asks no question twice` is what holds it.

  Twenty-six repairs and fifteen `choiceOnly` flags came out of the same
  read-through. The flags are all one shape: an answer no keyboard produces —
  `Environ 850`, `110-120 volts`, `Par leurs sécrétions` — where the four options
  make one question. The repairs are the usual two: a decoy that answers the
  prompt as well as the answer does (osso buco _is_ served alla milanese;
  panzerotti _is_ the folded stuffed pizza), and a claim with a shelf life that
  has run out (Nadal's career Golden Slam is 2010, not 2008; Marie-José Pérec
  stopped being the only French woman with three Olympic titles).

- `[Game]` **The projector page is a wall, not a screen somebody is standing
  at.** `/invite/:code` exists to be thrown on a screen and left there, and both
  of the things that made it read as a page came off the same fact: it is the
  only surface in the product nobody is at. `RoomInvitation` takes
  `isUnattended`, and the invitation page is the one stage that passes it — the
  copy button is a target four metres from the nearest hand, and it was the only
  thing on the screen that was not the invitation. The other four stages keep
  it, because on a screen somebody is holding the code is copied to be sent.

  The corner menu **fades instead of going**. Hiding it outright was the tidier
  answer and the wrong one: the machine wired to the projector is often not the
  one running the room, so the tab arrives as often by somebody typing the URL
  on an event PC — with its own `taverla:theme` — as by being dragged across
  from the host's browser, and a light field in a dark room would then have no
  way to be said. `useIdleChrome` stamps `data-idle` on the root four seconds
  after the last pointer, key or focus, the same seam `usePhaseField` uses to
  let a page decide the colour of the field; `:focus-within` and the trigger's
  own `aria-expanded` keep it up while somebody is in it. The room that resolves
  to nothing keeps every bit of its chrome, because that screen _is_ read at a
  keyboard and its way home is the only thing on it.

- `[Game]` **`RoomInvitation` and `CopyButton` are the shell's**, in
  `presentation/components/` with a stylesheet of their own — three consumers is
  what makes a component shared, and every rule for it had been nested under the
  host stage, so rendered anywhere else it was unstyled. The split is the seam
  `DESIGN.md` already names: **a component says what it costs, a stage says how
  much there is.** The component owns the stack, the square and the address and
  declares its own container; `--invitation-code-size` and
  `--invitation-qr-max-width` are what each stage answers — the console keeps
  `min(clamp(4.5rem, 21vmin, 20rem), 21cqi)`, the phone gets a register a phone
  can hold, the popover a flat `rem` and a 180px square scanned at arm's length,
  and the poster `vmin` with no ceiling of its own. Their strings leave `host.*`
  for `invite.*`, because a prefix that names a _screen_ stops being true the
  moment two roles read the same words.

- `[Shared]` **A game opens on the mode it is played in.** `DEFAULT_ANSWER_MODE`
  is a per-game record beside `DEFAULT_ROUND_COUNT`, so the quiz opens on
  **`choice`** where a single room-wide `typed` used to answer for everything.
  A quiz question is a sentence with one fact missing and a table reads four
  candidates faster than it types an answer; it is also the shape most of the
  bank was written in, so the 680 rows that are only a question beside their own
  decoys are dealt by default rather than filtered out. The blind test stays on
  `typed` and that is not deference: its question is a clip, the title and the
  artist are two answers worth a point each, retries are free, and its
  candidates come from the room's own pool rather than authored beside the
  answer. `modeOfferedBy` still narrows, so the record cannot serve a game a
  mode it refuses. A host who has already played a game keeps what they last
  left it set to — `HostPreferences` wins over the opening default, by design

- `[Game]` **How long an answer stays up is a duration, not a switch.**
  `host.autoAdvance` was a boolean writing one hard-coded `8_000`, and the
  2–30 s the protocol has always accepted were unreachable from any screen. It
  is the panel's own `NumberChoice` now — 8 s, 15 s, 25 s, _you decide_ — with
  `null` still the default, and _Time before the next round_ as the label
  because that is what the value is. Eight seconds pays for a quiz note and
  nothing else: four French rounds in five carry one, and the median is twenty
  words. `NO_LIMIT`, `NumberChoice` and the two duration labels moved out of
  `settings-panel.tsx` into `number-choice.tsx`, which is what lets a second
  strip exist at all

- `[Game]` **Three screens that showed a control and never said what it costs.**
  The reflex race's phone drew one live button reading _Buzz_ and nothing else,
  so the game's whole trap — a thumb that goes early loses the round — was
  reachable by the thumb resting on it and named on the host's screen alone. It
  carries the cost now, centred under the buzzer like every other line under
  that object, and it is the cost rather than _watch the screen_ so it stays
  true on both sides of the flip and never moves under a wait that must not
  move. The four-candidate grid said nothing where the typed field has said _as
  many goes as you like_ since it existed, and it is the harder of the two to
  guess — four buttons look like something you can try; it says _one pick only,
  and the sooner pays the more_, above the grid because it changes which button
  a thumb commits to. And the host lobby prints the scoring line under the
  pitch: every phone in the room was told what the round pays and the one screen
  that never was is the one whose job is to explain the game out loud — the
  sentence was in the setup fold, which is collapsed at every width

- `[Game]` **The palette is `oklch()`, and each pair is one `light-dark()`.**
  All twenty-nine colours were hex in two blocks a mixin applied to the two
  places a theme can be decided from; they are now one list of `light-dark()`
  pairs, and those two rules set `color-scheme` and nothing else. Every value is
  an exact conversion — all twenty-nine round-trip to the same 8-bit sRGB
  colour, verified by reading pixels back off the built app in both palettes
  across three phases — so the six fields are the same six colours.

  The one thing a room sees differently is better: `--ink-muted` and `--rule`
  mix `in oklab` rather than `in srgb`, which is where gamma-encoded
  interpolation goes muddy at the midpoint, and the worst `--ink-muted` pair
  went from 4.61:1 to 4.81:1 on the same 85%. `light-dark()` costs nothing at
  the far end: LightningCSS lowers it for Vite's default target into a pair of
  toggled custom properties attached to those same two rules, so what ships
  works anywhere `var()` does.

  `DESIGN.md` carries the values as lightness, chroma and hue now, which made
  two things checkable that had been assertions: the closest two consecutive
  phases are 57 degrees apart, and the two palettes drift up to 8 degrees off
  each other rather than being one hue at two lightnesses. Its worst measured
  pair was also recorded as 5.56:1 and is 5.65:1 over all twelve.

- `[Server]` **The built app is compressed and cached.** `serveStatic` was
  sending 370 KiB of uncompressed text and no `Cache-Control` at all, so every
  phone joining a room downloaded the whole bundle again over whichever flat's
  network the party was in. `compress()` sits ahead of the files — not the whole
  app, so the socket upgrade and the API keep the frames they already send — and
  a hashed name under `/assets/` is served `immutable` for a year while
  everything else is revalidated. `index.html` is the file that must never be
  stale: it is what names the bundle, so a cached copy pins a phone to the
  previous deployment's JavaScript. It moved first contentful paint from 4.0 s
  to 2.1 s under Lighthouse's mobile throttling, and the performance score from
  0.73 to 0.95.

- `[Game]` **`llms.txt` says what the product is**, in the shape a model reads:
  what a room is, the five games, and which paths are content. `robots.txt`
  stops naming games in its `Allow` lines — they bought nothing without a
  blanket `Disallow`, and the list had been stale since the second game shipped.

- `[Game]` **A console that cannot make a sound now names the setting, not the
  gesture.** _The browser turned it down. Try again._ was the one instruction
  that cannot work against the thing most likely to be saying no: a per-origin
  sound permission answers every press identically for the rest of the evening.
  The press behind it is always a real gesture — both call sites are synchronous
  inside `onPress` — so a refusal there is a setting. All three refusals now end
  on the same way out, because a screen that cannot be fixed where it stands
  should be told once what to do instead of three times what went wrong
- `[Server]` A seat that comes back keeps the name it already holds, whatever its
  `hello` carries. The reconnect was the old way to rename, so leaving it there
  would have let a Wi-Fi blink quietly undo a rename nobody asked to undo
- `[Game]` The host's seat form fills itself in with the device's name, the way a
  phone's join form always did. It was the one form in the product that started
  empty every time
- `[Game]` **A console that reloads mid-round no longer plays the rest of the
  game in silence.** Permission to make a sound is granted to an audio element
  by a press, and the press that mints one is the press that opens a round — so
  a screen that reloaded, restored a tab or had the address pasted into it never
  asked the browser anything, and nothing said so: _À l'écoute…_ renders either
  way, the progress bar comes from the server, buzzes work and the reveal lands.
  A silent round was **visually identical** to one that plays. The screen says
  _Le son ne sort pas d'ici._ now and offers the one press that fixes it, which
  picks the clip up where the room is
- `[Game]` **A refused first press stopped being permanent.** The element was
  kept whether or not the browser let it play, so every later press was a silent
  no-op and the tab was mute for the evening
- `[Game]` **The winner gets a moment.** The final board named who won and then
  listed everybody in rows that differed only by a small grey numeral. The name
  is struck now, a rule draws out under it, and the board settles a row at a
  time — while the podium is made of the numerals themselves, stepping down from
  first through third. No particles: a burst of them would be a costume on a
  product drawn in hard edges and ink. All of it collapses to nothing for anyone
  who asked for no motion, and it only ever plays on the one phase with no clock
- `[Le Fake]` **The reveal names people instead of counting them.** _1 l'a
  trouvée_ told a room of four something all four already knew; _Trouvée par
  Zoe_ is the thing they did not. Up to three names, and a count past that,
  where the line would be a wall nobody finishes. Who fell for a lie is named
  the same way and on purpose — the room watched the vote, the board already
  says who wrote each line, and the score pays the author per person caught
- `[Quiz]` `Tout le monde choisit parmi quatre, contre la montre` — parmi four
  _what_. The four scoring lines open on the shape of the round now
- `[Game]` **The countdown stopped wiping out the round it interrupts.** Between
  two rounds the big screen replaced the answer everybody was still arguing about
  with a number on an empty field, three times a minute. The round just played
  stays up now and the count sits over it, on the countdown's own colour — the
  colour says a new round is coming, the content says what the last one was
- `[Game]` **The reveal shows the standings**, which is the one moment the room
  asks for them. They were already on that screen during the clip, where nobody
  is looking. Not on the phones: a room reading a ranking off twelve small
  screens is the thing this product exists not to be
- `[Game]` A track title and an artist come from a catalogue, so their length is
  nobody's decision — at reveal size one long word was wider than the screen. And
  a nickname in the who-said-what list no longer pushes the number at the end of
  its row off the edge
- **Speed is paid by the clock rather than by rank.** The first player to score
  took +2 and the second +1, whatever the gap between them — so answering at one
  second and answering at twenty-nine were worth a point apart. The bonus now
  falls linearly from **+3** at nought to nothing when the round runs out, on the
  quiz and the blind test, in both answer modes. Two consequences worth
  expecting: two players landing in the same second score the same, where the
  table always separated them by arrival; and the bonus is no longer scarce —
  everyone who answers inside five-sixths of the round takes something, where
  before it was two players or nobody
- `[Server]` It is measured on the **round's** clock, not the wall's. That clock
  stops while the host is away, so a room whose console blinked no longer pays
  for the pause — a player who answered eight seconds in is eight seconds in
  however long the screen took to come back
- `[Game]` **A phone is told what the clock paid it.** A rank was something the
  room watched happen and could count; a curve is not, so `+3` now carries _dont
  2 pour la vitesse_ under it. The big screen still shows the total alone
- `[Buzzer]` **Unchanged, and not by oversight.** It has no round clock at all —
  the host brings the content, and eight seconds into a charade acted out over
  forty is not eight seconds into a riddle said in five. Le Fake is unchanged
  too: voting fast is voting without reading the board
- `[Game]` **The app stopped describing its own plumbing.** Every user-visible
  string was written from the inside out: the front door promised _des jeux de
  soirée pour un écran et les téléphones de tout le monde_, three of the four
  game pitches opened on _un écran_, two shared _répond sur ce qu'il a dans la
  main_ word for word, and the errors offered _côté serveur_, _ce message_ and
  _la console_ to people who had sent no message and opened no console. Worse,
  it was false as well as cold — the screen running the room can be a phone and
  a player can be on a laptop, which is the one thing nothing user-facing is
  allowed to assume
- `[Game]` **The room is a tavern now, and says so.** `Taverla` was a coined word
  the product never explained, so the front door is _La taverne est ouverte_ /
  _The tavern is open_ and the vocabulary follows it all the way down: a room is
  **une table**, the host is **l'aubergiste**, a round is **une tournée**, the
  roster is **la tablée**, joining is **prendre place**, and launching is **À
  table !**. English reaches the same register with its own words — _innkeeper_,
  _the table_, _pull up a chair_, _Gather round_ — because `round` is already the
  pun there and a calque would have been worse English for the same idea. The
  document title and the share card stay explanatory on purpose: a tab, a search
  result and a link unfurled in a group chat have nobody standing in the room to
  explain the joke
- `[Game]` A game's pitch sells the evening and leaves the arithmetic to
  `scoring` beside it, which was already saying it better. Music vocabulary stays
  inside `blindtest.*` — _trois notes_ is the blind test's alone, where _la
  tablée_ and _la tournée_ belong to the shell every game reuses
- `[Game]` **A phone is told where it finished.** The final screen showed the
  standings and left the player to find their own row in it, while the big
  screen named the winner alone — so everyone who was not first learned nothing
  about their evening. _Tu finis_ now opens the line and the ordinal lands under
  it at monument size, formatted by the locale: 1st / 2nd / 3rd in English,
  1er / 2e in French, correct through the 11th–13th trap and up to the room's
  twenty-fourth seat. Tied players share a place, the way the board already
  ranks them
- `[Game]` **A board only ranks when there is something to rank.** The lobby
  roster printed `1` and `0` beside every name — everybody first, on nothing —
  and spent 62 px of a phone's width saying it, which is what pushed a
  seventeen-character nickname into an ellipsis. Until somebody scores, the rank
  and score columns are gone: the nickname takes the room back, and the
  truncation ceiling moves from about fifteen characters to nineteen. The
  columns return at the first point
- `[Shared]` **The round's clock is on the phones too.** The bar draining down
  the big screen was the host's alone, so a player holding a buzzer had no idea
  whether the clip had five seconds left or twenty-five — the one thing the phase
  colour cannot say. It now sits under the scoreline on every screen, in every
  game with a clock. It is absent while the host is away, where the round is
  frozen and a bar draining would be timing nobody
- `[Game]` A screen arriving in the middle of a round joins the bar **where the
  room is** rather than at a full one — a phone back from a locked screen, a
  console that reloaded. The correction is also what removed a jump the host's
  own bar had: a running animation cannot be re-aimed, so each snapshot restarts
  it from the server's count instead of stretching what it has already played
- `[Game]` **A phone that scans the QR code no longer looks at an empty screen
  while the app downloads.** A cold load now shows a named wait — the one place
  in the product with genuinely nothing else to draw, since the route has not
  resolved and no room is known yet. It holds off for 250 ms first, so a good
  connection still shows nothing at all rather than a flash
- `[Game]` **The host console puts the room code up before the socket answers.**
  The code, the QR square and the join address are drawn from the address bar
  and this origin, so the room can start reading the code aloud immediately
  instead of watching a blank field. It lands in the column it keeps, and
  nothing moves when the first snapshot arrives — where a spinner would have
  replaced something useful with something that only says _wait_
- `[Game]` **The question banks are credited on a page of their own**, reachable
  from the menu, instead of two paragraphs of small print inside the popover you
  open to switch language mid-game. CC BY-SA 4.0 names a link to a resource
  holding the required information as a reasonable way to satisfy attribution,
  and the page is the only place with room for the parts that were missing: what
  the ingestion changed about each bank — which the licence asks for
  unconditionally — and the licence the assembled bank is itself shared under
- `[Server]` **Ticking no subject now mixes them.** It always meant "every
  subject" and always behaved as "every question", which are the same sentence
  only when a bank is flat — and neither is: a room got a video-game question
  every five rounds in English and a history question every twenty in French.
  The category is drawn first and the question inside it, so the six subjects
  come up evenly whatever the bank looks like. It applies with subjects ticked
  too: history and sport together is a mix, not three parts history
- `[Game]` The adult switch is not shown where the bank has nothing to rate.
  English questions carry no rating at all, so the control kept its promise and
  changed nothing — the same reason the answer-mode strip is hidden when a game
  offers one mode. Its value survives: a host who turned it on in French still
  has it on when they come back

- `[Game]` **A wide screen stops being a phone's screen blown up.** The two front
  doors were a 620px column whatever the display, while the type is sized in
  `vmin` — so a 72px headline wrapped the tagline onto eight lines. The column
  widens to 900px past that width, which is already the product's own number: it
  is where the console splits its lobby in two and where the player's screen
  widens for the buzzer. The shelf of games goes two across in the room that
  frees up
- `[Game]` **And past 1 200px it becomes a poster**: the name and the promise
  down one side, everything you can act on down the other, on the same ratio the
  lobby already splits its own two audiences by. The second breakpoint is where
  a headline at full size still falls in three or four lines once the field is
  halved — below it, two columns are worse than one
- `[Game]` The host's console no longer sprawls. It had no maximum at all, so on
  a 21:9 display it ran the full 3 440px with the QR code pinned to one edge, the
  roster to the other, a thousand pixels of field between them and a game
  description set on a single 200-character line. It is bounded to the width a
  1920 screen already gave it — past that, `vmin` has stopped the type growing
  and the extra width is only void

### Fixes

- `[Game]` A phone's reveal with the room's board on it no longer shrinks to
  the width of its content: the page's grid declares its column, which the
  column's `justify-content` had been squeezing to about half the screen.

- `[Shared]` **A tab opened before a deploy keeps its style and its icons.** A
  deploy drops the previous build's chunks, and the asset server answered a
  missing one with the SPA shell, a `200` of HTML that a browser drops as a
  stylesheet without a word: the first lazy screen came up bare. A missing
  `/assets/*` is a `404` now, and the page reloads once onto the new build when
  a chunk fails to load (`vite:preloadError`), never twice inside ten seconds.

- `[Shared]` **The console's answer count waits only on the players the round
  opened on.** Somebody who sat down mid-round was counted and drawn as an
  answer still owed, though the round neither waits for nor accepts one from
  them; the round view now carries `openedWithPlayerIds`, and the count and its
  pawns are drawn from it.

- `[Game]` **The scrollbar's gutter is painted in the field's colour, not the
  browser's grey.** The field moved from `body` to `html`: the body is a size
  container, and containment stops its background reaching the canvas.

- `[Server]` **A reveal whose next track failed to load no longer waits for a
  press.** The draw is retried three seconds later, and a Durable Object's
  alarm now waits for the draw it started instead of returning with it in
  flight.

- `[Game]` **A prerendered page fades in once.** The page painted by the
  document no longer plays `page-enter`, which the app then played a second
  time over its own nodes; a page reached by a navigation still arrives.

- `[Game]` **A front door opening a room greys every other door out.** The
  other game lines, _Ouvrir une table_, the code field, the held rooms and the
  folded wall and projection doors are disabled until the room opens or the
  request is refused; they used to look pressable and silently do nothing.
- `[Game]` **The menu stops at a card's length.** The popover is capped at
  520px, rather than running to the bottom of a tall screen.

- `[Game]` **The launch follows an opened setup down the page.** _À table !_
  and the reason it refuses are one object, under the setup and pinned to the
  screen's bottom edge until the setup ends: scrolled to the last setting, the
  press sat off the top of the screen and its reason at the far end.

- `[Game]` **A healthy room no longer reads as reconnecting.** When a screen's
  socket was replaced — a nickname change, or React mounting twice in
  development — the old socket's close landed after the new one had opened and
  set the screen to _Reconnecting_, greying out every control on a live
  connection. A torn-down socket now says nothing about the one that replaced
  it, and `choice-fits.spec.ts` checks the status line is empty after its sweep.

- `[Server]` **The bank's one 275-character choice is repaired.**
  `vikidia-astronomie-2-1` ran three sentences together without a space,
  misspelt half of them and dated the Moon's impact at 5 billion years; it is
  123 characters now, and was the one choice no screen could show beside its
  question and three decoys at a 14px floor.

- `[Game]` **Every reveal fits a 768px laptop, and a console held in a hand
  reaches the next round without scrolling.** Above the split the reveal's
  footer is one row — the next round, the way out, the hold strip — with the
  settings fold under it, which gives the stage about 7rem back. The blind
  test's list sits under the cover and the title together rather than beside
  the cover, so it can take two columns, and a name in that list is cut only
  when it alone is wider than its row. Stacked, the standings go under the
  footer: every player already has them on their own screen. Where the
  footer's row cannot fit — French at 1024px — the way out goes under the next
  round rather than wrapping the row; a long answer is sized against the column
  it is set in, so a title past sixteen characters no longer comes down in four
  lines beside a cover; and below the split the cover sits beside the title
  wherever the title keeps 16rem.

- `[Game]` **The quiz reveal fits a 1280×800 laptop again.** From five answers
  the list beside the answer flows into two columns, the hold bar's row only
  exists while a bar is drawn and sits a tighter gap under the stage, and the
  answer gives up the height the bar takes. A full table with a two-line answer
  and a 25s hold no longer runs the page past the bottom.

- `[Server]` **A room nobody is connected to is kept ten minutes from the last
  socket leaving**, not from the last frame anyone sent. A host who sat in the
  lobby for a quarter of an hour and reloaded could lose the room whenever the
  one-minute sweep fell between the close and the reconnect.

- `[Game]` **Marking the slate keeps the way back to the list.** Once every
  sheet was collected, the console lost _Back to the sheets_ and with it the
  only grid of items, so a host could not jump to one without ending the game.
  It now reads _Back to the list_, and the grid's heading says everything is in.
- `[Game]` **A fold inside a fold keeps its own chevron**: an open parent no
  longer turns every nested chevron upside down.

- `[Game]` **The invitation poster is back**: `/invite/:code` shows the room's
  code and square alone, centred, for a big screen that only has to let people
  in. The wall had replaced it, but its lobby also draws the game and the
  table, and it needs the host's device to pair. The console menu offers
  _Show the QR code, big_ beside _Show the game in a new tab_, and the home page
  folds _Show a table's invitation_ back in under _Show a table on this screen_.

- `[Game]` **The menu scrolls when it outgrows a short screen**: React Aria capped
  the popover at the viewport edge and left the rest overflowing, so a host's
  exits could fall off the bottom.

- `[Game]` **The wall's lobby says the innkeeper is choosing a game** instead of
  telling nobody to choose one.

- `[Game]` **Opening a fold no longer shifts the page sideways**, a focused
  field inside one keeps its whole ring, and the slate's item names are wide
  enough to read twelve letters and an emoji whole: the document reserves its
  scrollbar gutter, the fold's clip leaves the ring room, and a name box is
  sized to the longest name the protocol takes.

- `[Game]` The slate's marking wears the judged-buzz field again. It lost it
  when `correcting` left the phases; `useMarkingField` stamps `data-marking`
  on the wall and on a player with nothing left to write.

- `[Game]` **The game picker is three by two on the big console**, not a
  column of six. Stacking below `37rem` stopped the 5+1 wrap but drew the
  lobby's 556px picker at 1440px as one column; it now takes one row, three by
  two, two by three or one column, from thresholds measured off the widest
  French label at its ceiling. `strip.tiles-below` is the grid shape.
- `[Shared]` **The slate offers no reveal hold.** The console hides the
  auto-advance strip under it, as it hides the rounds strip, and the server
  never counts a slate reveal down — a hold remembered from another game would
  otherwise move the room to the final board with no control on screen.

- `[Game]` **The four choice buttons drew at 52px with no block padding**, on
  the screen whose comment says they are _sized by the press rather than by the
  words_. `box` is included inside `&.outlined`, so a control's height and
  padding land on `.button.outlined.medium` — three classes — and
  `.choices .button` has two: it lost both declarations in silence, and the
  `padding: 0 var(--space-m)` shorthand took the vertical padding with it, so a
  candidate long enough to wrap put its second line against the edge. Measured
  72px and 12px after, against 52 and 0 before. The rule is nested on the
  section it modifies and names `.medium`, which is the four classes it takes
  to win — **any component overriding a control's box needs the same count**,
  and that is now written where the next one will read it.

- `[Game]` **The reveal struck the screen instead of the card.** `card-strike`
  sat on `.player-round.centred`, which is every phase but `playing` — the
  lobby, the countdown, the reveal, the final board and two notices — so a 1.06
  scale settling over `slow` moved the _whole_ screen on each of them: measured
  at 877px down to 827 over 450ms on a 978px window, landing right under the
  press that had just answered. It read as a reflow and was reported as one
  ("un petit saut de UI, les boutons s'élargissent"). It goes on `.outcome`,
  which is the card the round pays out; the board beside it does not move at
  all, and the five other phases keep the field's own colour change as their
  moment. The console's `.reveal-panel` is untouched — that one is still a
  panel.

- `[Game]` **Two links in the menu pointed at the page they were drawn on.**
  _Accueil_ on the front door and _Crédits_ on the credits page were pressed
  and nothing happened. `useIsCurrentPath` is the predicate, and each one is
  absent rather than disabled: a way out that goes nowhere is not a way out,
  and on the front door the exits have no other rung, so the group goes with
  it.

- `[Game]` **The floor's dial stepped instead of running.** `floor-drain` took
  its start from `calc(1 - var(--drain-from))`, and a `calc()` holding a
  `var()` is never interpolated in a keyframe: `getComputedStyle` read the
  unresolved `calc(0.3px)` back from the first frame to the last, so the ring
  moved only when a snapshot re-keyed the circle — one jump per correction,
  which is what a room saw as a clock ticking rather than draining. Measured
  against the two forms it is not, on the same 10s animation at 1.5s: a bare
  `var()` and a literal both read `0.406176px`.

  The share already spent is now computed beside the duration and substituted
  whole, which the reduced-motion reading takes too. The ring advances every
  frame — 0.050 of the circle at 1.5s and 0.519 at 15.5s of a 30s window.

- `[Game]` **A player's reveal was decided by a board no formula could reach.**
  Nine rows came to 707px beside a payout of 219, so the taller half set the
  height of the screen on its own and the page ran 104px off a 1440×900, 174 off
  a 1280×800 and 198 off a 1024×768. Every term of a row was fixed — 8px of
  padding, a 4px gap, a score at a flat `1.5rem` — and the one clamp in it, the
  name's, sat on its floor at every laptop height. This is the console's
  `finished` fault one storey down, and the third time in this pass that fixed
  furniture turned out to be what a budget cannot spend.

  **A row is one multiple of its own size now**, which is the whole precondition:
  the padding and the gap go in `em`, the score and the payout become fractions
  of the name, and both give up the reset's 1.5 line-height — half a row of
  nothing above and below a numeral was the single largest term in the row. The
  sentence under the name gives up its leading too, because it is one ellipsised
  line and leading is for prose that wraps. That alone takes a row from 78px to
  63 at the same size, on every table and every screen.

  **And the stage publishes what the board may spend.** `RoundBoard` writes how
  many players are in the room, the reveal writes how much screen is left, and
  the row divides the one by the other: `18.5rem` of chrome above the split,
  measured at 296px on a 1440×900 and 283 on a 1024×768. The budget is a `min()`
  over the clamp, so it only ever takes size away — a table of four reads exactly
  as it did — and it carries a floor below the clamp's own, because the clamp's
  floor is the only term that fires on a phone and a 768px-tall laptop sits on
  the same one. A budget that could not go under it would never fire at all,
  which is the shape the question's length term met one commit ago.

  **Stacked is not that arithmetic made smaller**: the two halves share one
  column, so what the payout costs comes off the board's budget as well — 28rem,
  and 37 for the one game whose payout carries a picture, read off the markup the
  way the console's reveal panel reads its own header.

  Nine players now measure 0 at 1440×900, 1280×800, 1366×768, 1024×768, 1920×1080
  and 900×800, on the quiz and on the blind test alike. What is left is content
  that wants more than the screen: 57px on a 1440×700, and 82 on a 390×844 where
  a payout, nine names and nine sentences do not go into 844px at any size a
  grandparent can read.

- `[Game]` **A quiz answered at the buzzer ran off every screen but one.** Two
  objects on a player's screen, each sized as though it were alone: the question
  is the quiz's stimulus the way the clip is the blind test's, and the difference
  is that a clip takes no room. Stacked they came to 535px of a 564px budget, so
  the page scrolled 54px off a 1440×900, 82 off a 1440×700, 44 and 55 off a
  1280×800 and a 1024×768, and 155 off a 360×640. The bank's longest question
  took all six past 138, and at 307px of prompt on a 360×640 no size of circle
  could have closed it.

  **A laptop is the screen with width to spare and none of the height**, so the
  question moves _beside_ the circle above the wide-screen breakpoint — the split
  the reveal, the vote and both lobbies already make, on the same shares: what
  you read takes the wide track, and a circle bounded at 420px takes the narrow
  one. Read off the markup rather than the width, because a blind test's screen
  carries no question and a split there would draw the circle against an empty
  column.

  **Stacked, the circle takes what is left**, published by the stage as a fourth
  limit beside the three it had: 296px is what the page keeps for itself at
  360×640 and at 390×844 alike, and the circle never learned that the stimulus
  above it had taken any. It says nothing where there is nothing above, so the
  blind test's buzzer is byte-identical at all seven widths — 378, 294, 336, 323,
  269, 304, 269.

  **And the question publishes how long it is**, which is what no viewport can
  answer and the reveal's own answer has done since it was drawn: the bank runs
  from nine characters to a hundred and ninety-two, and at a size the screen
  alone picks the long ones are eleven lines. Archivo at width 125 sets 0.607 of
  its font size per character — measured with a `Range` on the rendered node — so
  one line holds `164.75cqi` and three hold `494`. The median of 62 and the 90th
  percentile of 91 still clamp to the full size; the tail reads smaller, and the
  tail is what could not be read at all. The clamp's floor comes down with it,
  because **on a phone the floor is the only term that ever fires**: 4.5vmin of a
  360px screen is 16px, so a clamp starting at 24 drew every question at 24
  whatever its length.

  Both phases now measure 0 at 1440×900, 1440×700, 1280×800, 1024×768, 900×640,
  390×844 and 360×640, with the real question and with the longest one the bank
  holds. A phone on its side is still 152–218px short and cannot be made to fit —
  a banner, a question, a circle and three lines do not go into 375px of height
  at any legible size.

- `[Game]` **`BUZZ` was drawn outside the button it names**, and it vanished
  rather than overflowed: the word is set in the field's own colour, so the part
  of it past the ink is field on field. The label was sized against the _screen_
  in an object the screen had stopped deciding the size of, which is the fault
  this product keeps meeting one surface at a time. It was already there before
  this pass: the dead buzzer is `30vh` wide, so any screen under 800px tall drew
  a 226px word in a 210px circle. The heights were measured when that circle was
  drawn and the lettering in it was not.

  The circle is the container and the word takes a box of its own to read it,
  because a container cannot be asked about its own width. `BUZZ` sets at 0.8833
  of its font size per character with letter-spacing counted, so the word is
  3.533 times the size and `16.9cqi` is the widest share of the diameter this
  product already draws — the 0.598 a 378px circle at the clamp's own ceiling
  gives. Every state now holds that share or less, from a 420px circle down to a
  112px one, where four of them were over 1.0. The box carries the type mixin
  again rather than inheriting it, because `letter-spacing` inherits as a
  computed _length_: -0.035em of a 64px circle reaches a 20px word as -0.112em
  and folds it onto itself.

  What it costs is the lettering on a short laptop, which stops being pinned at
  the clamp's 64px ceiling and becomes one share of whatever circle it is in —
  0.597 everywhere, where a 294px circle used to wear the same 64px word a 420px
  one does.

- `[Game]` **A player's screen buried the one line the buzzed phase is about.**
  `Bertrand a buzzé` and `C'est à toi. Annonce !` were drawn at 16px in
  `--ink-muted` under a 378px circle nobody can press — the ink reserved for
  _what you cannot do_, spent on the sentence a player has to act on now, in a
  noisy room. The console bills the same fact as an `h2` in `billboard` and
  says why: the size a host reads while looking up at the room. So does this
  screen now, and it is the register the floor's clock under it already had —
  which made the number a player does not need three times the size of the
  name they do.

  Two things paid for it. The floor's line **took the status slot** rather than
  standing under it, because `Quelqu'un a été plus rapide` and `Bertrand a
  buzzé` were one fact twenty pixels apart at one size; the anonymous half
  survives exactly where it is not a duplicate, which is a buzzer whose seat has
  gone and leaves no nickname. And the dead buzzer **stopped being sized by the
  hand** for the length of the window — the move the console already makes for
  the countdown it draws over a reveal, where the object gives up the screen
  because what the room is reading is underneath it.

  300px is measured, not picked: a 1440×700 laptop scrolled 7px before this and
  a 360×640 phone 20 — both were already scrolling, both land on 0 — and 260,
  220 and everything below them buy nothing at any width that is not a phone on
  its side. The other five sizes never scrolled and still do not.

- `[Game]` **A player's vote board and final board both ran off a laptop**, and
  the two are one mistake a phase apart: a column capped at 900px holding a list
  of short rows, with five hundred pixels of viewport beside it doing nothing.
  Le Fake's board of ten candidates was 305px past a 1440×900 — on the one phase
  carrying a clock a player cannot pause — and nine players at `finished` were
  270px past it, with six of the nine above the fold on the screen that says
  where the evening left everybody.

  **Both deal into two columns now**, gated the way the console's own board
  already was: the count asks for the split and the container grants it. The
  vote list splits past six candidates and at a 720px list, which is where the
  second column stops paying — measured, the list bottoms out at 315px there and
  the longest candidate settles at three lines, where a 600px list draws that
  same candidate in five. The final board takes the console's 624px threshold
  unchanged, because it is two of the narrowest single column and a player's
  board is narrow in the same places. The rule moved into `Scoreboard` with it:
  both callers ask the same question of the same rows, and a roster opts out
  because it is read while it is still growing.

  **A `@container` rule on the element that declares the container never
  fires**, which is how the first attempt at the vote list did nothing at all:
  an element is never its own query container, and the `ul` had been carrying
  `container-type` for its rows since the day a viewport unit came off them. A
  query that _cannot_ match reads exactly like a threshold nobody reached. The
  container moves up to the section and the rows take one of their own — which
  they owed anyway, because a candidate drawn in a 408px column was being sized
  for 828.

  Ten candidates: 358 / 335 / 262px of overflow at 1024×768, 1280×800 and
  1440×900, now 38 / 15 / 0. Nine players at `finished`: 317 / 306 / 270, now
  33 / 14 / 0, and 0 at 768×1024. A 390×844 phone scrolls either list as it
  always did; neither is a list a phone was ever going to hold whole.

- `[Game]` **The console's final board ran 269px off a 1280×800**, with
  _Rejouer_ half under the fold and _Retour à la table_ entirely below it — on
  the one screen whose whole job is to say who won and let the room decide
  whether to play another. `finished` was the phase with no height budget where
  every other stage on this console divides what is left of `100dvh`, so the
  board kept the row a lobby draws: a 32px numeral on 24px of fixed padding,
  72px a row, nine of them.

  Three things were wrong and only the last is arithmetic. **The footer was
  still running a game that had ended** — the auto-advance delay and the setup
  fold act on a round in flight, and both are behind the button beside them,
  since _Retour à la table_ lands on the lobby whose stage is the picker, the
  roster and the seat. They cost 158px of a 302px footer. **The board was the
  last wide stage still stacking**, so the table divided whatever the name had
  not already spent — 237px for nine players, 18px rows — where beside the name
  it divides the whole 464 and reads at 46. And **the rows' furniture was fixed
  padding**, the part a formula that only shrinks type can never reach, which is
  the lie board's lesson met a third time.

  Two things fell out of the split. The container the sub-columns are measured
  in **has to be the box the table is drawn in**: the board is 1216px wide
  whether it splits or not, so measured against it a room of nine was dealt into
  two 220px sub-columns inside a 500px track — the truncation the 624px
  threshold exists to prevent. And **the split needs something to put in both
  halves**: with nobody scored there is no name, and two columns left a 13px
  label alone in 676px of field. `:has(.winners)` decides the composition, the
  header the table subtracts and which box the query reads, all three off the
  one fact the component already carried.

  Measured after, nine players: no overflow and both exits above the fold at
  390×844, 430×932, 768×1024, 899×800, 900×800, 1280×800, 1440×900 and
  1920×1080. A 360×740 console still scrolls 68px — down from 353 — with the
  rows already on their legibility floor.

- `[Game]` **The winner's name was sized against the viewport in a column that
  had stopped being one.** `clamp(3rem, 13vmin, 11rem)` knew nothing about the
  track it is set in, so `ZOÉ` was drawn at 104px in a 676px column it could
  have filled and `Wolfgangamadeusmozart` was broken mid-word at that same size.
  It is `min(22vmin, 106cqi / --longest-word-width)` now — the height it may not
  eat, and the width its longest unbreakable run needs — which is the revealed
  title's own pair on a third surface, with the same constant because it is the
  same face. `container-type` goes on the header rather than the board, one
  level further down than the sentence goes, because the board is twice the box
  the name is drawn in.

  Measured at 1280×800: `Zoé` 176px on one line where it was 104, and
  `Wolfgangamadeusmozart` whole at 34px where it was broken at 104.
  `Anne-Charlotte` sets at 80 over two lines, breaking at its hyphen, which is
  what the guard is for.

- `[Game]` **`WONDERWALL` came down as `WONDERWAL / L` on a 1440px console, at
  the size the formula had picked to hold it whole.** The term that promises a
  whole word divides a constant by the word's character count, and the constant
  was the face's _mean_: `monument` averages 0.898 of its own font size per
  capital, so `n` of them were handed `111cqi / n`. Measured on the rendered
  node over a fifty-title sample, that promise was kept fifty-eight per cent of
  the time — `ILLINOIS` sets at 0.67 of the mean and `MAMMA` at 1.053, and a
  word above it breaks in half with `overflow-wrap: anywhere` doing exactly what
  a guard of last resort does.

  **An average is the right measure of a paragraph and a coin flip on one
  word**, so the length stays a count and the run is now published as a width.
  `M` and `W` are the only two letters that need it: every word above the mean
  in that sample holds one, and every word under two thirds of it holds none. So
  the pair counts 1.3 in `answer-fitting.ts` and everything else counts 1, which
  is what keeps the constant near the mean while making it the worst case rather
  than the middle of one — `106cqi` on the console and `116cqi` on the player's
  screen, which reads the catalogue's own casing and takes a sample of its own.
  A flat character count would have needed `91`, and cost the answer eighteen
  per cent of its size instead of four.

  Measured after, in a 532px column at 1440×900: `Wonderwall`, `Pocahontas` and
  `Mamma` each on one line, and `Illinois` still at the size it always had.

- `[Game]` **The reveal's auto-advance strip had never once been a row.** It
  stacked its four segments down a 100px column, with `Temps avant la tournée
  suivante` broken over five lines on a 1440px screen — and at every other width
  too. `strip.stacks-below` puts `container-type: inline-size` on the strip's
  root, which implies `contain: inline-size`, so the box lays out as though it
  held nothing; the console footer is a centred column, so the strip was
  shrink-to-fit. The two together resolve to **zero**, and every container query
  it owns was firing at once. `.setup-fold` beside it escaped only because it
  already carried a width for its own composition.

  It is the inline twin of the height trap the reveal's budget already carries,
  and it fails the same silent way — a strip that has always been a column reads
  as one somebody drew that way. `e2e/strip-rows.spec.ts` now refuses a strip
  whose container measures zero on the narrowest screen; its sweep could not,
  because the sweep writes a width onto that box before it reads anything.

- `[Game]` **A room of nine cut five of its names to three letters, on the one
  screen that exists to say who won.** The final board goes to two columns past
  eight players and that was the whole test: `final-board.sass` carried no media
  query and no container query at all. On a 375px console a 328px board was split
  into two 140px columns each holding `4ch 1fr auto`, which leaves 59px for a
  nickname — `Adr…`, `Jea…`, `Clé…`, `Mar…`, `Ann…`. Swept across board widths
  with nine real names, the split stops truncating at 540px.

  **The count says two columns are wanted; the container says whether there is
  room for them**, and one of the two was answering both. The threshold is not
  read off that 540px, because a nickname is up to twenty characters and no
  room's names are in a dictionary the way a strip's labels are. It is what two
  of the _narrowest single_ column need: a 320px screen gives this board 288px,
  so two of those plus the `--space-xl` between them is **624px**. Below it the
  board is one column and the page scrolls, which is the bargain a console held
  in a hand already strikes one screen over.

  Measured after: every name whole at 375px, two columns and nothing truncated
  from a 629px board up, and the 1280×800 console unchanged.

- `[Game]` **A socket that blinked drew `Reconnexion…` across the room's own
  code.** The shell reserved `calc(var(--layout-padding) + 116px)` for the fixed
  corner menu — a hard-coded guess at a trigger that measures 97px inside a room
  and 77px at a front door. It was 18px too much with the connection alert empty,
  which on its own broke `TOURNÉE 1 SUR 10` onto two lines at 390px, and 129px
  too little the moment the alert filled: the live region renders _beside_ the
  trigger and takes the box to 245px, against a header that had 242px for two
  facts. Nothing warned; the two were simply drawn over each other.

  Two edits, and the second is what keeps the first true. **The corner is one
  object wide and the sentence hangs below it** — the alert was the only thing
  in that box whose width the header could not afford, and downwards it costs
  height the chrome already owns, at every width. And **the menu measures its own
  trigger into `--menu-width`**, the way a reveal panel publishes its own header:
  the word is translated and the dot beside it is present in a room and absent at
  the door, so that number was never a constant to begin with. The literal
  survives as the fallback for the frame before the observer runs.

- `[Game]` **A square screen broke the reveal's answer into pieces and ran the
  console 502px off the bottom.** The cover was `34vmin` — an axis of the
  _screen_ — inside a panel that is `1.6fr` of a split stage, so at 900×900 the
  block took 306px of a 472px row and left the answer 121: `Pocahontas` came
  down as `POC / AHO / NTAS`, 680px of title, and the page scrolled past the
  launch. Measured across the range, the defect tracks the width of the text
  column and not the height of the screen — 647px of column at 1920×1080 and no
  overflow, 260px at 1024×768 and 87, 121px at 900×900 and 502.

  The cover is `min(34vmin, 32cqi, 320px)` now: the height it may not eat, the
  share of the panel it may not take from the words beside it, and the size the
  asset actually is. That alone took 900×900 from 502px of overflow to 94 and
  touched nothing at 1920×1080 or 2560×800, where `vmin` still binds.

  **The answer itself was sized against the screen too**, and had been broken
  mid-word at every width — `POCAHON / TAS` even at 1920. The player's screen
  already publishes `--longest-word` beside `--answer-length` and holds every
  answer to a whole word; the console never got the fact. Both now read it from
  `helpers/answer-fitting.ts`, and `111cqi` is measured by the method the room
  code's `20cqi` was: a capital in `monument` averages 0.898 times its own font
  size. Every screen above the split fits, and the answer is one word on one
  line everywhere but 900×900, where the readability floor is four pixels wider
  than the column.

  **And the artist under it was the third `vmin` in the same column**, which the
  other two had been hiding: with the answer pushed to 32px by its column, `PLK`
  was drawn at 36 over it. It takes 0.6 of the answer's own size at most —
  looser than the 0.41 the two hold wherever the column is not the binding term.

- `[Game]` **A console run from a phone lost its next round under the
  scoreboard.** Every height formula on that screen lived behind
  `@include layout.wide`, so below 900px there was no budget at all and a 320px
  phone received the same CSS as an 899px window. Measured at 390×844 with three
  players: the reveal came to 1 068px and the launch sat at 758–830, a table of
  eight would have put it at about 1 228, and each extra player cost 94px — 47
  for their answer and 47 for their standing, neither of which any formula could
  reach.

  **The split is a width question and the budget is a height one**, and the one
  block was answering both. Above 900px the two halves sit side by side and each
  divides the whole screen; stacked they share one column and the screen pays for
  both, which is a different arithmetic rather than a smaller one. It is written
  as its own arm now, against `27rem` of chrome measured the way `31rem` was —
  the header, the footer, the page padding and two gaps came to 434px.

  Two things were spending that budget without being asked to divide it. **The
  cover was sized in `vmin`, which is the _width_ on a portrait screen**, so the
  floor written to stop it vanishing on a wide one was the only thing that ever
  fired on a phone: 180px of an 844px screen for a 250px thumbnail, in the one
  composition where height is the axis under pressure. It answers the height
  there instead — 135px at 844, 107px on a 667px screen. And **both lists carried
  12px of fixed padding**, which is 24px a formula that only shrinks type can
  never reach; they divide the budget and put their furniture in `em`, the same
  bargain the lie board struck above the split. A row goes 47px → 34 and 37 at
  three players, and 47px → 25 and 34 at eight.

  Together: 1 068px → **955**, and the launch from 758–830 to **644–716**. It
  still does not fit, and it is not asked to — 410px of budget against a cover,
  an answer, one line per player who spoke and one per player in the room is
  content that wants more than twice it. What the budget buys is that the type
  stops growing once the page is already scrolling, which is the right bargain on
  a console held in a hand rather than read across a room, and where the
  standings are the one thing every player already has on their own screen.

  The panel's own stack threshold was the last of it: a hand-written `860px`,
  forty short of the product's single breakpoint, so between 860 and 900 the
  reveal drew two columns inside a stage that had already stacked. It is
  `layout.narrow` like everything else.

- `[Game]` **A player on a laptop met round one half-drawn.** The reveal splits
  in two above 900px, and the board that fills its second half withholds itself
  where a round paid nobody and nobody typed — which is every round before the
  first point, and so always round one. Nothing reconciled the two: the answer
  was drawn in the 433px `1fr` track with 347 pixels of nothing beside it, and
  the whole reveal two hundred pixels left of the screen it looks centred on.
  The split now reads the board off the markup with `:has(.round-board)`, the
  way the console's own reveal panel already reads its reaction board, so a
  reveal with nothing to put beside it takes the column whole and the answer is
  sized against all of it. Only a wide screen could see it — a phone stacks the
  two halves and never declared the empty track.

- `[Game]` **The credits page named the wrong licence for two of its five
  banks.** It printed one shared `CC BY-SA 4.0` under every source, where the
  `attributions` header of `question-bank.json` has always carried one per
  source — Mintaka is CC BY 4.0 and Vikidia is CC BY-SA 3.0. The licence moves
  onto the credit entry, which is the one thing a credits page must not get
  wrong.

- `[Server]` **The adult-content draw test was flaky, about one run in twenty.**
  It sampled 400 draws for a rating carried by 107 rows; the category is drawn
  before the question, so an adult row's chance is 0.73% a draw and four hundred
  of them miss every one 5% of the time — a red that says nothing about the
  filter, and a green that would have missed a broken one just as often. Both
  halves now draw two thousand, which puts it at one in two million. Vikidia's
  252 French arts rows moved the miss rate from 4.3% to 5.4%, which is what
  surfaced it.

- `[Server]` **Drawing a question cost twelve milliseconds and now costs two
  tenths of one.** `drawQuestion` grouped its eligible rows by category by
  copying each category's array once per row, which is quadratic in the largest
  category — 2 258 French arts rows is about two and a half million element
  copies for a single draw. It is `Map.groupBy` now, the call the module already
  makes to split the bank by language: 2 223 ms of grouping over four hundred
  French draws becomes 33. Every round of the quiz and of Le Fake paid it, and
  the corpus tests were the only place loud enough to hear it — the bank's own
  test file ran 34 s and now runs 11, and one of its draws had started timing
  out at random.

- `[Game]` **A choice strip no longer hands its short row the shape of a chosen
  one.** A strip that runs out of width wraps, and `flex: 1` stretches whatever
  is left over so the strip's own ground cannot show through — which makes an
  unselected stamp four times the width of its neighbours, the shape a
  _selected_ one has. The game picker was fixed; six more do it, and they are
  the six now carrying a `stacks-below()` of their own: the answer mode, the
  blind test's difficulty and its source, the quiz and Le Fake's subjects, and
  Le Fake's two clocks. **Twelve strips need nothing** — they hold one row down
  to 273px, which is what a 320px screen gives them, so every band they break in
  is one no room can reach; measuring the strip rather than the layout would
  have stacked all twelve for nothing. The widths are measured in the locale
  that binds, and that is **not always French**: the difficulty needs 444px
  there and 464 in English, which is the one threshold the measurement corrected.
  `e2e/strip-rows.spec.ts` is what keeps them honest — the only spec here that
  plays nothing, sweeping each strip's own box rather than the viewport, because
  a dictionary edit moves a row and nothing else would say so.

- `[Game]` **A socket that reopens inside a blink no longer repaints the
  console.** `isLive` is `status === 'open'` and it disables every control on
  the screen, so taking a seat — which reopens the socket to put the name on the
  next `hello` — put `data-disabled` on **sixty elements at once** and took it
  off 61 ms later: every stamp inverted and came back, on localhost, and party
  Wi-Fi does the same without being asked. `useSettledStatus` holds a status
  leaving `open` for a second before publishing it. A **refusal** is not a gap
  and goes through untouched, so a dead room is still told at once; the timer
  starts once on the fall out of `open` and is never restarted, so the retry
  ladder cannot hold a dead socket open for ever; and a `send` that could not
  write reveals the held status immediately, because a press that goes nowhere
  is the moment the truth is worth more than the calm.

- `[Game]` **The console's join reminder was drawing a QR code no camera could
  read.** A flex item shrinks by default and the square had no `flex`, so on a
  phone 64px of declared width was drawn at **35 against 64 of height** — not a
  small QR, a rectangle, scannable by nothing. It cost 93px of a 844px screen to
  do it, with the sentence beside it wrapping onto three lines and the round
  index onto two, because the corner menu's inset takes 132px of a 390px header.
  The square is `flex: none` now so it cannot be squashed at any width, and
  below `layout.$wide-screen` neither it nor the sentence is drawn: both are the
  big screen's half of this, by the same argument that keeps the QR off the
  player's round screen — a console that narrow is in one person's hand with
  nobody else looking at it, and phone to phone the four characters win. The
  sentence names the `aside` at every width instead, so nothing is lost by not
  drawing it. The header goes from 93px to 44px and carries the round and the
  code, one line each.

- `[Game]` **The console asked for a recovery code where no code could help.**
  `HostRefused` drew the token form for _every_ refusal, so a URL naming a room
  that does not exist answered `No table under that code.` and then asked for
  the recovery code of a table that is not there. A token says **who** may hold
  a room, never **which**, so it can only answer a refusal that turned on the
  room already having a console — `host_already_connected` and
  `host_reconnecting`. Everywhere else the form is a control that cannot work,
  and a screen offering one reads as a puzzle rather than as an answer. On
  `room_not_found` the screen is now the sentence and the one way out — the
  retry went with the field, and for the same reason one control further down:
  waiting is worth offering only where it could change the answer, and no room
  comes back from being swept. Both are the **positive** list rather than the
  exceptions, so an error code nobody has met yet lands on offering nothing,
  which is the side of this to be wrong on.

- `[Game]` **A room code was breaking in half on the wall, and could on the
  console.** `--invitation-code-size` asked the projector page for `28cqi` and
  the console for `21cqi`, both on the estimate that four characters need every
  bit of their column. Measured instead: four `W` — the widest glyph
  `ROOM_CODE_ALPHABET` holds — set in `monument` come to **4.78 times their own
  font size**, so a code holds one line up to `100 / 4.78 = 20.9cqi` and no
  further. At `28cqi` every code overflowed its column by forty pixels at 1920
  and `word-break` split it, which put two objects on the one screen allowed to
  carry a single idea; at `21cqi` the console breaks `WWWW` alone, one code in
  six hundred thousand. Both are `20cqi` now, and the comments carry the
  measurement rather than the estimate.

- `[Server]` **A round with no console is frozen on the server too.** A host
  closing their tab stops every timer, and until now that was the whole freeze:
  the floor could still answer its way to the end of a round nobody was there to
  hear, which closed it, revealed it and armed the next clip for a screen that
  had gone. `FLOOR_MESSAGE_TYPES` partitions the four frames that move a round
  along from the floor, and the gate sits beside the host-only one it mirrors,
  refusing them with `host_away`. The seat frames stay out of it: leaving a room
  nobody is running is exactly what a phone should still be allowed to do

- `[Game]` **The reveal hold is remembered per game, not per host.**
  `autoAdvanceMs` fell outside `GameSetup`, so it sat in the arm of
  `HostPreferences` that survives every switch: a host who held the reveal
  twenty-five seconds because a quiz question carries a note got twenty-five
  seconds on the reflex race, whose reveal is a reaction time and a name. It
  joins `game`, `mode` and `roundCount` on the game's side of the seam
  `movedToGame` turns on, so a switch takes the incoming game's answer and a
  switch back finds the one that was left there.

  It is the only one of the four that no game opens on a number of its own —
  every game takes the shell's `null`, which waits for the host and so cannot be
  too short. Being on that side of the line buys the _memory_, not a default. A
  console whose stored setup predates this reads a `games` arm missing the field
  and falls back to the defaults, which is what `readStoredHostPreferences`
  already does with any blob this build cannot read.

- `[Server]` **The whole question bank was read end to end, and 191 rows carry a
  repair.** It started with three questions a room could not answer and ended as
  an audit with eight lenses over all 6 286 rows. What it found: 29 answers that
  are simply wrong — _how many chromosomes are in your body cells_ answered 23,
  _the area of a sphere_ answered with its volume, `H20` written with a digit
  zero — and **ten of them had the right answer sitting among their own three
  decoys**, so a repair can swap the pair now and keep four candidates. 35 rows
  of garbled text (_Polanreff_, _chanteuseest_, _les debts d'un timbre-poste_, a
  decoy reading `Neptune>/I>`). 36 rows where a decoy answers the prompt as well
  as the answer does, dropped the way `isWinnableTyped` already drops the ones
  the _matcher_ grades right. 40 rows whose answer has a shelf life, dropped
  except the eleven where only the anecdote had aged — those keep the question
  and lose the note, because it is read out to the room and _Barack Obama est
  l'actuel président_ under a correct answer is the screen being wrong out loud.
  One systematic fault turned into a rule rather than data: upstream stores its
  anecdote in a 255-character column and ten of them end mid-word, so `noteIn`
  cuts an unterminated one back to its last full stop. The bank stands at **6 209
  rows**, 77 fewer and 122 repaired.

- `[Server]` **A question the room cannot answer with a text field is no longer
  dealt to one.** _Which country drives on the left side of the road?_ answers
  Japan, and India, and seventy others: the row is only a question because three
  of its four buttons say otherwise. `choiceOnly` is a column on the banked row
  now, stamped from a committed census of **680 rows** — 14.7 % of the English
  half — and `drawQuestion` deals one only where its own decoys will be on
  screen, which is a quiz in `choice` mode and nothing else. It replaces a regex
  that was Le Fake's alone and wrong in both directions: **75 % recall**, and 154
  rows excluded that a room can answer perfectly well. Le Fake gains those 154
  and loses 136 the regex was letting through. `isUsable` is required now, so the
  next game to draw from the bank cannot forget to say what shape it can ask —
  which is exactly what the quiz had done. `prompt-eligibility.ts` is
  `answer-eligibility.ts`, down to the one rule that is genuinely Le Fake's:
  nobody is believed over a bare number

- `[Server]` **Sixty questions asked the room about nobody.** OpenQuizzDB writes
  packs of four meant to be read in order with the theme on screen, so its second
  row says _elle_ and means whoever the first named — and this game deals one
  question, alone, with the theme nowhere. _Dans quelle comédie est-elle DRH dans
  une compagnie maritime ?_ is a question about nobody, and _De combien d'essais
  dispose-t-on pour chaque mouvement ?_ is about no sport. All 6 286 rows were
  read, French by pack so the referent was visible; the fault is 44 French rows,
  plus **16 English ones for a different reason** — Open Trivia DB rows written as
  statements (_This composer worked on the 2003 TV series…_), which are a clue
  with four buttons under them and ask a typing room nothing. Sixty prompts are
  repaired and one row is gone: it names an artist the world does not have. The
  repairs live in `apps/server/scripts/question-repairs.json`, keyed by row id and
  each carrying the `why` it was made, so a rebuild reapplies them and warns for
  one whose row upstream has renumbered away. No repaired prompt contains its own
  answer, which is checked rather than trusted

- `[Game]` **A player's reveal on a laptop cut every nickname over about seven
  characters** — `Adrien 2` was drawn as `Adr…`. The board sat in a column that
  never grew: the split reveal declares `1fr minmax(15rem, 0.8fr)`, and `1fr`
  is `minmax(auto, 1fr)`, so the answer's own min-content — one unbreakable word
  at ninety-six pixels — claimed the whole row and left the board on its 15rem
  floor at _every_ desktop width. A phone's width, carrying a laptop's type,
  because the name was sized in `vmin` against the screen behind the column. The
  track is `minmax(0, 1fr)` now, and the row is sized against its own container:
  `clamp(1.25rem, min(3vmin, 6cqi), 1.75rem)`, which is the size a phone and a
  narrow window already read and a cap the split had no ruler for. Fourteen
  characters fit where seven did, on every game — the board is the shell's.

- `[Game]` **The revealed answer is sized by the column it is in, not by the
  screen behind it.** The room's own panel has divided by `--answer-length`
  since it was written; the phone's never did, and once that screen splits in
  two the same 83-character answers land in 431 pixels. It publishes two
  measurements now, because two things decide whether a display-size string
  fits: how much there is of it, and how long its longest _unbreakable_ run is —
  `Maison-Blanche` is seven characters wide, not fourteen. `overflow-wrap:
  anywhere` is the guard behind both, and a guard that fires reads
  `Maiso / n- / Blanch / e`.

- `[Game]` **A room's tab said `Taverla — party games for one screen and the
  whole room` in a French app.** `/host/:code`, `/play/:code` and the
  not-found page are served by the SPA fallback rather than by one of the
  fourteen prerendered documents, and none of the three set a title of its own —
  so all three inherited the English home page's, whatever language the app was
  in. All three say what the front doors say now: `Blind test — Taverla`, and
  `Taverla` alone while the lobby has no game yet. A tab is chrome rather than a
  game screen, so it is one of the three places the product is named; the room
  code is not in it, being already the largest thing on the console and the line
  above the player's own name. `useDocumentTitle` is the string, and
  `useIndexedPageTitle` the page it used to be.

- `[Game]` **Three lines of secondary text were dimmed below the contrast the
  token they should have used already guarantees.** `opacity` on text
  multiplies the field back into the ink, and nothing says by how much: the two
  `.subtitle` captions on the player's answer forms sat at 3.91:1 against the
  worst field, and `revealed-lie-board`'s `.fooled` stacked `opacity: 0.75` on
  top of `--ink-muted` — which is _already_ 85% ink, calibrated to the point
  where the worst pair still clears 4.5:1 — for 63.7% effective ink and 3.18:1.
  All three now read `color: var(--ink-muted)` and clear 4.5:1 by the same
  measurement that set the 85%.

  Lighthouse scored accessibility 1.0 with all three shipped, on all three
  audited URLs, because they live on screens a room reaches mid-round and an
  audit of the front door never loads. The two remaining `opacity` values under
  0.5 are a pulse keyframe and a reduced-motion progress bar, neither of them
  text.

- `[Game]` **A French room is no longer offered a translation of itself.**
  `index.html` ships `lang="en"` — deliberately, because a crawler and a link
  unfurled in a group chat read the served document and that copy is English —
  and the negotiated locale was written onto `<html>` from an effect in the
  i18n provider, which runs _after_ the first paint. So every French load spent
  a frame as French text under `lang="en"`, which is exactly what a browser's
  translate heuristic looks for; an Xbox offered to translate the page.
  `applyInitialLocale` decides and stamps in one call — one call is what keeps
  the order from being got wrong — `main.tsx` makes it before `root.render`,
  and the provider is seeded with what it decided rather than deciding again. Nothing about _which_ locale is chosen changed: a browser
  asking for French has always got French, `DEFAULT_LOCALE` being the fallback
  for a browser that asks for neither.

- `[Game]` **The QR code is no longer an unnamed graphic.** `qrcode.react`
  stamps `role="img"` on the square whether or not it was handed a `title`, so
  both of them — the lobby's invitation and the round's reminder in the corner —
  were graphics with no alternative. It is the one accessibility failure
  Lighthouse could not have caught here: it audits the pages a crawler can
  reach, and a room's own screens need a live room. They are `aria-hidden` now
  rather than named, because the alternative is already on the screen and is
  better than a name would be: the line under the big one says what to do with
  the square, the address below that is what the square encodes, and the small
  one carries the room code. A screen reader cannot point a camera at anything,
  so naming it would announce a shortcut its listener has no way to take, ahead
  of the way in that they do.

- `[Game]` **`underlined` stops carrying a box it never draws.** The variant has
  no ground and no edge, and it was still taking the 52px height, the 20px of
  inline padding and the transparent border that reserves room for an edge — so
  a tertiary action sat indented from the column every line beside it starts at,
  in a block twice the height of its own label. The box is a mixin the two
  materials that have one opt into now, rather than a rule the root applies to
  all three: written as an exclusion it would have been a `min-height: unset`
  undoing three rules above it, and the next size added would have had to be
  undone there too. The block padding is the one thing that stays and does not
  scale, because it is not the box coming back — a `title` line is 1.05em and
  the pending spinner is 1.1em, so with none at all the target would fall under
  the 24px it owes. Measured at 29px, flush with its column.

- `[Game]` **A choice strip that wraps is ruled between its rows.** The rules
  were a `border-right` on each segment and a `:last-child` that dropped the
  last one, which can only rule the axis it was written for: the five games fit
  a laptop on one row and wrap on a phone, and the boundary between those two
  rows was simply absent — as it was on every wrapped strip in the settings
  panel, up to six rows deep on the quiz's subjects. The rules are gaps with the
  strip's own ground showing through now, so they run both ways and no
  `:last-child` has to name the end of a row it cannot see. The genre grid keeps
  its own column counts and drops the three overrides it needed to say this
  locally; they are twelve's divisors now rather than `auto-fit`, which landed
  on five columns at laptop width and left three cells of bare ground where a
  genre should be.

- `[Game]` **A console refused a seat is told why.** The seat is withheld
  wherever the round ends in a verdict this screen has to grant, which is the
  rule — but the control simply vanished, and a quiz or a blind test left on
  _first to buzz_ is a room that could have had one. The host's setup is
  remembered **per game**, so a room arrives in that state without anybody
  choosing it this evening: pick the quiz, and the mode it was last left on
  comes back with it. The fold now says so where the control was, and names the
  way out rather than the rule, because the strip that undoes it is four lines
  up. `isSeatWithheldByMode` is the rule, and it is narrower than
  `isJudgedByHost` on purpose — the bare buzzer offers no other mode and a room
  that has picked no game is waiting on the lobby, so neither has anything to
  explain.

- `[Game]` **A seat whose screen has gone is named, not dimmed.** Every board in
  the product said it with `opacity: 0.45` and nothing else, which takes the
  whole row under 4.5:1 on all six fields and says nothing at all to a reader
  who cannot tell two inks apart. The row carries the word beside the name now,
  and the ink only seconds it — on the console's roster, on both final boards
  and on the lobby roster the phone just gained.

- `[Game]` **The buzz floor's clock is centred under the buzzer it belongs to**,
  and follows the lines naming whose window it is rather than preceding them. It
  had sat flush left for as long as it was one player's own clock on a screen
  nobody else read.

- `[Game]` **The page stops laying itself out under the notch.**
  `viewport-fit=cover` was declared and nothing read `env(safe-area-inset-*)`, so
  a phone drew the page to the full screen and paid nothing for it: on a Dynamic
  Island the fixed menu — the only way to reach the three exits mid-round — sat
  43px inside the status bar, in landscape a 59px column of content went under
  the housing whichever way the phone was turned, and the bottom of the player's
  screen rested on the home indicator, which eats the swipe rather than merely
  overlapping it. `--layout-padding` has a per-side form now, each the `max()` of
  the padding and that edge's inset, and the two page mixins and the menu are all
  that read them. Nothing changes where the insets are nought, which is every
  desktop and every phone without a cutout

- `[Server]` **Changing the genre mid-game now changes the music.** Two chart
  sources compared equal whatever genres they held, so a host who moved a
  running room from rock to jazz kept getting rock until the pool ran dry — and
  what they had asked for only arrived once it did. The comparison is over the
  selection itself now, on both list-shaped sources, and ignores the order the
  strip hands it back in. `track-pool.test.ts` is new and holds it
- `[Game]` **A refused join can be corrected again.** The field kept its invalid
  state after the refusal, which leaves the input's _native_ validity false — so
  the button looked alive, Enter did nothing, and nothing was logged anywhere. It
  was reachable before; trying a stored name on arrival puts it on the main path,
  which is how it was found
- **A screen that plays the room it runs keeps its seat.** The name it was
  playing under lived nowhere but the page, so a tab dropped on a screen lock —
  routine on Android, and a reload rather than a blink — came back running the
  room and playing in nothing: no answer field, a greyed-out name on the board,
  and the only way to sit back down was to end the game. The name is kept with
  the room now, so the screen comes back to the same seat and the same score
- `[Game]` **The seat can be taken back mid-game.** It was offered in the lobby
  and nowhere else, which turned an evening's worth of playing into a lost one
  the moment a seat went for any reason. It is on every screen between rounds
  now, and held back only while a round is running — taking it there would
  interrupt the clip the room is listening to
- `[Shared]` **Choosing a game the screen has to judge takes its seat back.** The
  picker sits beside the QR code, where that screen may already be playing, and
  nothing took the seat away when the room moved to a game whose answers it has
  to grant: it stayed on the board, unable to score, as the only screen that
  could judge the round. The room decides now, on both sides of the wire and on
  the frame that changes it
- `[Game]` **A name too long for the room to accept can no longer be typed into
  the seat.** The field had no limit where the join form has always had one, and
  a name past twenty characters is a message the room cannot read at all — so it
  failed with nothing on screen to say why
- `[Game]` **A round that paid you nothing says so, and every screen says where
  its owner stands.** A phone showed the answer and then a `+N` only if that
  player had gained: everybody else got the answer and silence, with no way to
  tell a round they lost from a round that was never scored. The reveal now
  carries a line either way, and the strip at the top of the screen spends the
  line it was giving the room's size on a place in it instead — _2nd of 6_,
  which says both. The room's full board stays where the room can read it
  together, and the one row worth carrying onto a phone comes with it: how far
  behind the player above, by name, because that is what makes somebody look up
  from their screen rather than down at it
- `[Game]` **The screen running the reflex race can race on it.** The seat was
  withheld from every round answered by a buzz, because such a round needs
  somebody reading the answer to grant it — and the reflex race has no answer and
  no judge, so it was caught by the mode it happens to share rather than by
  anything true about it. It offers the seat now, and the console plays on the
  same screen the room is watching: the field it is staring at takes the press,
  so nothing is added for the table to look at and nothing ticks that could be
  counted. A false start on that screen is named there, and the thumb's own time
  lands on the board with everyone else's. The bare buzzer still refuses the
  seat, and now says so for the right reason
- `[Server]` **A console that gives up its own seat is told the answer again.**
  The ✕ in the roster sits beside the host's own row, and pressing it took the
  player off the roster without taking the seat off the connection: the room no
  longer had that player, and the console went on being served the round with
  the answer withheld — a judge with nothing left to judge with, for the rest of
  the game. The seat is dropped wherever the roster loses it now, by any of the
  three exits rather than only the one that screen chose
- `[Game]` **And that screen stops thinking it is still playing.** Whether it
  holds a seat is read off the room rather than off what it once asked for, so
  the seat control, the menu's exits and its own answer form all follow the
  roster. Removing yourself goes out as _leaving_, which is what it is: aimed at
  your own row, an eviction left the nickname on the socket and the next
  reconnect quietly sat you back down
- `[Game]` **A long candidate no longer runs out of its own button.** Every
  control in the product refuses a line break, because a label is two or three
  words somebody chose — and none of a round's four candidates was chosen: a
  track title is as long as it is. They wrap and the box grows now, including a
  title with no spaces in it at all. Wrapping rather than ellipsising, unlike the
  scoreboard one screen away: those four are being _told apart_, and the tail is
  often what does it
- `[Game]` **Your own row is stamped rather than signposted.** The `←` beside
  your nickname was generated content — read aloud by some screen readers and by
  none of the others, so the row was either mislabelled or unlabelled depending
  on the reader. It is the ink block a banked half already wears, which survives
  all six phase colours by being the ink rather than a shade of it, with the word
  itself travelling hidden in the markup
- `[Game]` **A hover is painted only where a pointer can hover.** iOS fires a
  second `pointerenter` as a mouse and react-aria's guard against it misses on a
  busy main thread, which is how one of four choice buttons stood filled for a
  whole round. The press still paints everywhere — it is the whole of a thumb's
  feedback
- `[Game]` **The phone's final board printed every nickname as one letter.** The
  end-of-game screen centres its contents, which shrink-wraps a list to its
  min-content — and a nickname's min-content is zero, because `overflow: hidden`
  is what buys it its ellipsis. The board takes the column now
- `[Core]` **A typed answer stopped being paid for the wrong one.** _5 minutes_
  is eight characters, so the matcher forgave one correction — and the question
  offering it offered _7 minutes_ beside it. Ninety-three questions in the bank
  had that shape, and two hundred spelling quizzes had it worse: asked whether
  it is _Accueil_ or _Acueil_, the matcher answered for the room. A row's three
  decoys are the bank saying out loud what a different answer is, so forgiveness
  now stops one edit short of the nearest — an answer nothing crowds keeps all
  of it, and _kate winslett_ is still Kate Winslet
- `[Core]` **The music catalogue's rules stopped following the quiz around.**
  Folding `(Radio Edit)` and `- Remastered 2011` away is what makes a track
  title typable; applied to a question it turned _River Horse (Greek)_ into its
  own decoy _River Horse (Latin)_, and _1915 - 1916_ into _1915 - 1918_. It
  belongs to the blind test's matcher and to nothing else now. A leading article
  went the other way: a room says _Cervin_ where the bank holds _Le Cervin_, and
  312 rows were refusing it
- `[Server]` **Twenty questions no room could win are out of the bank**, and the
  builder that assembles it applies the same rule rather than handing them back
  on the next rebuild: eight French rows whose decoy differs from the answer by
  an accent alone, and twelve English ones whose answer is punctuation — `-`
  among Ed Sheeran's albums, `C++` beside `C#`. One real misspelling was
  corrected, _Alvatraz_ to Alcatraz, which its own anecdote had been spelling
  right underneath. The credits name both, as the licence asks
- `[Server]` The builder was writing to `infrastructure/quiz/`, a directory the
  bank left some time ago, so a rebuild would have produced a second file and
  changed nothing that ships
- `[Game]` Two gaps set in `--space-3xs` were collapsing to nothing, in the
  credits and in Le Fake's board of lies — the token does not exist. They are
  `--space-2xs` now rather than a new step: 4px is the scale's floor on purpose
- **A player the host removes is told so.** They were removed from the roster and
  left holding an open socket: the phone kept receiving the room with a `youId`
  nobody had any more, fell back to _You_ and `0`, and simply stopped counting.
  It lands on the same screen a closed room does now, with its own line, and the
  seat it held is forgotten — the room still answers, so a reload holding the old
  claim would have walked straight back in
- `[Server]` **A screen that was running the game and playing in it gives up both
  when its tab closes.** The seat used to survive for good: nothing marked it
  away, so that name stayed lit on every screen for the rest of the evening, and
  the sweeper never came for it either because the stamp it reads was never
  written
- `[Game]` **The credits page has a way back**, and is no longer offered from
  inside a room. Following it out closed the room's socket, which the server
  cannot tell from a screen that dropped off — a host who went to read a licence
  froze the round on every phone, with their own screen saying nothing about it.
  The address still resolves, so a shared link and a reload both work
- `[Game]` `Afficher le code de reprise` no longer runs past the edge of its own
  button in French. The menu is a fixed 320px box while the controls in it are
  sized against the viewport, and a label there is now allowed the line break
  every other control in the product refuses
- `[Server]` **A phone that comes back no longer plays out the game greyed
  out.** An app switch or a Wi-Fi handover leaves the old socket half-open, so
  the server welcomes the replacement first and hears the original die
  afterwards — and that death marked the seat away for good, on a player who was
  sitting right there. Her name stayed grey to the whole room for the rest of
  the game, and a buzz she had just taken was handed back. Worse than either: the
  stamp it left made her seat look abandoned, so ten minutes on, the sweeper
  would have taken her seat and her score mid-game. A seat another live socket
  still holds is no longer given up
- `[Game]` **A phone that reloads mid-round comes back having answered.** The
  four choice buttons remembered the pick in local state and nothing else, so a
  reload — or an iOS tab the system had discarded — brought them back live over
  an answer the server already held. The second tap was refused, and that refusal
  was displayed nowhere: the round simply stopped responding. The buttons now
  read the round's own answers, which survive the reload the way the score does
- `[Game]` **A control that was hovered when it went dead no longer stays
  painted.** Any variant's hover outranked the disabled rule, so a state left on
  the element at the moment it was disabled kept its colours — a choice button
  stood white on a dark screen for a whole round on the phone that found it.
  Every variant's hover and press now stand down when the control is disabled
- `[Server]` **A second console tab closing no longer freezes the room.** Any
  non-player socket dropping put the round on hold — all four timers cancelled,
  the clock stopped — without ever asking whether another console was still
  open. The surviving screen went on broadcasting `isHostConnected: true`, so no
  phone showed the host-away screen either: the game simply stopped, and nothing
  on any screen said why. Only a reload brought it back. The hold now waits
  until the room has no console left at all
- `[Server]` **A second console tab opening no longer rewinds the round.** Every
  host `hello` resumed the round, and resuming one that was never held restamps
  its clock from that instant — so a tab duplicated forty seconds into a clip
  handed every phone its progress bar back at full and pushed the deadline out
  by forty seconds. A countdown fared worse and restarted whole, which is the
  one thing it exists never to do. A console arriving where one is already
  connected is a second screen, not a host coming back, and now leaves the round
  where it found it
- `[Game]` **A browser turned away at a room's door no longer keeps a seat
  there.** The claim is written before the `hello` that carries it, so a screen
  refused with `host_already_connected` — or one asking for a room that has
  stopped resolving — held a seat it was never given, at the head of a store
  bounded at eight, where it evicted a real one rather than ageing out. The two
  refusals that mean the seat was never granted now drop it; a version mismatch
  and a malformed frame deliberately do not, since they refuse the frame rather
  than the claim and a deploy mid-party would cost every device its place
- `[Server]` **A phone that arrives mid-round no longer holds the round up.**
  Every predicate deciding whether a phase could close read the live roster, so
  someone joining during a clip made "everybody has answered" false and a round
  that would have ended on its last answer ran to its full deadline instead —
  the table sat there. A round now stamps who it opened on when its clip starts,
  and waits for those players and nobody else. The seat is kept and the next
  round is played like anybody else's: joining late costs a round, not a game
- `[Server]` A latecomer can no longer act in the round they walked in on. A
  buzz, an answer, a lie and a vote were each guarded on phase, round and mode
  but never on having been there, so somebody arriving during Le Fake's vote
  could score two points for finding the truth among lies they never saw. All
  four are refused with `joined_mid_round`
- `[Server]` A buzzer round every seated player has missed reveals itself again.
  A phone that joined after the lockouts counted as somebody who could still
  answer, so the round waited on the one person in the room who could not
- `[Game]` **A phone that walks in on a round is told so**, on a screen of its
  own: _Au prochain tour_, and its seat is safe. It used to be handed the round
  in play — a field, four choices or a board of lies — every one of which the
  server was already refusing. The screen carries one idea and nothing else,
  because the scoreline above it already names the room and the round's own bar
  is already draining beside it
- `[Game]` The blind test's source preview could hold a refusal from the
  previous query underneath a fresh set of results: a title list, an error and a
  progress flag standing beside each other carried eight combinations for four
  real states. They are one value now, and the impossible ones cannot be written
- `[Game]` A refusal no longer outlives the moment it was about. The socket kept
  its last error until it reconnected, so a message about something the room had
  stopped doing stayed on screen — visible for the first time in a game whose
  round has two phases, where "that is the real answer" sat under the vote a
  minute after it was written
- `[Game]` A field the server refused can be used again. react-aria marks an
  invalid field on the _form_, so a native submit of it silently did nothing —
  the button looked alive and the press was swallowed. Typing now clears the
  refusal, which is what a form should do anyway
- `[Game]` The front door's tagline no longer runs under the corner menu. A
  centred column only clears that corner once the viewport is far wider than the
  column, so it collided at every width from a phone up to about 1 200px. The
  page starts below the menu instead of beside it — giving up the width would
  have cost a phone's headline a third of its measure
- `[Game]` The room code stays on one line. It was sized against the viewport,
  which stopped being the width it gets the day the console grew a ceiling; it is
  sized against its own column now, which is what the design always claimed it
  was
- `[Server]` A question with nothing to add says nothing. Upstream keeps its
  `anecdote` field even when it is empty, and what it leaves there is `-`, `P`
  or the empty string — 362 of the 1 800 rows, so one round in five put a stray
  dash under the answer on the screen the whole room is reading. The ingestion
  script drops an anecdote with no sentence in it, and the bank is rebuilt
- `[Game]` The control variants all name what the eye sees again. `ghost` named
  how important an action was while `filled` and `outlined` named the material,
  and it was underlined — so the moment a second underlined thing existed,
  neither name told you which was which. It is `underlined` now, and the three
  read as one family
- `[Game]` A device stops collecting dead seats. Every room it had played kept a
  storage key of its own and nothing ever removed one — a browser used for a few
  evenings of testing held seventy-three, all but the last naming a code that had
  stopped resolving, and disbanding a room _added_ one on every phone in it,
  because a phone told the room is gone runs no code to tidy up after it. Seats
  are one store now, pruned as each is claimed to the eight most recent and
  nothing claimed more than a day ago. The keys of the old shape are swept on the
  first launch that finds no store, and dropped rather than carried over: they
  are undated, so the eight worth keeping cannot be told from the rest
- `[Game]` The host's roster keeps _Remove_ on the row it belongs to. A row is a
  grid of three tracks and the roster puts four things in it, so the button fell
  to an implicit second row and into the 2ch rank track — where a button that
  will not wrap overflows on both sides, which is what put it left of the row's
  own left edge and hard against the edge of a phone. The fourth track is
  declared only where a fourth child exists: an empty one would still pay its
  gap on the three boards that are read rather than managed
- `[Game]` _You are the only one who knows who is in the room_ is the switch's
  own description now, not a line standing beside it. It began at the panel's
  edge — under the 52px track rather than under the label it explains — and
  nothing tied the two together for a screen reader. react-aria deprecated
  `Switch` in the version installed here in favour of `SwitchField` +
  `SwitchButton`, and the field publishes the described-by a description needs,
  so the wrapper took the migration and the alignment and the wiring both came
  with it. Every hover, press and focus selector moved to the button in the same
  pass: those three render props exist on that half alone, and a selector left
  behind on the field would have matched nothing without failing to compile
- `[Game]` **Le Fake's reveal stopped hiding the standings below the fold.** A
  room of ten writing ten lies filled 2 377px of a 1080px screen: the board alone
  ran past the bottom, and the scores — the half the table turns to the screen
  for — sat eight hundred pixels under it, on a television nobody walks over to
  scroll. The board and the standings sit side by side now, the geometry the room
  read the vote in one press earlier, and each divides the screen rather than
  taking the height its own type adds up to. Who wrote a lie and who it caught
  share one row instead of a line of the screen each. A table of five reads it at
  the size it always did; only a room that wrote ten reads them smaller, which is
  the room with more to read
- `[Game]` **A long answer stopped running off the reveal.** A quiz answer is
  whatever the bank wrote — nine characters at the median, and eighty-three at
  the longest, which at the size the room reads from across it was six lines and
  most of the screen before a single player was listed. It is set to what it
  costs now: the ninety-five per cent that were always short still fill the
  screen, and the long ones stop taking it. Track titles at the blind test's
  reveal answer to the same rule
- `[Game]` **The reveal's roll call fits the screen at ten players.** Who
  answered what, one line each, ran past the bottom of the room's screen once
  enough people played — so the list now divides the height it has by the number
  of lines in it. A table of five reads it exactly as before, and the recap that
  stays up while the next round counts in follows the same rule
- `[Game]` **The buzzer's reveal is legible from across the room again.** With
  nothing to give away, that screen is a single line — who took the point — and
  it was being drawn smaller than the standings beside it, on an otherwise empty
  screen. It is set at the size it was always meant to be
- `[Game]` **A long track no longer eats the name of whoever answered it.** On
  the reveal's roll call, the nickname and the answer shared the row's shortfall
  in proportion to their length, so a fifty-seven-character title and artist cut
  `Zoé` down to `Z…` with two hundred and fifty pixels going spare at the other
  end of the same line. The name is drawn on its own text now and the answer
  takes what is left: half a title still reads, half a nickname names nobody.
  The longest nickname is held to half the row so it cannot swallow the answer
  in turn

### Internal

- `[Game]` **The script budget goes back to 275 000 bytes.** Matchsticks,
  flags, the timeline and the rebus put their English strings in the
  dictionary every page loads, and took `/en` to 264 243 against 260 000,
  which held every deploy since. The lever left is zod, 93 kB of the home
  page's entry, needed there only to read three API answers.

- `[Game]` **Images and fonts are binary to git.** `.gitattributes` marks them
  so, after a share image lost the carriage return of every CR LF pair and no
  link preview could decode it, and a test checks `og.png`'s signature, every
  chunk's checksum and its size against `og:image:width` and
  `og:image:height`.

- **`pnpm lighthouse` gates no performance score, and budgets the JS instead.**
  The 0.9 floor on performance is gone: Lantern's simulated throttling swings
  that score by ten points between two runs of one build on a busy machine,
  and what makes the game feel fast is answering during a round, not a
  navigation audit's first paint. Accessibility, best practices and SEO stay
  at 1, and `resource-summary:script:size` caps the scripts a page transfers
  at 260,000 bytes — `/en` transfers 230,688 at most today, `/en/blindtest`
  and `/en/credits` a little less — so a module that joins the first load
  shows before anything else moves.

- `[Server]` **A catalogue failure's log line is tested**: a track listing and a
  drawn round each log once, `error` for an outage and `warn` for an unknown
  path, with the route or the room beside the faults — a success reached past a
  failing path included.

- `[Game]` **Every margin, padding and gap sits on the spacing scale**, floors
  and caps of the fluid ones included: the off-scale 6, 10, 14, 16, 18, 22, 24,
  28, 36, 40, 44, 56, 60 and 64px went to the nearest step, the smaller on a
  tie because the round screens are where room runs out. A size set on its own
  is a `--text-*` step. The question card's top sits a few pixels tighter;
  `choice-fits` holds on all sixteen viewports.

- `[Game]` **A stylesheet writes a line, a corner and a control by name.**
  `--stroke-hair` / `-thin` / `-bold`, `--hairline`, `--radius-xs`,
  `--control-touch` and `--control-height` join the tokens, every spacing
  `clamp()` takes the scale's step where one matches, and the sand's place on a
  question card is one mixin. The compiled CSS resolves to the same 4,565
  declarations it did.

- `[Game]` **A session id is made in `infrastructure/ids.ts`**, by
  `newSessionId()` on `nanoid` as the server's is, rather than inside the seat
  storage with a `crypto.randomUUID` and a `Math.random` fallback for plain
  HTTP. `crypto.getRandomValues` works in every context, so the fallback is
  gone with it.

- `[Server]` **One engine per room, with nothing process-wide underneath**
  (stage 28, session A). The room store, the round timers and the connection
  registry are gone; a `RoomEngine` holds the room, its sockets, a clock, one
  wake and a `persist` hook, and every deadline — countdown, round, floor,
  reveal hold, abandoned seat, room expiry — is read off the room rather than
  held in a closure, so a room restored from a snapshot fires on time. The two
  one-minute sweepers become deadlines of the room they sweep. Node keeps the
  engines in `in-process-rooms.ts` until the Durable Object replaces it.

- `[Shared]` **Route paths are part of the contract.** `@taverla/protocol/routes`
  holds every HTTP path and the room socket's: the server registers the
  pattern, the client fills it with `fillRoute`, which is typed on the
  pattern's `:params`, and the Vite proxy reads the same prefixes. Queries are
  checked against the `z.input` of the schema that parses them, so a renamed
  query field is a type error instead of a silent default.

- `[Shared]` **The `no-undefined-argument-result` Biome plugin is gone.**
  `Result.success(undefined)` is the same value as `Result.success()`, and a
  `Result.failure(undefined)` already shows as a `FailureResult<undefined>`;
  the lint rule was not worth its upkeep.

- `[Shared]` **`Result` and the i18n library are installed from npm.**
  `@adrienlcp/result` and `@adrienlcp/i18n` are published from
  `github.com/AdrienLcp/packages`; the vendored `packages/result/` and
  `packages/i18n/`, `pnpm toolkit:sync` and `pnpm toolkit:check` are gone, and
  every i18n import comes from the package root.

- `[Shared]` **`Result` and the i18n library moved to a toolkit, and are
  vendored back.** Five repositories held a dialect of `Result` and three held
  the i18n library; `C:/git/toolkit` now holds one of each, as
  `@adrienlcp/result` and `@adrienlcp/i18n`, and `typed-i18n` moved into it
  whole. Here they are `packages/result/` and `packages/i18n/`, workspace
  packages under the names they would carry on npm, so the day the toolkit is
  published a `package.json` changes and no import does. Eleven files import
  them by the new name; nothing else moved.

  The sync is one way and mechanical: `pnpm toolkit:sync` copies `src/` out of
  the toolkit, `pnpm toolkit:check` fails when a copy has drifted, and
  `pnpm validate` runs the check first. It skips when there is no toolkit
  beside the repository, because nothing is published and CI clones this
  repository alone. Biome no longer lints the vendored `src/` either: the copy
  is formatted by the toolkit's Biome, and a config that drifted would have
  this repository rewrite the copy on every `pnpm lint`.

  `Result.failure(undefined)` stopped lying on the way through. It is typed
  `FailureResult<undefined>` and used to return `{ error: 'unknown' }`, because
  the implementation read the argument's value instead of counting the
  arguments; it now returns the `undefined` it promised. The Biome plugin still
  refuses the call — accidentally writing it now yields a failure with no error
  code rather than the unknown one, which is worse, not better — and its
  message was rewritten to say so.

  `tsdown` inlines `@adrienlcp/*` alongside `@taverla/*`: the bricks ship
  TypeScript source, so an external import would build a server that only
  starts under a TypeScript loader. Verified on the built `dist/index.mjs`,
  which the end-to-end journeys run.

- `[Shared]` **`toSorted` and `toReversed`, rather than copying an array to
  sort it.** 22 sites over 17 files, and a `code-style` rule so the next one
  is written that way instead of found later: `[...items].sort(…)` is the same
  array written twice, and a bare `items.sort(…)` mutates what the caller
  handed over, which is how a render-order tweak reorders somebody’s state.

  Nothing here was mutating shared state — every site already spread, or
  closed a `filter`/`map` chain on an array of its own — so this buys the
  shape rather than a fix. The exception the rule keeps is an array built
  inside the function that never escapes it, which is why a `Map` or a `Set`
  still spreads before it sorts: `HOST_ONLY_MESSAGE_TYPES` is a `Set`, and
  `toSorted` is not on one. `i18n/vendor/` keeps its four sites — it is a
  verbatim copy of another repository, changed there or not at all.

- `[Server]` **`frenchAliasesOf` is `aliasesOf({ entityIds, language })`.** The
  language was literal in the SPARQL (`FILTER(lang(?alias) = "fr")`) with no
  parameter anywhere in the module, which is what made the English half
  unreachable. Naming it was the larger half of the change — the function stops
  being _French_ anything — and the cache was the part that had to move with it:
  one file per language rather than one keyed by both, or every English miss
  would read as a French entity nobody had asked for yet.

- `[Game]` **The React Compiler runs on Oxc, and Babel leaves the repo.**
  `react({ compiler: { logDiagnostics: true } })` with `oxc-transform-react`
  replaces `@rolldown/plugin-babel` carrying `reactCompilerPreset()`, and takes
  four dev dependencies out with it — `@babel/core`, `@rolldown/plugin-babel`,
  `@types/babel__core`, `babel-plugin-react-compiler` — along with the
  `vite.config.ts` guard that existed to hold the first of them on 7.x.

  **The pin was right and stays vindicated**: Babel 8 took `AssignmentPattern`
  out of the `LVal` alias group, `BuildHIR::lowerAssignment` keeps an object
  pattern's property values behind `isLVal()`, and the bail is filed under
  `Todo` and never printed — one function in 116, and the one it took was
  `TextField`. Three fixes are open upstream and none is merged;
  `babel-plugin-react-compiler` has published nothing stable since 1.0.0 in
  October 2025. Oxc parses its own AST and never meets it.

  **Measured before switching, both ways on the same tree: every asset identical
  in name and in size.** A Vite asset name carries its content hash, so that is
  a byte-identical payload — 767 521 bytes over 27 chunks — and the claim of
  equivalence is a comparison rather than a hope. The client build went **21.3 s
  to 3.3 s** on a loaded machine, 9.6 s to 2.3 s on a quiet one; the plugin
  timings had put `@rolldown/plugin-babel transform` at 58% of the build.

  Vite still calls the integration experimental, and `logDiagnostics` printed
  nothing where the Babel pipeline had reported two permanent `CompileError`s —
  a difference in what the two _report_, since the code they emit is the same.
  `docs/component-shape.md` holds the comparison to re-run.

- `[Game]` **`useEffectEvent` replaces the latest-ref pattern, in the three
  places that had written it by hand.** React has owned this since **19.2** and
  the repo was already there, so the bump is what made somebody look rather than
  what unlocked it. `use-room-socket.ts` kept `onFrame` in a ref updated by an
  effect with no dependency array, so a socket built once could still forward to
  whatever the current render handed it; `use-settled-status.ts` did the same
  with `statusRef` behind a `useCallback`; `round-audio.ts` did it twice, with
  `clockRef` and `volumeRef`. Two of the four convert — three refs and two
  effects become two Effect Events — and the clock one gains a name,
  `millisecondsUntilStart`, where a bare `clockRef.current` said nothing about
  why it was not a dependency.

  `volumeRef` was reading over its own shoulder. `unlock` is a plain arrow
  rebuilt on every render, so `volume` was already in scope and the ref was a
  longer way of writing it.

  It also lifts a requirement the two connection hooks were paying: `onFrame`
  no longer needs a stable identity, so the `useCallback` around each decoder
  goes and the compiler owns them like everything else.

  **The fourth stays a ref, and finding out why cost a red journey.** An Effect
  Event is _not_ a stable identity: React 19.3's `updateEvent` returns a fresh
  closure over a stable ref on every render. `reveal` is handed _out_ of
  `useSettledStatus` and sits in `send`'s `useCallback` dependencies, so
  converting it changed `send` every render and every screen holding `send` in a
  dependency array with it — `Maximum update depth exceeded`, the error boundary,
  and one Playwright journey red on a page that had simply stopped. The rule is
  the seam rather than the shape: an Effect Event is right inside the Effect that
  owns it, where nothing reads its identity, and wrong the moment it leaves.

  `react-components.md` carries that, and its `paths:` grew
  `apps/game/src/**/*.ts` — a rule about hooks was scoped to `.tsx` while every
  hook it describes is a `.ts` file.

- **Dependencies up to latest, and not a major among them.** **React and
  `react-dom` 19.2.8 → 19.3.0**, with `@types/react` and `@types/react-dom`
  moving to 19.3.0 beside them; **Vite 8.2.2 → 8.3.0**; **Zod 4.5.4 → 4.6.1**
  across protocol, server and game at once, which is the only way a schema the
  three of them share can move; `@types/node` 26.4.1 → 26.5.1; and **Biome
  2.5.12 → 2.5.13**, which moves its own `$schema` pin again and is the only
  file the upgrade touched outside a manifest and the lockfile. 539 unit tests,
  four journeys, and the client, SSR and prerender builds: nothing changed.

  `@babel/core` stays on **7.29.7** with 8.0.1 out, which is what
  `vite.config.ts` has thrown on since the pin was written — see
  `docs/component-shape.md`.

  The install's one peer warning is **older than this upgrade and untouched by
  it**: `@hono/node-ws@1.3.1` asks for `@hono/node-server@^1.19.11` and the
  server runs 2.1.1. Both are already at their latest, so the range closes when
  node-ws catches up and not before; the socket upgrade works.

- `[Game]` **Playwright launches Chromium with `--mute-audio`.** The journeys
  reach a round, a room plays its clip at a stored volume defaulting to 80%, and
  a run started headed plays it out loud. Muted at the process rather than
  through `taverla:volume`, so no journey has to remember.

- `[Server]` **The riddle rubric OpenQuizzDB ships is banked at last**, and it
  is the one place a _rule_ finds `choiceOnly` rather than a reading.
  QUADRIQUIZZ chains four clues under one letter — _Avec un G, il faut un
  alcool, un lieu de départ, un engin et une couleur_ — and carries a single
  answer for the four, which is why it was refused: four questions over one
  answer is a question no room can win. That answer is the **first** clue's on
  all 120 rows, and the other three clues are answered by the propositions
  standing beside it, so cutting the enumeration after the first clue leaves a
  whole question with its three decoys already written. **114 rows**, after one
  drop and five prompts the dedup pass had already seen — _Avec un S, il faut un
  pays_ is banked once.

  They are `choiceOnly` as a rubric rather than as a census: _un pays_ with an S
  is Suisse, and Sénégal, and Suède, so only the four candidates make it one
  answer. The column is now read from two places at once — the source says so
  where a whole rubric is one shape, `choice-only-questions.json` stays the
  row-by-row reading everywhere else — which is why `choiceOnly` moved onto the
  ingested row. That confines them to a quiz in `choice` mode: Le Fake already
  refuses a row whose candidates it never shows.

  French `choiceOnly` goes from 41 rows to 155, which is **3.8% of the French
  bank against the English half's 14.7%** — the objection that this would change
  the character of a bank playable typed, measured. Two rows are marked adult by
  repair because the rubric is not the adult one and they are, and one is
  dropped: a _balai_ is not a _loup_, and the three clues cut away were the ones
  whose words fitted.

- `[Server]` **Every banked question says whether the room has heard of what it
  asks about.** `isWellKnown`, on all 8 355 rows, and each source reaches it its
  own way: Open Trivia DB rates its own questions and `hard` is the one that
  fails, while a French row is read off the sixty-day traffic its subject's
  Wikipedia article takes. OpenQuizzDB names that article on every row it has
  one for, which is what let the French half be rated whole rather than only on
  the 1 900 PolyFact rows that carried a Wikidata identifier —
  `frenchViewsOfTitles` is the same lookup with the Wikidata hop removed. It
  leaves **1 652 French rows and 3 443 English ones**.

  The threshold is two thousand views, and it was measured rather than chosen.
  The draw takes a category before it takes a question, so a level is only as
  good as the category it thins most: cut the French bank into thirds by traffic
  and _difficile_ holds five history questions, which a twenty-round evening
  draws three of. One threshold at two thousand leaves the smallest category
  fifty-three. Zero views is read as _not measured_ rather than as obscurity —
  three hundred OpenQuizzDB rows name an article that does not exist, _Noeud
  double_ for what is filed under _Nœud_, and a rule reading that as a low score
  put _who directed Apocalypse Now_ in the hardest bucket. See
  `docs/plans/21-well-known-questions.md`.

- `[Game]` **Every component carries `React.FC<Props>`.** The shape was already
  in `code-style.md`, as an example rather than as a sentence, and forty-one
  components had drifted off it — twenty-five of them in files that carried no
  annotated component at all, sixteen private ones sitting under an exported
  sibling that had one. Props move from the parameter to the annotation, and
  the six files that named `ReactNode` or `SVGProps` in a second import from
  `react` now read them off the namespace `React.FC` already brings in. The rule now says it in
  words, names the generic component as the one exception `React.FC` cannot
  express, and says where the React types come from.

- **CI no longer installs Chromium through Google's apt repository.**
  `playwright install --with-deps` runs `apt-get update` over every source the
  runner image carries, and one of them is Google's own Chrome repository — a
  server nothing here installs from, Playwright shipping the Chromium it drives.
  Google publishes that index a piece at a time, and an update landing between
  the pieces fails on a hash mismatch: lint, build, test and the image job all
  green, and the run red on a browser download. It failed twice in a row, so it
  is not a race worth re-running. The step drops the source before installing,
  and stands on Ubuntu's mirrors alone.

- **Dependencies up to latest, majors and the package manager included.**
  pnpm 11.25 to **12.3.4** — the Rust rewrite, whose npm package is a wrapper
  that fetches a native binary, so the lockfile now names pnpm itself under
  `packageManagerDependencies` with a `@pnpm/exe.*` entry per platform;
  `lockfileVersion` stays `'9.0'` and a clean `--frozen-lockfile` install takes
  13 seconds. **Vitest 4 to 5** across all three suites: 511 tests, three
  configs, not one line changed — every breaking change in that release lands on
  something this repo does not do, `sequential`, benchmarks, the moved entry
  points, `toThrow('')`, an unawaited `resolves`. The one that could have landed
  silently is `clearMocks` defaulting to `true`, and every mock here is armed
  inside the test that reads it. **tsdown 0.22 to 0.23**, which deletes the
  options it carried for tsup's sake and flips `deps.resolveDepSubpath` to
  `false` — the server bundle was built on both and is byte-identical at
  2 632 873 bytes. Then the patches: react-aria-components 1.21.1, hono 4.13.7,
  hono-rate-limiter 0.5.4, sass 1.104, Playwright 1.63, `@types/react-dom`
  19.2.7, `@rolldown/plugin-babel` 0.2.4 and Biome 2.5.12, which reformats a
  `biome-ignore` inside a type-argument list and moves its own `$schema` pin.

  `@babel/core` stays on 7.29.7 with 8.0.1 out, which is what
  `vite.config.ts` has thrown on since the pin was written.

  Three things the upgrade uncovered rather than caused, and the third is the
  one to remember. `onlyBuiltDependencies` left `pnpm-workspace.yaml`: it has
  done nothing since **v11** replaced it with `allowBuilds`, which sat four
  lines above it naming the same two packages — a dead setting kept beside its
  live replacement, and pnpm 12 still tolerates the key, which is why it would
  have stayed forever. `@vitest/coverage-v8` was in no `package.json` while all
  three vitest configs declare `provider: 'v8'`, so `vitest --coverage` could
  never run without prompting for an install; it is a dev dependency of all
  three now, and `packages/core` reports 96.41% of statements covered.

  And **the engine floor stopped being enforced.** `package.json` declares
  `engines`, `pnpm-workspace.yaml` set `engineStrict: true` and `.npmrc` set
  `engine-strict=true` — three lines saying the install must refuse a machine
  that cannot satisfy them. Under pnpm 12 it does not: a fresh install of this
  workspace with `engines.node` set to `>=99.0.0` completed in 12.7 seconds
  without an error or a warning, where pnpm 10 refused it outright. pnpm 12's
  `engineStrict` governs the engines a _dependency_ declares — the release notes
  spend it reaching further into optional subtrees — and dropped the check on
  the root project's own. So `.npmrc` is deleted, it held that key and nothing
  else, and the comment above `engineStrict` says what the setting now does
  instead of what it used to. What still refuses a wrong pnpm is the
  `packageManager` pin, which 12 turned into a hard `ERR_PNPM_BAD_PM_VERSION`.
  Nothing refuses a wrong Node any more; CI, Render and `.nvmrc` each pin 24 on
  their own.

- `[Shared]` **The i18n engine is one library again, shared with the project
  it was adapted from.** It moves to `packages/core/src/i18n/vendor/` as four files
  that name nothing of this project: `defineTranslations` becomes
  `defineDictionary`, `TranslationsLike` becomes `DictionaryFor`, and
  `createTranslator` takes `dictionary` where it took `translations`. Not one
  call site of `translate` changed. Above it sits a new door, `createI18n`,
  which binds each locale to its dictionary once: the provider and the boot-time
  negotiation now call `i18n.translator(locale)` and `i18n.negotiate(...)` and
  never name a dictionary, so a translator holding the French one under the tag
  `en` is no longer expressible. It caches per locale, which the provider did
  not — it rebuilt the translator on every render, handing a new identity to
  anything memoising on it. `isLocale` moves to `@taverla/protocol/locale`
  beside `LOCALES` and `localeSchema`, where a guard over a contract value
  belongs, which leaves `packages/core/src/i18n/` holding the library and
  nothing else. What came back from the other copy:
  `WellFormed` now refuses a leaf that is not a message at all — `{ count: 3 }`
  compiled before, because a mapped type over a primitive returns that
  primitive — `negotiateLocale` replaces the region-stripping inside
  `pickLocale` and tries each tag whole before dropping a subtag, so a supported
  `pt-BR` beats a bare `pt`, each `Intl` formatter is now built once per translator and kept, where both
  copies rebuilt one on every substitution, and the library carries a README
  again. New:
  `translator.types.test.ts` writes every rule that is a compile error at a call
  site as the type it resolves to, since a compile error cannot be caught by a
  test that has to compile; `tsc --noEmit` checks them.
  Four capabilities were added on top, none of them used here yet — the library
  is meant to be reusable, and a gap that is cheap to close now is expensive to
  discover in another project later: `{x:relative}` (`Intl.RelativeTimeFormat`,
  unit declared with the message, so `-1` reads _hier_), `{x:displayname}`
  (`Intl.DisplayNames`), `i18n.compare(locale, options?)` (`Intl.Collator`, so a
  sorted list puts `Émile` between `Adrien` and `Zoé` rather than after both),
  and `translate.rich(key, values)`, which cuts a message at the spans it marks —
  `Lis les <link>conditions</link>` — and hands each to the function named after
  it. **`rich` names no framework**: a span function returns whatever the caller
  wants and the return type is inferred from it. One defect surfaced while
  testing that: negotiation only walked _up_ a tag, so an app shipping `fr-FR`
  and `fr-CA` and no plain `fr` answered English to a browser asking for `fr`.
  The library then lived in a repository of its own, from which both copies
  were taken verbatim — see the toolkit entry above, which is where it moved
  before this release shipped.

  **Three fixes came back from it in one copy.** A locale may register a loader
  rather than a dictionary — `() => import('./dictionary-de')` — and
  `translator(locale)` stays synchronous through it, answering from the default
  locale until the dictionary lands; `load` dedupes concurrent calls and forgets
  a failed one, so asking again retries. Placeholders are compared _across_
  locales rather than checked within one: a renamed, dropped, invented or
  retyped placeholder, and a dropped `<link>` span, each fail to compile —
  behind a loader too, before it is ever called. And a placeholder inside a
  plural form or an enum member is substituted at last, so
  `other: '{?} messages from {sender}'` prints the sender; only dictionary text
  is re-read on that pass, never a caller's value, which is what keeps a player
  named `{seconds}` from being read as a placeholder.
  `dictionary-de.fixture.ts` is a dictionary in a module of its own, so the
  tests prove the shape a real bundler split produces rather than a promise a
  test made up.

  **Which is why a dictionary is now written, never annotated.** A
  `: DictionaryFor<typeof EN_DICTIONARY>` annotation widens every message to
  `string`, and a widened message has nothing left for the comparison above to
  read — `satisfies` does not save it either, since it changes the
  excess-property check and not the widening. A `const` type parameter does,
  and that is what `defineDictionary` is. `FR_DICTIONARY` takes it, the
  annotation goes, and the `Dictionary` type it was written for leaves
  `translation.ts` with nothing left to annotate.
  `fieldErrorMessage` moves to `presentation/i18n/field-error.ts`, which is
  where the two front doors were each keeping their own copy of the same union
  and the same ternary.

- `[Game]` **The breakpoint is a mixin now, not a comparison repeated ten
  times.** `@include layout.wide` and `layout.narrow` wrap the two media
  queries, and `$wide-screen` is left with three references: its declaration,
  those two mixins, and the token derived from it. The ten call sites outside
  `_layout.sass` opened with `>=` or `<` on the same number and had to stay each
  other's exact complement — the one thing a grep cannot check, and the one that
  breaks the day the boundary stops being `>=`. It stays a SASS variable because
  a media query cannot read a custom property, which is the only reason any
  SASS variable is left in the repo.

- `[Game]` **`@babel/core` is back on 7.x, and the build refuses anything
  else.** The pin drifted to `^8.0.1` two dependency bumps ago — which is what
  `pnpm -r up -L` does to a range — and under Babel 8 the React Compiler cannot
  parse the AST for a destructured parameter with a default, so it bails on
  that function alone with the build green. Measured with the compiler's own
  `logger`: 113 successes and 3 errors on 8, 114 and 2 on 7. **One function**,
  and the one it took was `TextField`, which every form in the product renders.
  The two errors that stay are `round-audio.ts` mutating a value the compiler
  will not let it, and have nothing to do with Babel.

  The note in `docs/component-shape.md` said _most of the app_ and was wrong by
  two orders of magnitude, which is part of why nobody went looking; it now
  carries the measurement and how to repeat it. And the pin stops being a
  sentence: `vite.config.ts` throws on any `@babel/core` outside 7.x, so the
  next `deps:upgrade` fails loudly instead of quietly costing a component.

- `[Game]` **The route table is keyed by path, so it cannot lose one or answer
  the same one twice.** Both shipped once: `paths.game` was given to the player
  screen as well as the shelf, which left `/play/XXXX` on the 404 and
  PlayerPage unreachable with build and lint green — an e2e journey was the
  only thing that said so, because two route entries holding the wrong
  constant are two strings and nothing more. `lazyPageFor` is a record over
  every path but `home`, checked with `satisfies`: a missing key is a compile
  error, and a repeated one has nowhere to go.

- `[Game]` **A path is built through a params type with no escape hatch.**
  `generatePath`'s own intersects an index signature over every string, so a
  name the pattern does not carry — a typo beside the right one, a param since
  renamed — type-checks and is dropped in silence, and the argument stays
  optional where the pattern needs one. `pathFor` takes a plain record over
  `PathParam`'s names, which puts excess-property checking back and makes the
  argument required; it delegates to `generatePath<string>`, collapsing the
  loose type to that index signature alone, so the percent-encoding is kept and
  no cast is needed.

- **Dependencies up to latest**, no majors outstanding: react-aria-components
  1.20 to 1.21, zod 4.4 to 4.5, react-router 8.3.0 to 8.3.1, hono 4.13.4 to
  4.13.5, biome, tsx, `@types/node`, `@vitejs/plugin-react`,
  `@react-aria/optimize-locales-plugin` and `@hono/zod-validator`; pnpm 11.22 to
  11.25. 1.21 adds no deprecation to the list 1.20 already carried, and the four
  left on it are all unused here. The bundle grew 21 KiB and Lighthouse did not
  move: 0.94 performance, 1 everywhere else.

- **`pnpm deps:upgrade` could never run**, and now updates the three things a
  version bump touches. It opened on `pnpm self-update`, which refuses outright
  under Corepack — `ERR_PNPM_CANT_SELF_UPDATE_IN_COREPACK` — so the `&&` behind
  it meant the upgrade the script exists for never happened. The command was
  wrong, not the intent: pnpm _should_ move with the rest, so
  `corepack use pnpm@latest` is what does it, which is also what writes the
  `packageManager` field and its hash.

  `biome migrate --write` closes the chain, because upgrading Biome is two
  edits and only one of them is the version. `biome.json` pins a `$schema` at
  the exact release, so a bump leaves the config validating against the previous
  one — editors keep offering the old options and stop knowing the new ones,
  silently and for as long as nobody looks. It is Biome's own command for it,
  so it carries any config migration the release needs at the same time.

  `managePackageManagerVersions` went with it: pnpm 11 does not recognise the
  setting, so it warned on every command and did nothing — and what it claimed
  to do, self-installing the pinned `packageManager`, is exactly what the
  self-update above was refused for. Corepack is what manages it on the Node 24
  this repo pins.

- **`pnpm lighthouse` runs Lighthouse CI over the built app**, against the real
  server rather than a preview: `pnpm --filter @taverla/server preview` serves
  `dist` the way `render.yaml` does, so the numbers are the deployment's. Three
  runs each over the home page, a game's front door and the credits, asserted on
  the median at 1 for accessibility, best practices and SEO and 0.9 for
  performance. It is deliberately not in `pnpm validate`: it builds, boots a
  server and runs nine audits.

  `scripts/lighthouse.mjs` exists for one reason. `lhci` launches Chrome through
  `chrome-launcher`, which deletes the temporary profile it made when it kills
  the browser — and on Windows that delete fails `EPERM` every single run, after
  the audit is finished and the report is already on disk. There is no flag for
  it. Handing Lighthouse a `port` is the way out: `chrome-launcher` attaches to
  what is already listening, so it creates no profile and its `kill()` returns
  before the delete. The browser is Playwright's Chromium, which is the one the
  end-to-end journeys already run in.

- `[Game]` **`Radio` is deprecated in react-aria-components 1.20**, in favour of
  `RadioField` + `RadioButton` — the same split `Switch` already took here, and
  with the same trap: `isHovered`, `isPressed` and `isFocusVisible` belong to
  the button and not to the field, so every state selector goes on the button.
  `segment` is the button, and the field is laid out away with
  `display: contents` so the button stays the flex or grid item the strip
  arranges. One `.segment` rule still covers this and `ToggleGroup`'s bare
  button alike.

- `[Game]` **`useParams` is narrowed by `PathParam` rather than
  `ParamParseKey`.** They are the same type with one difference, and it is the
  one that matters: `ParamParseKey` answers `string` for a pattern carrying no
  parameter, so a pattern that lost its `:` buys an index signature and every
  name still reads as `string | undefined` with nothing to say it stopped
  matching. `PathParam` answers `never`, and the name stops compiling.

- `[Shared]` **`Standing.chasing` is gone**, with `player.standing.behind` in
  both locales and the test that pinned its tie rule. It answered _who is one
  row above you and by how much_, on a phone that was not allowed the board —
  and the board now says it by name, by points and for everybody. What is left
  of `standingOf` is the place and the size of the room, which is the pair the
  persistent strip carries at every phase; its doc said the opposite and said it
  as doctrine

- **`not_implemented` is gone from the protocol.** It was the one code that
  existed for work that was not built yet, it stopped being sent four games ago,
  and it was still shipping a translated string in both locales. The rule that
  replaces it is in `docs/realtime-protocol.md`: a code exists when something
  sends it. Five documents describing it as a live marker were corrected with
  it, along with two gaps `00-bootstrap.md` still listed as open — an absent
  host has been visible to players and room creation has been rate limited for
  some time
- **There is a Dockerfile, and CI builds it.** Render still deploys from its own
  Node runtime and never reads the image; it exists for a host that wants one
  and for a production run on a laptop. `pnpm deploy` needs `--legacy` from
  pnpm 10 on, and the image reproduces the deployment's directory layout because
  `SERVE_GAME_FROM` resolves against the working directory. The CI job is what
  keeps a file nothing else builds from rotting unnoticed
- The server announces itself as Taverla rather than as the blind test, which it
  stopped being three games ago
- The game picker is on the lobby stage and in the settings fold, one at a time.
  While the room fills up the game is the decision everyone is waiting on, so it
  sits beside the QR code with the chosen game's pitch under it; once a round
  has run it is a setting like the countdown
- `useCreateRoom` holds the one trip to the network both front doors make. The
  shelf's page opens a room with nothing chosen, a game's page carries which,
  and the console either lands on is the same
- **One journey per door, rather than a fourth.** `full-game.spec.ts` goes
  through the front page and picks the game on the console — the ordinary way
  in — and `everyone-answers.spec.ts` keeps the shortcut. Writing it turned up a
  trap worth the comment it now carries: both pages have a "Create a room", so a
  click landing before the navigation opens a room with no game, and the failure
  surfaces a minute later at a launch that stays greyed out
- The third game moved four strings out of the first two's namespaces, which is
  the i18n rule's own test working: "would the second game show this
  unchanged?". The host's right/wrong pair is `host.verdict.*` where it was the
  bare buzzer's, and the field a simultaneous round is answered in — its label,
  its send, its "waiting for the others", its "as many goes as you like" — is
  `round.answer.*` where it was the blind test's. What stayed game-owned is what
  only that game can say: the halves, and "it was"
- `AskedQuestion` is one component on both surfaces, sized off the viewport
  rather than off which screen is rendering it. The question is read at four
  metres and in a hand, and two components would have been the same clamp twice.
  It is rendered by the console and by the player screen rather than inside the
  answer forms, which the console also shows — a seated host would have read the
  question twice
- `holdsTheAnswer` says whether the host still has what the round is judged
  against, over every arm of `HostRoundContent`. The verdict panel took a
  `HostTrack` and a `GameKind`, which is the same fact spelled twice and only
  the blind test's half of it
- The socket harness opens a room on the game its settings name. It opened one
  on a shelved game and moved it, because the quiz was served and not shelved;
  that gate closed when the quiz went on the shelf
- The host console is eight files where it was one. 602 lines held six
  components, and the five sets of controls a phase offers — the lobby's launch,
  the round's reveal, the two ways out of a reveal, the three out of a finished
  game — shared no state with each other and nothing but their props with the
  page. `HostActions` is now a switch over the phase and one file per branch,
  including the branch that answers nothing: while the floor is held the only
  decision left is the verdict, and the stage owns that
- **Line count turned out to be a poor proxy for a component worth cutting.**
  The two signals that predicted one here were an _asynchronous I/O routine_ and
  a _decision that deserves a test_ — recorded in `react-components.md`, along
  with the components the audit deliberately left long. `Stage` is 111 lines of
  phase branches that delegate to a panel each, and a file per branch to write
  `<RevealPanel />` is worse than the switch
- The line the setup fold shows while it is closed is `settingsSummary` in
  `@taverla/core/room/settings-summary`, and it has a test. It is not UI: it
  decides which of four fields a room has anything to say about — the game only
  when the shelf can name it, the source only for a blind test, the answer mode
  only where more than one is offered — and it reads the _draft_ source rather
  than the committed one, because the picker commits on the launch and a summary
  that waited would contradict the control above it
- `isShelvedGame` is `@taverla/core/room/shelved-game`. It sat beside the
  translation-key builders, which is where it was needed first rather than what
  it is about, and the summary was about to be its second definition
- `usePlaylistPreview` holds the picker's one trip to the network. The component
  keeps the draft it renders from, and the hook keeps what came back
- Four strips in the settings panel each spelled out the same round trip —
  `String()` on the way down, a lookup and a guard on the way back, because
  react-aria addresses a segment by string. `NumberChoice` says it once

### Breaking Changes

- `[Shared]` `settings.game` is **nullable**, `POST /api/rooms` no longer
  requires a game, and `PROTOCOL_VERSION` goes to 9. Opening on a default was
  the cheap answer and was rejected: the lobby summary and every phone would
  have named a game nobody chose, and "still deciding" could not be expressed at
  all. The nullable costs a null case at some fifteen sites and buys what this
  repo argues for everywhere else — the guard on `host.startRound` _is_ the
  narrowing that makes every downstream call type-check, exactly as
  `registerBuzz`'s guard is what produces the answer window.

  Three of those sites turned out to be reading the wrong field: `applyVerdict`,
  `timeOutBuzz` and the lockout button ask `round.content` which game they are
  in, because that is the game the round was _opened_ on. `settings.game` is
  what the room is set to next

- `[Shared]` `no_game_chosen` is the refusal a room with no game answers a
  launch with. Its own code rather than `wrong_phase`, because the phase is
  right — the lobby is exactly where this happens — and what is missing is a
  decision the host can make on the screen in front of them
- `[Shared]` A room may be opened on the quiz, and `PROTOCOL_VERSION` goes to 8
  — so a tab left open across the deploy reloads instead of meeting a round it
  cannot render. `shelvedGames` and `gameKinds` now hold the same three, which
  is what shipping every game looks like rather than a sign the distinction was
  unnecessary: it exists for the window between a game being served and having
  screens, and the quiz spent a stage in exactly that window
- `[Shared]` A player is told what they hold in every game, not only the blind
  test. `yourVerdict` carries the whole `Verdict` union where it carried the
  `halves` arm alone. The reasoning that narrowed it — a game judged on one
  claim has no half to hold — was true and beside the point: a claim the
  _server_ judges in silence needs the same feedback a pair of halves does, or a
  player who is already right keeps typing and the refusal they finally get
  reads as a lockout rather than as a win
- `[Shared]` A quiz round's answer becomes public as `revealedQuestion`,
  carrying the note as well — where the beach in the film actually is, why the
  record stood for forty years. It travels with the answer rather than beside
  it, because it gives the answer away
- `[Shared]` How a round is answered is an axis with its own settings, and
  `PROTOCOL_VERSION` goes to 7. `settings.mode` is a union discriminated on
  `kind`, beside `settings.game` and for the same reason: which game the room is
  playing and how it is answered are independent choices, and each owns settings
  the other cannot read. `answerWindowMs` moves into the buzzer arm, which makes
  `registerBuzz`'s guard against a hand-written buzz _be_ the narrowing that
  produces the window — a mode where nobody buzzes can no longer reach it. Built
  on one field rather than the two the threshold asked for, because the field was
  in the wrong place, and that is a different fault from a missing abstraction
- `[Shared]` A verdict is judged in the shape its game is judged in, and
  `PROTOCOL_VERSION` goes to 6. `Verdict` was the blind test's two booleans, so
  paying a charade with both of them true would have scored one claim twice. It
  is a union now — `halves` for two independent claims, `single` for one —
  `verdictKindFor` says which a game takes, and `applyVerdict` refuses a shape
  the current game is not judged in, because a host socket is as forgeable as a
  player's. `yourVerdict` stays the `halves` arm alone: banking is what having
  two of them means, and a game judged on one claim has no half to hold
- `[Shared]` A room is opened _for_ a game: `POST /api/rooms` carries which one,
  and the host lands on a console already set up. The shelf already had a door
  per game, so choosing again in the lobby was asking a question already
  answered — the picker there is for changing your mind. What a room may be
  opened for is `shelvedGames`, which is deliberately not `gameKinds`: the quiz
  has both its arms and no server behind them, and refusing it at the door beats
  refusing it at the first "start"
- `[Shared]` The room's settings and the round's content split by game, and
  `PROTOCOL_VERSION` goes to 4. `RoomSettings` and `RoundView` were the blind
  test wearing the room's name: what every game needs — answer mode, round
  count, countdown, auto-advance, when the round opens, the buzz, the lockout,
  the awards — stays on the room, and what the game _is asking_ moves behind
  `settings.game` and `round.content`, unions discriminated on `kind`. The
  host's secret half moves the same way, into one `currentContent` that keeps
  the reason `currentTrack` and `currentAudioUrl` were ever two fields: a seated
  host still loses the track and keeps the audio. Built now because a second
  game exists to measure it against, which is the only moment the shared shape
  is knowable — see `docs/game-catalogue.md`
- `[Shared]` A typed answer is one `guess` where it was a `title` and an
  `artist`. Two fields asked a player to know _which_ half they were holding
  before they could say it, and a typed round is won by firing the moment
  something surfaces

### Features

- `[Shared]` **A second game: a bare buzzer.** The server serves no content at
  all — no catalogue, no network call, no licensing question — and the room
  brings the charade, the quiz on paper or the lesson. What it guarantees is the
  one thing a room cannot do for itself: who pressed first. It is the case the
  seam was built for, and it disagreed with the first in four places, which is
  what a second case is for. Its one genuinely new rule is `locksOutOnMiss`: a
  blind test lockout expires when the clip does, but a charade has no such
  clock, so its host chooses whether a miss sits a player out and can reopen the
  field mid-round with `host.clearLockouts`. Everything else is deletions — a
  `content` arm carrying nothing but its name, a round timer that cancels
  instead of scheduling, and a reveal that is the scoreline alone
- `[Shared]` The settings stay within reach of a game already running. They lived
  in the lobby's fold, so the moment a game started they became unreachable — a
  host who wanted a longer countdown had to end the evening to get one. The fold
  moves to the host's footer, beside the volume, in every phase, and
  `host.updateSettings` lands on the round _after_ the one on screen. Three
  settings cannot wait to be read and the server refuses them while a round is
  in play: `answerMode`, because a simultaneous round is scored on the way out
  and a typed round switched to `choice` would pay a typed answer at a pick's
  rate; `game.kind`, which would leave `round.content` on the arm the screens are
  rendering; and `roundDurationMs`, which cut below the time already spent ends
  the round on arrival. The console greys those three with a line saying they
  wait — a courtesy, since the guard on the socket is the rule. The seat is the
  one thing kept to the lobby, because taking it reopens the socket and a
  re-seat mid-round would drop the answer being typed
- `[Shared]` The floor has a clock. Buzzing costs nothing on its own, so a fast
  thumb attached to an empty head could hold a whole room until the host
  intervened. `answerWindowMs` is how long the floor is held before the server
  takes it back, and `null` is the same feature read from the other end: the
  screens count _up_ from the buzz and the host decides when to cut in. Running
  out is the same outcome as answering wrong — no points, locked out, the round
  resumes — because that is what taking the floor and saying nothing cost
  everyone else, and because a pass with no lockout lets the same thumb take it
  straight back. Both screens read the same number, off the server's clock
  rather than a local timer started when the frame arrived
- `[Game]` Typing an answer is one field and as many goes as the clip allows. A
  guess is measured against the title and the artist independently — whichever
  it matches is banked — so "jean jacques goldman on ira" takes both and
  "daniel balavoine on ira" takes the title and still owes the artist. The pair
  pays 3 however it was reached, and the speed bonus ranks on the first guess
  that _banked_ something rather than on arrival, or being quickly wrong would
  buy a place in the queue. A pick stays one shot: four candidates with retries
  is the answer with extra steps. `yourVerdict` carries what the reader holds,
  scoped to them — without it a second guess is a guess at what to guess at, and
  everyone else's progress stays secret until the reveal
- `[Game]` A visual world, replacing the prototype's dark-with-a-neon-accent
  look: the screen is a title card, and the phase is the colour. Six saturated
  fields, one per phase, so the far side of a room knows where the game is
  before reading a word. Archivo self-hosted, hard edges, and the buzzer as the
  one round object because it is the one physical button
- `[Server]` One origin in production: Hono serves the built SPA with an SPA
  fallback, so `/play/K3M9` resolves on a cold load and the QR code's
  `location.origin` holds without a proxy or a second domain
- `[Game]` The host console runs an evening: a genre picker, audio scheduled
  against the server clock, a judging panel that takes one tap, a reveal with
  the cover art, running scores and a final board that keeps the players for
  another game
- `[Game]` The phone plays: a countdown synchronised with every other device, a
  buzzer that answers on the press rather than the release, an honest reason
  whenever it is dead, and the reveal on the small screen too
- `[Server]` Only songs a room will recognise. Deezer's popularity score is the
  one field that separates a hit from AI-generated lo-fi, and the floor is set
  from measurements: classics sit at 830k–990k, the junk at 25k–405k
- `[Game]` Twelve Deezer genre charts to choose from, so the evening is a few
  thousand well-known tracks rather than today's global top 100
- `[Game]` A volume slider, and a switch that chains rounds by itself — the
  wait is served by the server, because the host screen is exactly the tab most
  likely to be in the background when its timers get throttled
- `[Server]` The round engine: a track drawn without repeats, a countdown every
  device lands on together, buzzes ordered by arrival, the host's verdict, and
  the reveal. A wrong answer locks that player out and the clip resumes for the
  others from where the buzz stopped it, rather than ending the round
- `[Server]` A round survives what a party does to it — the buzzer holder
  locking their phone, the host reloading, a player being removed mid-answer
- `[Shared]` The wire contract: role-scoped message unions, room views, error
  codes, and a codec that strips host-only fields from player frames
- `[Server]` Hono server with a native WebSocket endpoint — room creation, host
  claiming, player seats that survive a reload, live roster broadcast, and a
  clock handshake answered before the socket has even introduced itself
- `[Server]` Deezer adapter behind a domain port, proxied because
  `api.deezer.com` answers without an `Access-Control-Allow-Origin` header
- `[Game]` One Vite SPA serving both surfaces by lazy route: join, host console
  with QR code and live roster, player screen with a buzzer that explains why it
  is disabled
- `[Shared]` Pure domain rules with tests — clock offset estimation, room-code
  alphabet, buzz eligibility, competition ranking, locale negotiation
- `[Game]` English and French, with no i18n library: the English dictionary is
  the key type, so a missing translation does not compile. Server error codes
  are translated client-side and the server's `message` is no longer rendered
- `[Game]` Light and dark themes, resolved in CSS so the first paint cannot
  flash the wrong ground — `data-theme` is stamped only for an explicit choice
- `[Game]` One menu in the corner of every screen — language, theme, the
  connection and the way home — so the phone that arrived from a QR code can
  reach all of it without a settings page, and no screen is a dead end
- `[Game]` The join form remembers what you like being called, so the second
  room of the evening costs one tap instead of typing a name again
- `[Game]` The room code can be copied, for the half of joining that is not a
  QR code: the host copies it and sends it to someone on a laptop
- `[Game]` A nickname set at display size wraps instead of leaving the screen.
  Twenty characters is legal and nothing makes them breakable, so the winner's
  name and the "{nickname} buzzed" heading could both push a sideways scrollbar
  onto the page — worst on the phone, which is exactly where a host running the
  room from their hand would see it
- `[Game]` A game ends on a name. The final screen already listed everyone
  ranked, ties and all — what it never did was say who won, so a room read a
  table instead of hearing a result. The winner is now the largest thing on the
  screen, ties are named rather than broken, and a game nobody scored in says
  that instead of crowning whoever sorts first. Past eight players the board
  goes to two columns, flowing downwards so a ranking still reads 1, 2, 3
- `[Game]` Pages settle in rather than appearing. Eight pixels and a fade,
  quieter than the reveal on purpose — a navigation must not borrow the weight
  of what a round pays out — and carried by the two layout mixins, so the six
  screens cannot drift and the seventh inherits it. Nothing inside a running
  round moves: that surface is timing people
- `[Shared]` The host can take a seat and play, which is what one phone in the
  middle of a table needs. Their screen stops being told the track the moment
  they do — the judge's copy and the speaker's copy were one field, and pulling
  them apart is what made it possible to withhold one and keep the other. Not
  offered in buzzer mode: that round needs someone reading the answer to judge
  it, and a judge who is also answering is not one
- `[Game]` The scoring is stated where there is time to read it: under the
  control that chooses the mode on the host, and on the phone while it waits for
  the game to start. Nothing new appears during a round — those are the two
  moments nobody is against a clock
- `[Shared]` Typing is the default. The buzzer gives the floor to whoever is
  quickest and leaves the rest of the room watching, which is the wrong default
  for a party where everyone came to play
- `[Shared]` A right pick pays one point where typing the pair pays three.
  Recognising the answer among four is not the act of producing it from nothing,
  and paying them the same made the easy mode the optimal one
- `[Shared]` Two more ways to answer, and one game rather than three. **Four
  choices** puts the same candidates on every phone — drawn from the room's own
  pool, because three soul tracks beside one chart hit is not a question — and
  **typing it** takes the title and the artist as two fields worth a point
  each, with a bonus for holding both. Both are everyone at once: the clip does
  not stop for an answer, and the round ends when the last player is in or the
  clip runs out. Speed is a rank among whoever got it right, +2 then +1, so
  being quickly wrong wins nothing. The reveal then shows what everybody said,
  which is most of the fun of the round being over
- `[Shared]` The anti-cheat rule is restated rather than relaxed for choice
  mode: a player is handed four candidates and one of them _is_ the answer,
  which is the game. Which one lives only in the server's round and reaches no
  frame — asserted over a whole round's transcript, and again at the codec
- `[Game]` Two front doors. `/` is Taverla's — it names the product and shows a
  shelf, laid out as a list rather than as a single title because the second
  game changes nothing there — and `/blindtest` is the game's own, where a room
  is opened. Typing a room code stays on the shelf: a code is a room, and the
  room knows which game it is running. No `game` field on the room and no
  registry: a union of one member is the abstraction `docs/game-catalogue.md`
  says to wait for
- `[Game]` The phone says the game is on hold whichever way the round is being
  answered. The reason travelled through the buzzer's own blocker, so a grid of
  four choices and a pair of text fields sat there looking answerable while the
  server had frozen everything
- `[Shared]` A host who walks away puts the game on hold instead of leaving it
  running in silence. Their browser is the room's speaker and its only judge, so
  a round without them burned clip time nobody could hear and hung on a verdict
  nobody could give. Everything time-driven stops, the clip keeps the seconds it
  had left, and the countdown is handed back whole rather than resumed late —
  its point is that every device lands on the first note together. No grace
  period, deliberately: freezing costs nothing and undoes itself, where waiting
  even five seconds spends five seconds of music on an empty room
- `[Game]` A screen for anything that throws, instead of a white page: the root
  route carries an error boundary offering a reload and the way home. Reload
  rather than retry, because the likeliest way to land there is a lazy chunk
  that stopped existing when the site redeployed under an open tab, and
  re-rendering asks for the same missing file
- `[Game]` The way in stays on the host screen for the whole game — a small QR
  and the code, in the corner. A room takes players at any phase, so someone
  arriving at the seventh round takes a seat and plays the eighth; the screen
  now says so
- `[Game]` The end of a game offers three ways on: another one with the same
  settings, back to the room to change them, or out to the home page
- `[Shared]` Several genres at once. The pool is every chosen chart merged, with
  a track that charts in two of them kept once — otherwise the overlap would be
  twice as likely to be drawn. Picking none means every genre, which is what the
  "all" stamp used to say and is now just the default state, and one chart being
  down thins the pool instead of killing the round
- `[Shared]` A difficulty, in three steps, from crowd-pleasers to what only the
  experts will name. It is the popularity floor the pool already applied, made
  adjustable — and it stays a Deezer number inside `deezer-client.ts`, because
  the room speaks in words a second catalogue would keep. The lobby's search
  preview carries it too, so what it counts is what the pool would hold
- `[Game]` The lobby sets the party: how many rounds, how long a clip runs, and
  how long the countdown lasts. All three were already carried by
  `host.updateSettings` and pinned to their defaults, so every evening was ten
  rounds of thirty seconds. The clip length is the one that changes how a room
  plays — thirty seconds is a long time to wait for people who knew it on the
  intro

### Improvements

- `[Server]` Everyone-at-once is no longer the blind test's alone. The whole
  simultaneous path — what a player has banked, how a guess is graded, when they
  are finished, what the round pays on the way out — was typed to two halves,
  which is one game's shape sitting on all of them. Stage 11 opened the seam on
  the host-judged buzzer and stopped there; this opens the other half.
  `pointsForSimultaneousAnswer` replaces the pair of halves-only prices and says
  the rule once: typing pays three where a pick pays one, in every game, because
  producing the answer from nothing is not the act of recognising it among four
- `[Server]` A quiz typed answer is matched against the whole of what was typed,
  which is where this game parts company with the blind test's matcher on
  purpose. Searching _inside_ a line is what makes one field honest when it
  holds two claims; a question holds one, and containment would pay a player who
  hedged — "trois ou quatre" contains the answer to how many languages
  Switzerland has
- `[Game]` The playlist follows the rest of the settings out of the lobby. It
  was a draft the launch committed, so once there was no launch left to press it
  had no way to apply and was hidden for the rest of the evening. Every control
  that opens a round now commits it first — the launch, "next round" and "play
  again" — which is the rule the lobby always had, read at the moment it means
  something. A source edited mid-clip cannot touch the round already drawn, so
  the picker stays reachable throughout
- `[Game]` A press answers on a touch screen. Every variant painted
  `[data-hovered]` and left `[data-pressed]` a two-pixel nudge — but
  `data-hovered` never fires on a touch device, and the reset already removes
  the browser's tap highlight, so on the phone most of these screens are aimed
  at, pressing anything changed nothing. The game card on the home page had no
  pressed rule at all. Whatever a hover paints, a press now paints too
- `[Game]` The settings panel opens and closes on an animation rather than
  blinking. The panel is a grid row going `0fr → 1fr`, because `height: auto` is
  not a length and will not transition; it works in both directions because
  react-aria collapses with `hidden="until-found"` — `content-visibility`, not
  `display: none` — so the box survives to be animated, and `allow-discrete`
  holds the hiding back until the row has finished closing
- `[Shared]` The answer matcher looks for each half _inside_ what was typed
  instead of only as the whole of it. It compared whole strings, so "jean
  jacques goldman on ira" found neither half — which is exactly what a room
  types into one field. The search is over runs of **whole words**, and that is
  the guard rather than a length threshold: `normalizeAnswer` drops whitespace
  on purpose, and on the bare string a title of `Hell` is inside `Michelle`
- `[Game]` The document says what the product is. The tab read "Blind Test", the
  page had no description, and a link pasted into a chat unfurled as a bare URL
  — which matters here more than search does, because this is a product people
  share by sending someone the link. Title, description, canonical, Open Graph
  and a Twitter card, plus a 1200×630 share image set in the product's own
  lettering on the lobby ground
- `[Game]` The favicon is from this design world rather than the one before it.
  It was still the prototype's rounded near-black tile with a neon-pink dot —
  the exact arrangement the design pass exists to refuse — and it survived that
  pass because nothing on screen shows it. A hard-edged `T`, cream on burnt
  orange, with a PNG beside it because iOS ignores an SVG icon
- `[Game]` `theme-color` matches the ground it is meant to hide the seam against.
  It was `#c2410c`, a colour in neither palette, and there was one of it where
  the two themes need two
- `[Game]` `robots.txt` keeps room URLs out of indexes. The SPA fallback answers
  200 on every path, so a code pasted somewhere public could put a dead room in
  a search result
- `[Game]` The lobby is a title card again. It stacked the QR card, the roster
  and eight strips of settings at one weight, which on a phone put the only
  action that matters — starting — at the bottom of a 2100px scroll. The setup
  folds behind one ruled row that says what it currently holds ("Top charts ·
  Type it · 10 rounds"), so the room code and the QR code get the screen back:
  1010px on a phone, and no scroll at all on a laptop
- `[Game]` A Deezer playlist can be tried before the evening rests on it. The
  source was a raw id field with no feedback, so a host who pasted the wrong
  number learned it on the first round; it now wears the same preview the
  search does, over the same route shape, and lists what the pool would hold
- `[Server]` A playlist id nobody can look up is told apart from a catalogue
  that is down. Deezer answers both with HTTP 200 and an `error` object, and
  collapsing them meant a typo read as "the server refused that"
- `[Game]` The corner menu says which build is running, asked for the first time
  it is opened. It is the deployment's commit rather than the tab's bundle,
  which is what "is my fix live?" is actually asking
- `[Server]` `POST /api/rooms` is rate-limited — 30 per address per ten minutes,
  the same window the sweeper clears an unjoined room in. Unauthenticated and it
  allocates a code, and the code space is the thing worth defending
- `[Game]` Translation keys are namespaced by who would reuse the string, not by
  the screen that renders it. `host.*` names a screen, and a host console shows
  both kinds — so the source picker, the genres, the clip length and the
  title/artist verdict moved to `blindtest.*`, while "Start the game" and
  "Volume" stayed. Inside `blindtest.*` a single answer mode takes the mode as
  its next segment, which is what keeps stage 09's two new modes from colliding
  with the buzzer's
- `[Game]` Every screen is laid out for the screen it is opened on. The home
  page and the nickname screen were the phone layout on a laptop — a 620px
  ribbon down the middle, tall enough to scroll, with the second way in below
  the fold on the very screen the host uses to make a room
- `[Game]` Starting the game is what commits the chosen music. Confirming a
  playlist and _then_ launching it was two decisions where the host made one,
  and it was the only control in the lobby that did not apply on selection
- `[Game]` Inputs have a material of their own — paper behind the same ink edge
  every control carries — instead of the bare `--cut` block that belongs to the
  things you only look at. An input is never taller than the button that
  submits it
- `[Game]` An icon family, authored rather than installed, drawn on the stem
  weight of the type beside it. A glyph never travels without its word
- `[Game]` A `small` control size. Every secondary action in the product was a
  52px block, which is why each of them read as a second primary action

### Fixes

- `[Game]` Changing game gives the new one its own settings. It kept the room's,
  so a table coming off the bare buzzer landed on a blind test in buzzer mode
  with no round limit — the buzzer's settings worn by a game that has better
  ones. The three a game gets a say in change over; the countdown and the
  auto-advance are the host's and survive
- `[Game]` The volume slider answers a press. The rail and the thumb had no
  cursor of their own, so a control you drag looked like text, and the press
  state was spent dimming the thumb — under the fingertip parked on top of it,
  which is the one place nothing can be seen. Both take `pointer`, and the thumb
  grows at full ink instead: dimming reads as disabled, which is the rule the
  choice strips already follow
- `[Game]` A player holding one point reads "1 point", not "1 POINTS". The word
  was an invariant string beside a score the markup printed itself, so every
  game showed it wrong in both languages at every score of one. The final board
  had the mirror of it: two keys chosen with `topScore === 1`, which is the
  English rule applied to French — and French counts zero as singular, so it was
  wrong at zero too, on the biggest screen in the room. One key, one call, and
  the plural rules come from the locale
- `[Game]` A setting changed while the socket is away is no longer swallowed.
  The launch actions were already disabled without one, but the answer mode,
  difficulty, round count, clip and countdown each wrote a frame into a closed
  socket: the strip showed the new value, the server never heard it, and the
  next snapshot put it back with nothing said. The volume is exempt on purpose —
  it never leaves the host's machine
- `[Game]` A disabled choice strip looks disabled. It carried no `[data-disabled]`
  rule at all, so a control that answered nothing looked exactly like one that
  would. Ruled, never dimmed, like every other disabled control here: the
  selected stamp drops its ink ground and keeps the ink as an edge, so nothing
  loses contrast and a host reading their settings over a dead socket can still
  see which one is on
- `[Game]` The app grows past the screen it was opened in. `html`, `body` and
  `#root` were pinned to the viewport's height, so a lobby taller than a laptop
  still scrolled on a desktop browser but stopped following the viewport on a
  phone once the URL bar retracted — the footer's controls were the last thing
  on the page and the first thing out of reach. `min-height: 100dvh`
- `[Game]` A response that is not JSON no longer throws past the API client.
  A host waking a sleeping instance answers the first request with its own HTML
  holding page, and `response.json()` sat outside the `try`
- `[Game]` Pressing the buzzer again after buzzing no longer opens Android's
  "search for SALON" sheet over the game. A press the browser will not act on —
  a control disabled because you already used it — fell through to a text
  selection, and the nearest text was the room header
- `[Game]` The press highlight follows the buzzer instead of drawing a rectangle
  around it. It is the browser's own, it tracks the element's box rather than
  its radius, and every control already answers a press in its own shape
- `[Game]` The last reveal offers "See the results" rather than "Next round"
  beside "End the game". The server has always ended the game instead of opening
  a round past the last one; the host was choosing between a button that did
  something else than it said and one that read as walking out
- `[Game]` The QR card says what to do with it. The room code beside it has
  always been named by the button that copies it, and the card had nothing — an
  address under a glyph says where, not that scanning is the way in. Both
  captions existed in the dictionary and neither was rendered
- `[Game]` The reveal reads in the order it is written. "It was" opens a
  sentence, and it sat _under_ the title it opens on both the host screen and
  the phone, so the answer arrived before the words introducing it
- `[Game]` A room code the alphabet cannot contain is refused by naming the
  characters — `O`, `I`, `S`, `Z`, `0`, `1`, `2` and `5` are all excluded, and
  typing four digits used to be answered with "a room code is 4 letters and
  digits", which is both untrue and unactionable
- `[Game]` The host console no longer leaves an unhandled `AbortError` in its
  console every round. A `play()` cut short by the next `load()` rejects, and so
  does one an autoplay policy refuses; neither is actionable
- `[Game]` A room that is gone says so and offers the way out, instead of
  reading "Reconnecting…" forever over buttons that silently do nothing. The
  socket already stopped retrying on a fatal error; nothing on screen said it,
  because "given up" and "about to retry" were the same state
- `[Game]` The launch says why it is refusing. It has always needed a player in
  the room and has always said so only through the roster on the far side of the
  screen, which is too far from a greyed control to read as its reason
- `[Game]` Enter submits the track search. The field and its button sat loose in
  a section with no form, so the only way to search was to aim at the button
- `[Game]` Nothing user-facing assumes a phone any more. The room code is shown
  so it can be read aloud and typed, which is how a laptop in the same room
  joins — a phone is the common case, never the contract
- `[Game]` Taking a seat no longer throws off a secure origin.
  `crypto.randomUUID` exists only in a secure context, and testing on real
  devices over the LAN is plain HTTP on an IP address. Copying the room code
  hits the same wall and has the same answer

### Internal

- The question bank is built by a script that is committed with it,
  `pnpm --filter @taverla/server questions:build`. It reads OpenQuizzDB's public
  packs, folds their twenty-eight rubrics onto the six a phone can show, and
  translates their French keys — `réponse`, `propositions`, `anecdote` — into
  the English ones `question.ts` declares. It refuses two rubrics **with reasons
  written down**, because a rubric that simply went missing reads as an
  oversight: QUADRIQUIZZ asks for four answers and its packs carry one, and a
  MOTS CROISÉS clue names the length and the first letter. It also checks, per
  question, that there are exactly four propositions with the answer among them
  rather than trusting it — 1 708 questions, zero rejections
- There is no OpenQuizzDB API to take. `api.php` and `api_config.html` soft-404
  onto the landing page and the old data mirror is a parked domain; what they
  publish now is downloads. The stage plan's "fallback" was the only option, and
  the better one — a bundled asset cannot go down mid-party
- `playedTrackIds` is `playedContentIds`. A room remembers what it has already
  asked, and half of that is no longer tracks
- `not_implemented` is used nowhere. It existed so a half-built stage could
  answer honestly instead of borrowing a code that meant something else, and the
  protocol rule said it should shrink to nothing as the stages landed
- Everything Playwright owns lives in `e2e/`. The config moves in beside the
  specs it configures, and the two files that are _not_ tests move under
  `e2e/support/` — `deezer-stub.ts` most of all, which is a fake upstream
  service rather than a spec and sat between two of them in an alphabetical
  listing. `ls e2e` now answers "which journeys exist?" and nothing else. The
  directory stays package-less on purpose: a suite earns a `package.json` when
  it needs a dependency nothing else in the repo needs or a lifecycle hook, and
  this one needs neither. Worth knowing before the next move — `webServer.cwd`
  defaults to the config's directory while `outputDir` defaults from the
  process's, so the stub's command became relative and the traces CI collects
  did not move
- `[Shared]` A translation knows what a count does to a sentence. The dictionary
  was `Record<TranslationKey, string>` interpolated from
  `Record<string, string | number>`, which checks nothing: a misspelled value
  name rendered `{count}` on a screen and a number printed however JavaScript
  felt like it. Placeholders now carry a type, and the type decides both what
  the caller must pass and what the dictionary owes alongside the message —
  `{n:plural}` and `{n:enum}` choose between alternatives so they take them
  through `defineTranslation`, while `{n:number}`, `{at:date}` and `{items:list}`
  only configure a formatter `Intl` already defaults correctly, so a bare string
  is the whole message. There is no empty options object anywhere. A count
  declares `plural` the moment _any_ locale inflects around it, which is why
  English writes only `other` where French writes both. Adapted from Stargazer's
  lib with two deliberate departures: `defineTranslations` refuses a bare string
  that declares a plural — upstream it compiles, throws at substitution, is
  swallowed, and puts the raw key on screen — and `DotPath` counts its recursion
  down, because the lib is generic over the dictionary rather than reading a
  registered one and TypeScript gives up with TS2589 without a floor
- `[Game]` Both dictionaries are nested objects, and a key is the dotted path to
  a leaf. The 128 call sites did not move: a dot path is the same string a flat
  key was, so `DotPath` hands back the same literal union and
  `` `error.${code}` `` stays assignable. Three keys were renamed because a
  branch cannot also be a leaf — `host.answerWindow.label`,
  `host.roundCount.summary` and `preferences.theme.label`. When a group needs a
  name of its own, that name is a child of it
- `[Game]` The strings a _mode_ owns left the game that happened to ship first.
  `blindtest.buzz.*` is `buzz.*`, `blindtest.round` is `round.*`, and
  `blindtest.answerMode.*` belongs to the host console. The namespace rule was
  already right and simply had nothing to answer against; what stays inside a
  game's prefix is what only that game can say, and "It was" needs an it
- `[Shared]` `pointsFor` stayed with the shell rather than moving to the blind
  test's directory as the plan had it. It reads either shape of verdict and
  belongs beside `isMiss`, `verdictKindFor` and `nothingScored`;
  `blindtest/typed-answer.ts` took what knows an answer has a title and an artist
- `[Server]` `isRoundInPlay` replaces the socket handler's own set of the three
  phases a round is open in. Same three phases, under a name that only fitted
  the reveal — and `reshapesRound` beside it is the list of settings that round
  is built on
- `[Server]` `pnpm dev` starts the server again. `tsx watch` spawns the script
  as a child process, and under `pnpm --parallel` that child never ran: no
  output, nothing listening on 3100, and a Vite proxy refusing every `/api` and
  `/ws` call. Run on its own it was fine, which is what made it look like a
  local quirk for as long as it did. Node's own watcher has no such indirection:
  `node --watch --import tsx src/index.ts` — Node watches and restarts, tsx is
  only the loader that resolves TypeScript and the `@/` aliases
- `[Server]` Production runs a bundle, not `tsx`. `tsdown` emits one
  `dist/index.mjs` with the workspace packages inlined — they ship as TypeScript
  source, so anything leaving them external would only start under a loader. It
  does not fix the cold start, which is container scheduling; it removes a dev
  tool from the runtime
- `[Shared]` `TrackSearchResponse` is `TrackListResponse`, and its `results` are
  `tracks`. The same shape now answers both the search and the playlist preview,
  and a name that says "search" on a playlist route is a name that lies
- `[Shared]` The game is covered end to end. The socket suites share a harness
  that boots the real server on an ephemeral port: the host-only guard, the
  fatal hang-up, a reloading player reclaiming their seat and score, and the
  clock handshake landing a countdown on a device four seconds out. Two
  Playwright journeys drive the two screens — a whole round across two contexts,
  and the screen a dead socket leaves behind — on ports of their own against a
  stubbed catalogue. `pnpm validate` runs the lot
- `[Game]` Design-system wrappers extend the react-aria props they wrap rather
  than re-declaring a subset, merged through a `composeClassName` helper
- `[Game]` `Button` and `Link` share one control mixin and one
  `control-appearance` module, so a size or a variant — its name, its
  documentation and its default — is declared once rather than twice; a pending
  button overlays a `Spinner` on a transparent label rather than replacing it,
  which keeps the box — and the accessible name — unchanged
- `[Game]` react-aria's `RouterProvider` wired to react-router in the app shell,
  so an `href` navigates client-side instead of reloading and dropping the socket
- Cross-project seams documented in `docs/game-catalogue.md`: the blind test is
  the first game on a shared party-game shell, not the whole product
- pnpm workspace on TypeScript 7, Biome 2.5.7, Vitest 4, React 19 with the React
  Compiler enabled
- `@babel/core` held at 7.x: the React Compiler cannot parse Babel 8's AST for a
  destructured parameter with a default, and it bails silently
- Staged build plan under `docs/plans/`, project conventions under `.claude/`
