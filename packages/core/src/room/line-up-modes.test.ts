import { describe, expect, it } from 'vite-plus/test'

import { DEFAULT_GAME_SETTINGS } from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'

import { followedByLineUp, withEntryDuplicated, withoutEntry } from './line-up'
import { setModeOf, withEntryMode } from './line-up-modes'
import { movedToEntry } from './room-settings'
import { rewoundToFirstRow, withNextEntryDealt } from './running-order'

const evening: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  game: DEFAULT_GAME_SETTINGS.blindtest,
  lineUp: [
    DEFAULT_GAME_SETTINGS.blindtest,
    DEFAULT_GAME_SETTINGS.challenge,
    DEFAULT_GAME_SETTINGS.quiz
  ],
  lineUpAt: 0,
  mode: DEFAULT_MODE_SETTINGS.choice,
  runningOrder: [0, 1, 2]
}

const quizStaked = withEntryMode({
  at: 2,
  mode: DEFAULT_MODE_SETTINGS.staked,
  settings: evening
})

describe('withEntryMode', () => {
  it('[entry-mode] sets a round far ahead without touching the next one', () => {
    expect(quizStaked.lineUpModes).toEqual([
      null,
      null,
      DEFAULT_MODE_SETTINGS.staked
    ])
    expect(quizStaked.mode).toEqual(DEFAULT_MODE_SETTINGS.choice)
  })

  it('[entry-mode] sets the room’s mode too when the entry is the next round', () => {
    const typed = withEntryMode({
      at: 0,
      mode: DEFAULT_MODE_SETTINGS.typed,
      settings: evening
    })

    expect(typed.mode).toEqual(DEFAULT_MODE_SETTINGS.typed)
    expect(typed.lineUpModes[0]).toEqual(DEFAULT_MODE_SETTINGS.typed)
  })
})

describe('setModeOf', () => {
  it('[entry-mode] drops a mode the teams can no longer play', () => {
    const spoken = withEntryMode({
      at: 1,
      mode: DEFAULT_MODE_SETTINGS.spoken,
      settings: {
        ...evening,
        lineUp: evening.lineUp.with(1, DEFAULT_GAME_SETTINGS.blacksquare)
      }
    })

    expect(setModeOf({ at: 1, settings: spoken })).toBeNull()
  })
})

describe('an entry’s mode reaching its round', () => {
  it('[entry-mode] opens the round on it when the console moves there', () => {
    const moved = movedToEntry({
      at: 2,
      locale: 'fr',
      remembered: null,
      settings: quizStaked
    })

    expect(moved.mode).toEqual(DEFAULT_MODE_SETTINGS.staked)
  })

  it('[entry-mode] opens the round on it when the server deals it', () => {
    const dealt = withNextEntryDealt({
      lastAt: 1,
      played: [1, 1, 0],
      random: () => 0,
      roundAt: 2,
      settings: {
        ...quizStaked,
        game: DEFAULT_GAME_SETTINGS.challenge,
        lineUpAt: 1
      }
    })

    expect(dealt.mode).toEqual(DEFAULT_MODE_SETTINGS.staked)
  })

  it('[entry-mode] opens the replay on it', () => {
    const rewound = rewoundToFirstRow({
      ...quizStaked,
      game: DEFAULT_GAME_SETTINGS.challenge,
      lineUpAt: 1,
      runningOrder: [2, 0, 1]
    })

    expect(rewound.mode).toEqual(DEFAULT_MODE_SETTINGS.staked)
  })
})

describe('the modes following the line-up', () => {
  it('[entry-mode] keeps the mode the next round was set to on its entry', () => {
    expect(
      followedByLineUp({ ...evening, mode: DEFAULT_MODE_SETTINGS.typed })
        .lineUpModes[0]
    ).toEqual(DEFAULT_MODE_SETTINGS.typed)
  })

  it('[entry-mode] moves each mode with its entry when one is taken out', () => {
    const without = withoutEntry({
      at: 1,
      locale: 'fr',
      rememberedFor: () => null,
      settings: quizStaked
    })

    expect(without.lineUpModes).toEqual([null, DEFAULT_MODE_SETTINGS.staked])
  })

  it('[entry-mode] gives a copy the mode of the entry it copies', () => {
    const copied = withEntryDuplicated({
      at: 2,
      settings: quizStaked,
      upcoming: 0
    })

    expect(copied.lineUpModes.at(-1)).toEqual(DEFAULT_MODE_SETTINGS.staked)
  })
})
