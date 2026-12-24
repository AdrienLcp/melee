import { describe, expect, it } from 'vite-plus/test'

import { DEFAULT_TRACK_SETTINGS } from '@melee/protocol/board'
import { DEFAULT_CHAT_SETTINGS } from '@melee/protocol/chat'
import {
  DEFAULT_BLINDTEST_SETTINGS,
  DEFAULT_BUZZER_SETTINGS
} from '@melee/protocol/game'
import { DEFAULT_MODE_SETTINGS } from '@melee/protocol/room'
import { catalogueOf, EVERY_STRAND } from '@melee/protocol/track'

import {
  askedIn,
  type HostPreferences,
  rememberedSetupFor,
  rememberSettings,
  replayedSettings,
  restoredSettings
} from './host-preferences'
import { readyMadeLineUpsFor, withReadyMadeFiled } from './ready-made-line-ups'
import { roomSettingsFor } from './room-settings'

const onTheQuiz = roomSettingsFor({ games: ['quiz'], locale: 'fr' })
const onNothing = roomSettingsFor({ games: [], locale: 'fr' })

describe('rememberSettings', () => {
  it('[host-preferences] files the room’s four game-owned fields under that game', () => {
    const remembered = rememberSettings({
      preferences: null,
      settings: {
        ...onTheQuiz,
        autoAdvanceMs: 25_000,
        mode: DEFAULT_MODE_SETTINGS.choice,
        roundCount: 20
      }
    })

    expect(remembered.games.quiz?.autoAdvanceMs).toBe(25_000)
    expect(remembered.games.quiz?.mode).toEqual(DEFAULT_MODE_SETTINGS.choice)
    expect(remembered.games.quiz?.roundCount).toBe(20)
    expect(remembered.games.quiz?.game.kind).toBe('quiz')
  })

  // The seam: what a game answers goes under that game, and what it does not is
  // the host's for every game after it.
  it('[host-preferences] keeps what no game answers outside every game', () => {
    const remembered = rememberSettings({
      preferences: null,
      settings: { ...onTheQuiz, countdownMs: 10_000 }
    })

    expect(remembered.room).toEqual({
      board: { kind: 'points' },
      chat: DEFAULT_CHAT_SETTINGS,
      countdownMs: 10_000,
      drawsEveryRound: false,
      endsAtFinish: true,
      hostOpensNextRound: false,
      isFamilyFriendly: true,
      paysForSpeed: true,
      repeatsRunningOrder: false,
      soundtrack: 'mix',
      teamScoring: 'balanced',
      teams: { kind: 'off' }
    })
  })

  it('[host-preferences] leaves the other games it has learned alone', () => {
    const afterTheBuzzer = rememberSettings({
      preferences: null,
      settings: roomSettingsFor({ games: ['buzzer'], locale: 'fr' })
    })

    const afterTheQuiz = rememberSettings({
      preferences: afterTheBuzzer,
      settings: onTheQuiz
    })

    expect(afterTheQuiz.games.buzzer?.game.kind).toBe('buzzer')
    expect(afterTheQuiz.games.quiz?.game.kind).toBe('quiz')
  })

  // A room that has not been told what it is playing has nothing to file: its
  // mode and round count are the shell's placeholders, not the host's answer.
  it('[host-preferences] files nothing for a room still deciding', () => {
    const remembered = rememberSettings({
      preferences: null,
      settings: { ...onNothing, countdownMs: 5_000 }
    })

    expect(remembered.games).toEqual({})
    expect(remembered.room.countdownMs).toBe(5_000)
  })
})

