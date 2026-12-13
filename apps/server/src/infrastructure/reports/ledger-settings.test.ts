import { describe, expect, it } from 'vite-plus/test'

import {
  DEFAULT_BLINDTEST_SETTINGS,
  DEFAULT_PETIT_BAC_SETTINGS
} from '@melee/protocol/game'
import { DEFAULT_ROOM_SETTINGS, type RoomSettings } from '@melee/protocol/room'

import {
  settingsWithoutTypedText,
  TYPED_TEXT_WITHHELD
} from './ledger-settings'

const searched = {
  ...DEFAULT_BLINDTEST_SETTINGS,
  source: { kind: 'search', query: 'christmas songs' }
} as const

const typed: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  game: searched,
  lineUp: [
    searched,
    {
      ...DEFAULT_BLINDTEST_SETTINGS,
      source: { kind: 'playlist', playlistId: '908622995' }
    },
    {
      ...DEFAULT_PETIT_BAC_SETTINGS,
      categories: [
        { key: 'country', kind: 'bank' },
        { kind: 'own', label: 'Our maths teacher' },
        { key: 'tool', kind: 'bank' }
      ]
    }
  ],
  lineUpAt: 0,
  lineUpName: 'Birthday for Sam'
}

describe('the settings a table’s row keeps', () => {
  it('[ledger] hold none of the words the host typed', () => {
    const kept = JSON.stringify(settingsWithoutTypedText(typed))

    for (const word of [
      'christmas songs',
      '908622995',
      'Our maths teacher',
      'Birthday for Sam'
    ]) {
      expect(kept).not.toContain(word)
    }
    expect(kept).toContain(TYPED_TEXT_WITHHELD)
  })

  it('[ledger] keep every choice the host made', () => {
    const kept = settingsWithoutTypedText(typed)

    expect(kept.lineUp.map(({ kind }) => kind)).toEqual([
      'blindtest',
      'blindtest',
      'petitbac'
    ])
    expect(kept.lineUp[2]).toMatchObject({
      categories: [{ key: 'country' }, { kind: 'own' }, { key: 'tool' }]
    })
  })
})
