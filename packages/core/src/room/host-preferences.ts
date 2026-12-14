import type { GameKind } from '@melee/protocol/game'
import type { Locale } from '@melee/protocol/locale'
import type { RoomSettings } from '@melee/protocol/room'
import { EVERY_STRAND } from '@melee/protocol/track'

import { lengthOnTrack } from '../board/track-finish'
import { questionLanguageFor } from '../quiz/question-language'
import { homeCountryFor } from './home-country'
import { followedByLineUp, lineUpHolds } from './line-up'
import { setModeOf } from './line-up-modes'
import { type GameSetup, movedToEntry } from './room-settings'
import { rewoundToFirstRow } from './running-order'

/**
 * What one host keeps between rooms, split on the seam `movedToGame` turns on: a
 * game answers four of the room's settings, so those are remembered per game
 * and everything else is remembered once.
 *
 * That is why `roundCount` and `autoAdvanceMs` sit on the game's side of the
 * line despite being room settings. A host who lengthened the countdown meant it
 * for every game; a host who set the quiz to twenty rounds did not mean it for
 * the slate, and neither did the one whose bare buzzer runs until they stop it.
 * Nor did the one who held the reveal twenty-five seconds so a quiz note could be
 * read aloud mean it for a reflex race, which has nothing to read.
 */
export type HostPreferences = {
  /** What this host last left each game set to; absent until they have played it. */
  games: Partial<Record<GameKind, GameSetup>>
  /**
   * Everything no game answers — the teams and the board among it —
   * so it survives every switch and opens every table, one game or several.
   * Not the line-up nor its order, which are this evening's: the home shelf
   * ticks the next table's games, and its variants and running order are
   * dealt again tonight.
   */
  room: Omit<
    RoomSettings,
    | keyof GameSetup
    | 'lineUp'
    | 'lineUpAt'
    | 'lineUpDeals'
    | 'lineUpModes'
    | 'lineUpName'
    | 'lineUpTours'
    | 'runningOrder'
  >
}

/**
 * The same preferences, with the quiz asking and the mystery word spelling in
 * the language this host reads today, and the games that deal a country's own
 * content sat in this host's country. A remembered language is most often the
 * one a door read off another interface rather than anybody's choice, and a
 * room opened in French that draws English questions or words is the wrong
 * game. A host who wants the other bank picks it in the room, and keeps it
 * until they leave the console.
 */
export const askedIn = ({
  locale,
  preferences
}: {
  locale: Locale
  preferences: HostPreferences
}): HostPreferences => {
  const language = questionLanguageFor(locale)
  const homeCountry = homeCountryFor(locale)
  const {
    blacksquare,
    blindtest,
    estimate,
    fiveclues,
    higherlower,
    longestword,
    mysteryword,
    quiz,
    thinkalike,
    timeline
  } = preferences.games
  const games = { ...preferences.games }

  if (blindtest?.game.kind === 'blindtest') {
    games.blindtest = { ...blindtest, game: { ...blindtest.game, homeCountry } }
  }

  if (estimate?.game.kind === 'estimate') {
    games.estimate = { ...estimate, game: { ...estimate.game, homeCountry } }
  }

  if (higherlower?.game.kind === 'higherlower') {
    games.higherlower = {
      ...higherlower,
      game: { ...higherlower.game, homeCountry }
    }
  }

  if (timeline?.game.kind === 'timeline') {
    games.timeline = { ...timeline, game: { ...timeline.game, homeCountry } }
  }

  if (blacksquare?.game.kind === 'blacksquare') {
    games.blacksquare = {
      ...blacksquare,
      game: { ...blacksquare.game, homeCountry }
    }
  }

  if (fiveclues?.game.kind === 'fiveclues') {
    games.fiveclues = { ...fiveclues, game: { ...fiveclues.game, homeCountry } }
  }

  if (quiz?.game.kind === 'quiz') {
    games.quiz = { ...quiz, game: { ...quiz.game, homeCountry, language } }
  }

  if (mysteryword?.game.kind === 'mysteryword') {
    games.mysteryword = {
      ...mysteryword,
      game: { ...mysteryword.game, language }
    }
  }

  if (longestword?.game.kind === 'longestword') {
    games.longestword = {
      ...longestword,
      game: { ...longestword.game, language }
    }
  }

  if (thinkalike?.game.kind === 'thinkalike') {
    games.thinkalike = {
      ...thinkalike,
      game: { ...thinkalike.game, language }
    }
  }

  return { ...preferences, games }
}

const isEvening = (settings: RoomSettings): boolean =>
  settings.lineUp.length > 1

/**
 * What this host last left `game` set to, and `null` when that is nothing
 * usable.
 *
 * A key and the arm filed under it can disagree — this is read back out of the
 * browser's own storage, which anyone can edit — and an arm that contradicts its
 * key is dropped rather than trusted. Trusting it would have the host press Quiz
 * and get a blind test.
 *
 * A blind test comes back on every strand, whatever it was last played on. The
 * catalogue is tonight's music, like the line-up is tonight's games: an evening
 * that closed on film scores — a ready-made one does — opened every blind test
 * after it on film scores alone, and a table playing one game expects all of it.
 */