describe('restoredSettings', () => {
  const preferences: HostPreferences = rememberSettings({
    preferences: null,
    settings: {
      ...onTheQuiz,
      autoAdvanceMs: 8_000,
      countdownMs: 10_000,
      mode: DEFAULT_MODE_SETTINGS.choice,
      roundCount: 20
    }
  })

  it('[host-preferences] applies what no game answers to a room still deciding', () => {
    const restored = restoredSettings({ preferences, settings: onNothing })

    expect(restored.countdownMs).toBe(10_000)
    expect(restored.game).toBeNull()
    // The hold was the quiz's, and this room has not been told what it plays.
    expect(restored.autoAdvanceMs).toBe(onNothing.autoAdvanceMs)
  })

  it('[host-preferences] applies a game’s own answers to a room already on it', () => {
    const restored = restoredSettings({ preferences, settings: onTheQuiz })

    expect(restored.autoAdvanceMs).toBe(8_000)
    expect(restored.mode).toEqual(DEFAULT_MODE_SETTINGS.choice)
    expect(restored.roundCount).toBe(20)
  })

  // The host played the quiz last time and opened this room on the buzzer: the
  // countdown is theirs, and everything the quiz answered is the quiz's.
  it('[host-preferences] applies nothing from a game the room is not playing', () => {
    const onTheBuzzer = roomSettingsFor({ games: ['buzzer'], locale: 'fr' })
    const restored = restoredSettings({ preferences, settings: onTheBuzzer })

    expect(restored.countdownMs).toBe(10_000)
    expect(restored.autoAdvanceMs).toBe(onTheBuzzer.autoAdvanceMs)
    expect(restored.mode).toEqual(onTheBuzzer.mode)
    expect(restored.roundCount).toBe(onTheBuzzer.roundCount)
  })

  // The door reads the question language off the host's interface, and nothing
  // remembered it — so the room keeps what it opened on rather than losing it to
  // an absent preference.
  it('[host-preferences] leaves a field nobody remembered as the door set it', () => {
    const inEnglish = roomSettingsFor({ games: ['quiz'], locale: 'en' })
    const restored = restoredSettings({
      preferences: { games: {}, room: preferences.room },
      settings: inEnglish
    })

    expect(restored.game).toEqual(inEnglish.game)
  })
})

describe('askedIn', () => {
  // The quiz was last played from an English interface, and this host opens
  // the console in French: the questions follow the language read today.
  it('[host-preferences] asks the remembered quiz in the language the host reads', () => {
    const inEnglish = rememberSettings({
      preferences: null,
      settings: roomSettingsFor({ games: ['quiz'], locale: 'en' })
    })
    const asked = askedIn({ locale: 'fr', preferences: inEnglish })

    expect(
      rememberedSetupFor({ game: 'quiz', preferences: asked })?.game
    ).toEqual(onTheQuiz.game)
  })

  it('[host-preferences] spells the remembered mystery word in the language the host reads', () => {
    const inEnglish = rememberSettings({
      preferences: null,
      settings: roomSettingsFor({ games: ['mysteryword'], locale: 'en' })
    })
    const asked = askedIn({ locale: 'fr', preferences: inEnglish })
    const remembered = rememberedSetupFor({
      game: 'mysteryword',
      preferences: asked
    })?.game

    expect(remembered?.kind === 'mysteryword' && remembered.language).toBe('fr')
  })

  it.each(['longestword', 'thinkalike'] as const)(
    '[host-preferences] deals the remembered %s in the language the host reads',
    (game) => {
      const inEnglish = rememberSettings({
        preferences: null,
        settings: roomSettingsFor({ games: [game], locale: 'en' })
      })
      const asked = askedIn({ locale: 'fr', preferences: inEnglish })
      const remembered = rememberedSetupFor({ game, preferences: asked })?.game

      expect(
        remembered && 'language' in remembered && remembered.language
      ).toBe('fr')
    }
  )

  it.each([
    'blindtest',
    'estimate',
    'higherlower',
    'timeline',
    'blacksquare',
    'fiveclues'
  ] as const)(
    '[host-preferences] sits the remembered %s at the table of the host’s country',
    (game) => {
      const inFrench = rememberSettings({
        preferences: null,
        settings: roomSettingsFor({ games: [game], locale: 'fr' })
      })
      const asked = askedIn({ locale: 'en', preferences: inFrench })
      const remembered = rememberedSetupFor({ game, preferences: asked })?.game

      expect(
        remembered && 'homeCountry' in remembered
          ? remembered.homeCountry
          : undefined
      ).toBeNull()
    }
  )
})

describe('rememberedSetupFor', () => {
  it('[host-preferences] has nothing for a host who has never played', () => {
    expect(rememberedSetupFor({ game: 'quiz', preferences: null })).toBeNull()
  })

  it('[host-preferences] has nothing for a game this host has not played', () => {
    const preferences = rememberSettings({
      preferences: null,
      settings: onTheQuiz
    })

    expect(rememberedSetupFor({ game: 'slate', preferences })).toBeNull()
  })

  // This is read back out of the browser's own storage, so a key and the arm
  // under it can disagree. Trusting it would have the host press Quiz and get a
  // bare buzzer.
  it('[host-preferences] refuses an arm that contradicts the game it is filed under', () => {
    const preferences: HostPreferences = {
      games: {
        quiz: {
          autoAdvanceMs: null,
          game: DEFAULT_BUZZER_SETTINGS,
          mode: DEFAULT_MODE_SETTINGS.buzzer,
          roundCount: null
        }
      },
      room: {
        board: { kind: 'points' },
        chat: DEFAULT_CHAT_SETTINGS,
        countdownMs: 3_000,
        drawsEveryRound: false,
        endsAtFinish: true,
        hostOpensNextRound: false,
        isFamilyFriendly: true,
        paysForSpeed: true,
        repeatsRunningOrder: false,
        soundtrack: 'mix',
        teamScoring: 'balanced',
        teams: { kind: 'off' }
      }
    }

    expect(rememberedSetupFor({ game: 'quiz', preferences })).toBeNull()
  })
})

