import { describe, expect, it } from 'vite-plus/test'

import {
  DEFAULT_ATLAS_SETTINGS,
  DEFAULT_BLINDTEST_SETTINGS,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_PETIT_BAC_SETTINGS,
  DEFAULT_TIMELINE_SETTINGS,
  gameKinds
} from '@melee/protocol/game'

import {
  answerModesFor,
  capabilitiesOf,
  hasAQuestionToReview,
  isEveningPaidForSpeed,
  isEveningSilent
} from './game-capabilities'

describe('answerModesFor', () => {
  it('[game-capabilities] narrows the bare buzzer to the one mode it can serve', () => {
    expect(answerModesFor(DEFAULT_GAME_SETTINGS.buzzer)).toEqual(['buzzer'])
  })

  it('[game-capabilities] leaves every mode to a game that serves a stimulus', () => {
    expect(answerModesFor(DEFAULT_GAME_SETTINGS.blindtest)).toEqual([
      'buzzer',
      'choice',
      'typed',
      'staked'
    ])
  })

  it('[game-capabilities] offers the stakes to the blind test and the quiz, never to five clues', () => {
    expect(answerModesFor(DEFAULT_GAME_SETTINGS.quiz)).toContain('staked')
    expect(answerModesFor(DEFAULT_GAME_SETTINGS.fiveclues)).not.toContain(
      'staked'
    )
  })

  // A game offering nothing is a lobby whose start button opens a round the
  // server then refuses, which is the least legible way for this to go wrong.
  it('[game-capabilities] offers at least one mode for every game on the shelf', () => {
    for (const game of gameKinds) {
      expect(
        answerModesFor(DEFAULT_GAME_SETTINGS[game]).length
      ).toBeGreaterThan(0)
    }
  })

  it('[game-capabilities] offers the map a marker when it names, and a name when it shows', () => {
    expect(answerModesFor(DEFAULT_GAME_SETTINGS.atlas)).toEqual(['point'])
    expect(
      answerModesFor({ ...DEFAULT_ATLAS_SETTINGS, direction: 'name' })
    ).toEqual(['choice', 'typed', 'staked'])
  })

  it('[game-capabilities] narrows nothing before a game is picked', () => {
    expect(answerModesFor(null)).toEqual([
      'buzzer',
      'choice',
      'typed',
      'point',
      'order',
      'move',
      'spoken',
      'colour',
      'vote',
      'number',
      'pairs',
      'word',
      'letters',
      'calculation',
      'match',
      'tap',
      'solve',
      'size',
      'flip',
      'staked'
    ])
  })
})

describe('capabilitiesOf', () => {
  it('[game-capabilities] keeps a race out of duels', () => {
    for (const game of ['buzzer', 'reflex'] as const) {
      expect(capabilitiesOf(game).playsDuels).toBe(false)
    }
  })

  it('[game-capabilities] duels on a round served to every screen at once', () => {
    expect(capabilitiesOf('quiz').playsDuels).toBe(true)
    expect(capabilitiesOf('blindtest').playsDuels).toBe(true)
  })

  it('[game-capabilities] keeps a private sheet out of duels', () => {
    expect(capabilitiesOf('slate').playsDuels).toBe(false)
  })
})

describe('capabilitiesOf servesItsOwnContent', () => {
  it('[game-capabilities] leaves the content of a buzzer, a slate and a challenge to the host', () => {
    for (const game of ['buzzer', 'challenge', 'slate'] as const) {
      expect(capabilitiesOf(game).servesItsOwnContent).toBe(false)
    }
  })

  it('[game-capabilities] serves every other game from the server', () => {
    const hostBrought = new Set(['buzzer', 'challenge', 'slate'])

    for (const game of gameKinds.filter((kind) => !hostBrought.has(kind))) {
      expect(capabilitiesOf(game).servesItsOwnContent).toBe(true)
    }
  })
})

describe('isEveningSilent', () => {
  it('[game-capabilities] calls an evening of written games silent', () => {
    expect(
      isEveningSilent({
        game: DEFAULT_PETIT_BAC_SETTINGS,
        lineUp: [DEFAULT_PETIT_BAC_SETTINGS, DEFAULT_TIMELINE_SETTINGS],
        soundtrack: 'off'
      })
    ).toBe(true)
  })

  it('[game-capabilities] hears an evening of written games under its soundtrack', () => {
    expect(
      isEveningSilent({
        game: DEFAULT_PETIT_BAC_SETTINGS,
        lineUp: [DEFAULT_PETIT_BAC_SETTINGS, DEFAULT_TIMELINE_SETTINGS],
        soundtrack: 'mix'
      })
    ).toBe(false)
  })

  it('[game-capabilities] hears an evening with one blind test ticked anywhere in it', () => {
    expect(
      isEveningSilent({
        game: DEFAULT_PETIT_BAC_SETTINGS,
        lineUp: [DEFAULT_PETIT_BAC_SETTINGS, DEFAULT_BLINDTEST_SETTINGS],
        soundtrack: 'off'
      })
    ).toBe(false)
  })

  it('[game-capabilities] never calls an evening silent before a game is picked', () => {
    expect(isEveningSilent({ game: null, lineUp: [], soundtrack: 'off' })).toBe(
      false
    )
  })
})

describe('isEveningPaidForSpeed', () => {
  it('[game-capabilities] finds no clock in an evening of buzzer, sheet and vote', () => {
    expect(
      isEveningPaidForSpeed({
        game: DEFAULT_GAME_SETTINGS.buzzer,
        lineUp: [
          DEFAULT_GAME_SETTINGS.buzzer,
          DEFAULT_PETIT_BAC_SETTINGS,
          DEFAULT_GAME_SETTINGS.mostlikely
        ]
      })
    ).toBe(false)
  })

  it('[game-capabilities] finds the clock with one timeline ticked anywhere in it', () => {
    expect(
      isEveningPaidForSpeed({
        game: DEFAULT_PETIT_BAC_SETTINGS,
        lineUp: [DEFAULT_PETIT_BAC_SETTINGS, DEFAULT_TIMELINE_SETTINGS]
      })
    ).toBe(true)
  })

  it('[game-capabilities] keeps the clock on offer before a game is picked', () => {
    expect(isEveningPaidForSpeed({ game: null, lineUp: [] })).toBe(true)
  })
})

describe('hasAQuestionToReview', () => {
  it('[game-capabilities] asks for a review where a bank dealt the round, never on a race or a board drawn on the spot', () => {
    const asked = gameKinds.filter((game) => hasAQuestionToReview(game))

    expect(asked).toContain('quiz')
    expect(asked).toContain('blindtest')
    expect(asked).not.toContain('reflex')
    expect(asked).not.toContain('innerclock')
    expect(asked).not.toContain('lights')
    expect(asked).not.toContain('rush')
    expect(asked).not.toContain('longestword')
    expect(asked).not.toContain('makenumber')
    expect(asked).not.toContain('pairsbrawl')
    expect(asked).not.toContain('petitbac')
    expect(asked).not.toContain('puzzles')
    expect(asked).not.toContain('swatch')
    expect(asked).not.toContain('buzzer')
  })
})
