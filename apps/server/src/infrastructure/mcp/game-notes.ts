import type { GameKind } from '@melee/protocol/game'
import type { GenreId } from '@melee/protocol/track'

const GENRE_NAMES = {
  52: 'French songs',
  106: 'Electro',
  113: 'Dance',
  116: 'Rap and hip hop',
  129: 'Jazz',
  132: 'Pop',
  144: 'Reggae',
  152: 'Rock',
  165: 'R&B',
  169: 'Soul and funk',
  197: 'Latin',
  464: 'Metal'
} as const satisfies Record<GenreId, string>

const GENRE_LIST = Object.entries(GENRE_NAMES)
  .map(([id, name]) => `${id} ${name}`)
  .join(', ')

const HOME_COUNTRY_NOTE =
  '`homeCountry` is the table’s country as a three-letter ISO code — "FRA", "PRT" — whose own content is dealt beside everyone’s; null deals everyone’s alone. `homeContent` says what that table does with its own: "beside" (the default), "only" its own until spent, or "none".'

/**
 * Each game in a sentence or two, for an assistant composing an evening: what
 * the table does in a round of it. English whatever the evening's language,
 * because the reader is the assistant, never the room.
 */
export const GAME_NOTES = {
  atlas:
    'Names a place that every player pins on a map, paid by the kilometre to its border — or shows a place for the table to name.',
  blacksquare:
    'Hides three to nine answers of a broad theme behind a grid, beside one black word that costs whoever lands on it the round; the less obvious answers pay more.',
  blindtest:
    'A clip plays on the room’s speaker and the players name the title and the artist — or the film, on a film score. Each entry picks its source: genre charts, decades and film scores side by side, a free search or a Deezer playlist. Answered on four candidates, typed, on the buzzer, or staked — each player choosing two candidates, four or none, a right answer paid 40, 60 or 100 — which the host sets in the room.',
  buzzer:
    'A bare race for the floor with no content of its own: the host brings the question — a charade, a quiz on paper — and judges the answer.',
  challenge:
    'Played at the table, off every screen: the wall shows a line — dealt, or the host’s own — and the host places the first three.',
  estimate:
    'Asks for a number — a population, a height, a length, a price — that every screen estimates, each paid by how close it lands.',
  fiveclues:
    'Hides a country, a person, a fictional character, a film, an animal or a landmark behind five clues that open one after another, hardest to obvious, each a precise fact — a country’s written fact, its size beside a well-known country, outline, largest cities, flag and capital, every other subject’s written by hand, the last sometimes a photograph; every player answers when they dare, paid more the earlier the clue. On the buzzer, the host judges the country said aloud and the first right answer ends the round.',
  higherlower:
    'The estimate played the other way, picked under its card: deals a pair of those numbers a round — two rivers, two cities — and pays every player who picks the larger one.',
  innerclock:
    'Everyone counts a number of seconds in their head, on screens where nothing moves, and presses once; paid by the gap to the target.',
  lights:
    'The reflex race played the other way, picked under its card: a grid of nine cells, three by three, on every screen: a square comes up in one, and every player chases the same run of squares for twenty seconds, hitting as many as they can; now and then a cross comes up with it and locks the grid of whoever taps it for a second. Paid by hits against the round’s best.',
  longestword:
    'Draws nine letters on every screen; every player types the longest word they can make from them, each letter used once, and is paid by its length against the longest the draw held.',
  makenumber:
    'Deals six number tiles and a target from 101 to 999 on every screen; every player builds a calculation from the tiles, each used once, and is paid by how near it lands — an exact hit pays the whole round.',
  matchsticks:
    'Draws an equation or a number in matches that one moved match fixes, moved on every screen and judged by the server.',
  mostlikely:
    'Puts up a line about one of the people at the table that everyone votes on with a seat; the ballots that went with the room are paid. Flat with fewer than three players.',
  mysteryword:
    'Hides a word of five to eight letters, its first letter shown; every player has six tries on their own screen, each coloured letter by letter, and a word found in fewer tries pays more.',
  pairsbrawl:
    'One board of face-down cards every player turns at once; two alike are the pair of whoever turned them, a card shown by one player is held by nobody else until it turns back. Paid by the pairs each won over the best; past eight players the room plays in waves of eight.',
  petitbac:
    'Deals a letter and a sheet of categories everyone fills on their own screen, then the room votes on what counts; a word nobody else wrote pays double.',
  puzzles:
    'Three puzzle boards a round, easy to hard, the same for every player, each solved on their own screen; a cleared board pays its share of the round, and at the bell the board in hand pays by how much of its way was covered.',
  quiz: 'Questions from banks bundled in French, English and European Portuguese, by subject and difficulty, plus rubrics: flags, emoji rebuses, capitals, country outlines, logic and questions a child can answer. Answered like the blind test: four candidates, typed, the buzzer, or staked on two, four or none.',
  reflex:
    'A race against a screen about to change colour; a press before it changes is a false start and costs the round.',
  rush: 'A pot climbs on every screen and each player takes it with one press, paid what it held; whoever is still in when it bursts gets nothing, and so does the last player left in once every other has taken.',
  scale:
    'Two silhouettes side by side, one at the wrong size; every player resizes it on their own screen until it is to scale with the other, paid by how close the ratio lands.',
  slate:
    'A private answer sheet on every screen that the host marks on the wall, one item at a time; the host prepares the items.',
  swatch:
    'Shows a colour for a few seconds and has every screen rebuild it, paid by how far off it lands.',
  thinkalike:
    'Puts up a prompt — a red fruit, something you find in a fridge — that every player answers with one word on their own screen; each is paid by how many of the others wrote the same, and the host may merge two answers the table calls one.',
  timeline:
    'Deals five dated events that every player puts in order on their own screen; the years are held back until the reveal. `themes` (history, film, culture, science, tech, music, sport) and `eras` (before1800, from1800, from1950, since2000) narrow what is dealt, every one by default.'
} as const satisfies Record<GameKind, string>