describe('a table of several games', () => {
  const evening = roomSettingsFor({
    games: ['quiz', 'blindtest', 'buzzer'],
    locale: 'fr'
  })

  const teamsHost: HostPreferences = rememberSettings({
    preferences: null,
    settings: {
      ...onTheQuiz,
      board: DEFAULT_TRACK_SETTINGS,
      endsAtFinish: false,
      roundCount: 20,
      teams: { count: 3, kind: 'drawn' }
    }
  })

  it('[host-preferences] lays the host’s teams and track over a table of several games', () => {
    const restored = restoredSettings({
      preferences: teamsHost,
      settings: evening
    })

    expect(restored.teams).toEqual({ count: 3, kind: 'drawn' })
    expect(restored.board).toEqual(DEFAULT_TRACK_SETTINGS)
    expect(restored.lineUp.map((entry) => entry.kind)).toEqual([
      'quiz',
      'blindtest',
      'buzzer'
    ])
    expect(restored.lineUp[0]).toEqual(restored.game)
  })

  it('[host-preferences] keeps each variant of a game ticked twice as it was set', () => {
    const blindtestHost = rememberSettings({
      preferences: null,
      settings: roomSettingsFor({ games: ['blindtest'], locale: 'fr' })
    })
    const [first] = roomSettingsFor({
      games: ['blindtest'],
      locale: 'fr'
    }).lineUp
    if (first?.kind !== 'blindtest') {
      throw new Error('a blind test room opens on a blind test')
    }
    const variants = [
      { ...first, source: catalogueOf({ hasFilmScores: true }) },
      {
        ...first,
        source: catalogueOf({ decades: ['1980s'] })
      }
    ]

    const restored = restoredSettings({
      preferences: blindtestHost,
      settings: {
        ...evening,
        game: variants[0] ?? null,
        lineUp: variants,
        lineUpAt: 0,
        lineUpDeals: [],
        runningOrder: []
      }
    })

    expect(restored.lineUp).toEqual(variants)
  })

  it('[host-preferences] keeps the table’s own length over the host’s last game of one', () => {
    const restored = restoredSettings({
      preferences: teamsHost,
      settings: evening
    })

    expect(restored.roundCount).toBe(evening.roundCount)
    expect(restored.autoAdvanceMs).toBe(evening.autoAdvanceMs)
  })

  it('[host-preferences] races a table to the finish for a host who left the track on it', () => {
    const racer = rememberSettings({
      preferences: null,
      settings: {
        ...onTheQuiz,
        board: DEFAULT_TRACK_SETTINGS,
        endsAtFinish: true,
        roundCount: null
      }
    })

    const restored = restoredSettings({ preferences: racer, settings: evening })

    expect(restored.roundCount).toBeNull()
  })

  it('[host-preferences] keeps the door’s teams when the host’s would refuse a game ticked', () => {
    const aloudHost = rememberSettings({
      preferences: null,
      settings: { ...onTheQuiz, teams: { count: 2, kind: 'aloud' } }
    })

    const restored = restoredSettings({
      preferences: aloudHost,
      settings: roomSettingsFor({ games: ['quiz', 'slate'], locale: 'fr' })
    })

    expect(restored.teams).toEqual({ kind: 'off' })
  })

  it('[host-preferences] keeps the mode a host judged a game on through a table of several', () => {
    const buzzerQuizHost = rememberSettings({
      preferences: null,
      settings: { ...onTheQuiz, mode: DEFAULT_MODE_SETTINGS.buzzer }
    })

    const afterTheEvening = rememberSettings({
      preferences: buzzerQuizHost,
      settings: restoredSettings({
        preferences: buzzerQuizHost,
        settings: evening
      })
    })

    expect(afterTheEvening.games.quiz?.mode).toEqual(
      DEFAULT_MODE_SETTINGS.buzzer
    )
  })

  it('[host-preferences] plays the table’s quiz on the mode its host last left it on', () => {
    const buzzerQuizHost = rememberSettings({
      preferences: null,
      settings: { ...onTheQuiz, mode: DEFAULT_MODE_SETTINGS.buzzer }
    })

    const restored = restoredSettings({
      preferences: buzzerQuizHost,
      settings: evening
    })

    expect(restored.game?.kind).toBe('quiz')
    expect(restored.mode).toEqual(DEFAULT_MODE_SETTINGS.buzzer)
  })

  it('[host-preferences] files the teams and the track of a table of several games', () => {
    const remembered = rememberSettings({
      preferences: null,
      settings: {
        ...evening,
        board: DEFAULT_TRACK_SETTINGS,
        teams: { count: 2, kind: 'chosen' }
      }
    })

    expect(remembered.room.teams).toEqual({ count: 2, kind: 'chosen' })
    expect(remembered.room.board).toEqual(DEFAULT_TRACK_SETTINGS)
    expect(remembered.room).not.toHaveProperty('lineUp')
    expect(remembered.room).not.toHaveProperty('lineUpAt')
  })

  it('[host-preferences] files neither the length nor the hold of a table of several games', () => {
    const remembered = rememberSettings({
      preferences: teamsHost,
      settings: evening
    })

    expect(remembered.games.quiz?.roundCount).toBe(20)
  })

  it('[host-preferences] opens the next blind test on every strand after an evening that closed on film scores', () => {
    const filmScores = {
      ...DEFAULT_BLINDTEST_SETTINGS,
      source: catalogueOf({ hasFilmScores: true })
    }
    const closedOnFilm = rememberSettings({
      preferences: null,
      settings: {
        ...evening,
        game: filmScores,
        lineUp: evening.lineUp.map((entry) =>
          entry.kind === 'blindtest' ? filmScores : entry
        ),
        lineUpAt: 1
      }
    })

    const nextRoom = restoredSettings({
      preferences: closedOnFilm,
      settings: roomSettingsFor({ games: ['blindtest'], locale: 'fr' })
    })

    expect(nextRoom.game?.kind === 'blindtest' && nextRoom.game.source).toEqual(
      EVERY_STRAND
    )
  })

  it('[host-preferences] keeps what a blind test was set to beside its source', () => {
    const hardEighties = rememberSettings({
      preferences: null,
      settings: {
        ...roomSettingsFor({ games: ['blindtest'], locale: 'fr' }),
        game: {
          ...DEFAULT_BLINDTEST_SETTINGS,
          difficulty: 'hard',
          source: catalogueOf({ decades: ['1980s'] })
        }
      }
    })

    expect(
      rememberedSetupFor({ game: 'blindtest', preferences: hardEighties })?.game
    ).toEqual({
      ...DEFAULT_BLINDTEST_SETTINGS,
      difficulty: 'hard',
      source: EVERY_STRAND
    })
  })
})