export const rememberedSetupFor = ({
  game,
  preferences
}: {
  game: GameKind
  preferences: HostPreferences | null
}): GameSetup | null => {
  const setup = preferences?.games[game]

  if (setup === undefined || setup.game.kind !== game) {
    return null
  }

  return setup.game.kind === 'blindtest'
    ? { ...setup, game: { ...setup.game, source: EVERY_STRAND } }
    : setup
}

/**
 * The settings a replay opens on, as this console plays it: the room's rewind
 * (`rewoundToFirstRow`), with the first row's game answered the way this host
 * last left it, as every draw of the evening is. The room rewinds onto the
 * mode the entry opens on because the host's word on each game is on the
 * console alone. One game played again keeps its room as it was.
 */
export const replayedSettings = ({
  locale,
  preferences,
  settings
}: {
  locale: Locale
  preferences: HostPreferences | null
  settings: RoomSettings
}): RoomSettings => {
  const rewound = rewoundToFirstRow(settings)
  const at = rewound.lineUpAt
  const entry = at === null ? undefined : rewound.lineUp[at]

  if (!isEvening(rewound) || at === null || entry === undefined) {
    return rewound
  }

  return movedToEntry({
    at,
    locale,
    remembered: rememberedSetupFor({ game: entry.kind, preferences }),
    settings: rewound
  })
}

const restoredTable = ({
  preferences,
  remembered,
  settings
}: {
  preferences: HostPreferences
  remembered: GameSetup | null
  settings: RoomSettings
}): RoomSettings => {
  const table = { ...settings, ...preferences.room }
  const isVariant = (game: GameKind) =>
    settings.lineUp.filter((entry) => entry.kind === game).length > 1
  const lineUp = settings.lineUp.map((entry) =>
    isVariant(entry.kind)
      ? entry
      : (rememberedSetupFor({ game: entry.kind, preferences })?.game ?? entry)
  )

  return {
    ...table,
    game:
      settings.lineUpAt === null
        ? settings.game
        : (lineUp[settings.lineUpAt] ?? settings.game),
    lineUp,
    mode:
      (settings.lineUpAt === null
        ? null
        : setModeOf({ at: settings.lineUpAt, settings })) ??
      remembered?.mode ??
      settings.mode
  }
}

/**
 * The room as this host would have left it. It is applied *over* the settings
 * the room opened on rather than replacing them, so anything never remembered
 * keeps what the door decided — the question language above all, which the door
 * reads off the host's own interface.
 *
 * The teams and the board are this host's on any table. A table of several
 * keeps its own length and hold, and takes each entry's game settings and
 * answer mode from the host, as `movedToEntry` answers every later switch —
 * save a game ticked twice, whose variants were each set on purpose and would
 * all come back as the same one. Teams that would refuse a game ticked — a
 * table answering aloud over a slate — give way to the door's.
 */
export const restoredSettings = ({
  preferences,
  settings
}: {
  preferences: HostPreferences
  settings: RoomSettings
}): RoomSettings => {
  const remembered =
    settings.game === null
      ? null
      : rememberedSetupFor({ game: settings.game.kind, preferences })

  const restored = isEvening(settings)
    ? restoredTable({ preferences, remembered, settings })
    : followedByLineUp({ ...settings, ...preferences.room, ...remembered })

  const raced = {
    ...restored,
    roundCount: lengthOnTrack({
      roundCount: restored.roundCount,
      settings: restored
    })
  }

  return lineUpHolds(raced) ? raced : { ...raced, teams: settings.teams }
}

/**
 * The same preferences with what the room is set to now folded in. The rest
 * pattern is the seam itself: whatever `RoomSettings` grows that no game answers
 * joins `room` without an edit here.
 *
 * A room still deciding what to play remembers nothing per game — there is no
 * game to file it under, and its `mode`, `roundCount` and reveal hold are the
 * shell's placeholders rather than anybody's choice.
 *
 * A table of several files how each game was answered, and the teams and
 * board as any table does — but not its length or its hold, which were the
 * table's.
 */
export const rememberSettings = ({
  preferences,
  settings
}: {
  preferences: HostPreferences | null
  settings: RoomSettings
}): HostPreferences => {
  const {
    autoAdvanceMs,
    game,
    lineUp,
    lineUpAt,
    lineUpDeals,
    lineUpModes,
    lineUpName,
    lineUpTours,
    mode,
    roundCount,
    runningOrder,
    ...room
  } = settings
  const evening = isEvening(settings)
  const filed =
    evening && game !== null
      ? (rememberedSetupFor({ game: game.kind, preferences }) ?? {
          autoAdvanceMs,
          mode,
          roundCount
        })
      : { autoAdvanceMs, mode, roundCount }

  return {
    games:
      game === null
        ? (preferences?.games ?? {})
        : {
            ...preferences?.games,
            [game.kind]: {
              autoAdvanceMs: filed.autoAdvanceMs,
              game,
              mode,
              roundCount: filed.roundCount
            }
          },
    room
  }
}