/**
 * What a game's settings mean where their names and defaults do not say it,
 * `null` where they do. The protocol's schemas carry no field docs into the
 * JSON Schema, so these are the assistant's only source.
 */
export const SETTING_NOTES = {
  atlas:
    '`places` lists the sets a round may be drawn from — "countries", "frenchCities", "portugueseCities", "worldCapitals" — one drawn per round; a city set is placed on that country’s own map. `direction` is "place" (the room names a place, every player pins it) or "name" (the map shows a place, the players name it — the only direction a choice, typed or staked mode plays).',
  blacksquare: `\`answerCount\` is how many of the theme’s answers a round hides, 3 to 9. \`domains\` (food, nature, home, culture, leisure, world) narrows its themes, every one by default. \`doublesLoneFinds\` pays double a cell one player alone found, in a typed round only — a spoken round has one team guessing. ${HOME_COUNTRY_NOTE}`,
  blindtest: `\`source\` is what the clips are drawn from. The default, \`{ "kind": "catalogue", "crossesGenres": true, "decades": [], "genres": [], "hasCharts": true, "hasFilmScores": true }\`, mixes three strands: \`hasCharts\` the genres' charts today, \`decades\` the decades' hits, \`genres\` Deezer genre ids (${GENRE_LIST}) narrowing the charts and, while \`crossesGenres\` is true (the default), the decades too — \`{ "decades": ["1980s"], "genres": [152] }\` is then the rock of the eighties, and a genre plays only the decades it holds (jazz none, so jazz is the charts alone); with \`crossesGenres\` false the genres narrow the charts alone, each round the rock charting today or any eighties hit, which needs \`hasCharts\`, \`hasFilmScores\` film and series scores, \`hasClassics\` (optional, false by default) the decades' best-known songs alone, whatever the difficulty, \`hasChildrenSongs\` (optional, false by default) Disney and animated films' songs, nursery rhymes and children's hits, dubbed in the table's own language where its \`homeCountry\` has dubs, whatever the difficulty; for \`genres\` and \`decades\` an empty list is every one, a null \`decades\` leaves the strand out, and at least one strand stays in. \`clipWindowMs\` (500–5000, or null for the whole clip) is a **flash**: the room hears that much of the clip from ten seconds in, then answers in silence for the rest of \`roundDurationMs\` — the classics with 1000 is the flash a table plays. \`{ "kind": "search", "query": "…" }\` takes any free query of up to 120 characters — an artist, a film, "french rap 2000s" — and \`{ "kind": "playlist", "playlistId": "…" }\` a Deezer playlist id: those two make a blind test about anything. A list of tracks is not offered — it would need ids an assistant cannot know. ${HOME_COUNTRY_NOTE}`,
  buzzer:
    '`locksOutOnMiss` sits a player out for the rest of the round after a wrong answer: one go each keeps a loud room honest, an open field suits "name five…".',
  challenge: null,
  estimate: `\`topics\` lists what a round may ask, one drawn per round: "population", "area", "height" (summits and buildings), "length" (rivers) and "price". ${HOME_COUNTRY_NOTE}`,
  fiveclues: `\`clueDurationMs\` is how long each clue stays open, 5 to 30 seconds; the next opens early once every player still looking has answered on it. Every screen reads the clues and the four names in its own language, and a typed answer counts in any. \`subjects\` lists what a round may hide, one drawn evenly per round: "country", "person", "character", "film", "animal" and "landmark". ${HOME_COUNTRY_NOTE}`,
  higherlower: HOME_COUNTRY_NOTE,
  innerclock:
    'Nothing to set: the target is drawn between 20 and 60 seconds each round.',
  lights:
    '`windowMs` is how long the board stays lit, 15 to 30 seconds. `hasTraps` lights a trap beside about one light in four, which darkens the board for a second when hit.',
  longestword:
    '`language` is the dictionary the nine letters are solved against and every word is checked against, "fr", "en" or "pt", whatever each screen speaks: the table plays one dictionary.',
  makenumber: null,
  matchsticks:
    '`goals` lists what a round may ask, one drawn per round: "equation" fixes a false equation by moving one match, "biggest" makes the biggest number one move allows, "smallest" the smallest.',
  mostlikely: null,
  mysteryword:
    '`wordLengths` lists the lengths a hidden word may have, 5 to 8 letters, one drawn per round. `language` is the dictionary the word is drawn from and every try is checked against, "fr", "en" or "pt", whatever each screen speaks.',
  pairsbrawl:
    'Nothing to set: the board grows with the players on it, and runs until its last pair, two minutes at most.',
  petitbac:
    '`categories` is null to draw `categoryCount` categories every round, or a fixed list of 3 to 10 played every round, each `{ "kind": "own", "label": "…" }` (40 characters at most) or `{ "kind": "bank", "key": "…" }` (one of the bank’s keys, in the defaults). `categoryCount` is ignored for a fixed list, and `difficulty` applies to drawn categories only. `excludedLetters` are never dealt; `stopsWhenFull` lets a player whose every line is filled close everyone’s sheet.',
  puzzles:
    '`puzzles` lists the puzzles dealt, one a round, taken in turn: "slidingBlocks", "pipes", "tiling" and "slidingTiles" (a flag cut in nine). `roundDurationMs` is how long the three boards stay open, 30 to 300 seconds.',
  quiz:
    '`categories` lists the subjects a round may be drawn from, the rubrics among them — "flags", "capitals", "silhouettes" (a country’s outline, or a landmark, character or animal drawn as one), "rebus" (a title in emojis), "logic" (figures, sequences, gears and riddles, worked out rather than known), "kids" (questions a ten-year-old answers beside the adults); empty is every subject. `language` is the bank the questions are dealt from, "fr", "en" or "pt"; the flags, capitals, outlines and logic are dealt whatever it is, each screen reading them in its own language. ' +
    HOME_COUNTRY_NOTE,
  reflex: null,
  rush: 'Nothing to set: the burst is drawn between 10 and 100 points each round.',
  scale:
    '`roundDurationMs` is how long the figure stays to be resized, 10 to 60 seconds; the round closes early once every player has sent.',
  slate:
    '`labels` names the sheet’s items, by index — public on every screen, 12 characters at most, unique, null for a plain number. `itemCount` is how many items a sheet opens with, not a cap: the host adds more during the round.',
  swatch:
    '`showMs` is how long the colour stays up; `roundDurationMs` is the time to rebuild it once it has hidden, the showing not counted.',
  thinkalike:
    '`language` is the wording every prompt is dealt in, whatever each screen speaks: the table matches words, so it writes in one language.',
  timeline: HOME_COUNTRY_NOTE
} as const satisfies Record<GameKind, string | null>