describe('replayedSettings', () => {
  const evening = roomSettingsFor({
    games: ['blindtest', 'quiz', 'atlas'],
    locale: 'fr'
  })
  const endedOnAPawn = {
    ...evening,
    game: evening.lineUp[2] ?? null,
    lineUpAt: 2,
    mode: DEFAULT_MODE_SETTINGS.point,
    runningOrder: [0, 1, 2]
  }
  const blindtestOn = (mode: keyof typeof DEFAULT_MODE_SETTINGS) =>
    rememberSettings({
      preferences: null,
      settings: {
        ...roomSettingsFor({ games: ['blindtest'], locale: 'fr' }),
        mode: DEFAULT_MODE_SETTINGS[mode]
      }
    })

  it('[host-preferences] replays an evening ended on a pawn from its blind test, on the mode the host left it', () => {
    const replayed = replayedSettings({
      locale: 'fr',
      preferences: blindtestOn('typed'),
      settings: endedOnAPawn
    })

    expect(replayed.lineUpAt).toBe(0)
    expect(replayed.game?.kind).toBe('blindtest')
    expect(replayed.mode).toEqual(DEFAULT_MODE_SETTINGS.typed)
  })

  it('[host-preferences] replays the grand mix on its blind test’s own mode over a buzzer a replay once filed', () => {
    const grandMix = readyMadeLineUpsFor('fr').find(
      (lineUp) => lineUp.id === 'grandMix'
    )
    if (grandMix === undefined) {
      throw new Error('the grand mix is a ready-made line-up')
    }

    const replayed = replayedSettings({
      locale: 'fr',
      preferences: withReadyMadeFiled({
        lineUp: grandMix,
        locale: 'fr',
        preferences: blindtestOn('buzzer')
      }),
      settings: endedOnAPawn
    })

    expect(replayed.mode).toEqual(DEFAULT_MODE_SETTINGS.staked)
  })

  it('[host-preferences] leaves one game played again on the mode it was played on', () => {
    const quizRoom = { ...onTheQuiz, mode: DEFAULT_MODE_SETTINGS.typed }

    expect(
      replayedSettings({
        locale: 'fr',
        preferences: blindtestOn('buzzer'),
        settings: quizRoom
      }).mode
    ).toEqual(DEFAULT_MODE_SETTINGS.typed)
  })
})
