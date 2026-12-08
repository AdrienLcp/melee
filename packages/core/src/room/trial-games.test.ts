import { describe, expect, it, vi } from 'vite-plus/test'

import {
  DEFAULT_BLINDTEST_SETTINGS,
  DEFAULT_LIGHTS_SETTINGS,
  DEFAULT_REFLEX_SETTINGS
} from '@melee/protocol/game'

import {
  gamesOfLineUp,
  offeredReadyMadeLineUps,
  readyMadeLineUpsFor
} from './ready-made-line-ups'
import {
  gamesOfSettings,
  isOpenableGame,
  isTrialGame,
  refusesTrialGames
} from './trial-games'

// No game is on trial between two trial games, so one is put there for the
// suite: what is checked is the switch, not the list it holds today.
vi.mock('@melee/protocol/game', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@melee/protocol/game')>()),
  openableGames: ['blindtest', 'lights'],
  trialGames: ['lights']
}))

describe('trial games', () => {
  it('[trial] tells a game on trial from one on the shelf', () => {
    expect(isTrialGame('lights')).toBe(true)
    expect(isTrialGame('blindtest')).toBe(false)
  })

  it('[trial] opens a room on a game on trial as on one on the shelf', () => {
    expect(isOpenableGame('lights')).toBe(true)
    expect(isOpenableGame('pong')).toBe(false)
  })

  it('[trial] refuses a game on trial with the switch off, and only then', () => {
    expect(
      refusesTrialGames({
        games: ['blindtest', 'lights'],
        offersTrialGames: false
      })
    ).toBe(true)
    expect(
      refusesTrialGames({
        games: ['blindtest', 'lights'],
        offersTrialGames: true
      })
    ).toBe(false)
    expect(
      refusesTrialGames({ games: ['blindtest'], offersTrialGames: false })
    ).toBe(false)
  })

  it('[trial] reads the game a settings frame plays and every entry of its line-up', () => {
    expect(gamesOfSettings({ game: null, lineUp: [] })).toEqual([])
    expect(
      gamesOfSettings({
        game: DEFAULT_REFLEX_SETTINGS,
        lineUp: [DEFAULT_LIGHTS_SETTINGS, DEFAULT_BLINDTEST_SETTINGS]
      })
    ).toEqual(['reflex', 'lights', 'blindtest'])
  })

  it('[trial] ships a trial line-up holding every game on trial and nothing else', () => {
    const trial = readyMadeLineUpsFor('fr').find(({ id }) => id === 'trial')

    expect(trial === undefined ? [] : gamesOfLineUp(trial)).toEqual(['lights'])
  })

  it('[trial] lists the trial line-up only where the server plays the games on trial', () => {
    const idsOf = (offersTrialGames: boolean) =>
      offeredReadyMadeLineUps({ locale: 'fr', offersTrialGames }).map(
        ({ id }) => id
      )

    expect(idsOf(true)).toContain('trial')
    expect(idsOf(false)).not.toContain('trial')
  })
})
