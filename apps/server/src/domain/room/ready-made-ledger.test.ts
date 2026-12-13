import { describe, expect, it } from 'vite-plus/test'

import { DEFAULT_GAME_SETTINGS } from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'

import { readyMadeFollowed } from './ready-made-ledger'

const QUICK_GAMES = [
  'reflex',
  'lights',
  'swatch',
  'innerclock',
  'matchsticks'
] as const

/** The room on the quick ready-made line-up, as the frame loading it leaves it. */
const onQuick: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  game: DEFAULT_GAME_SETTINGS.reflex,
  lineUp: QUICK_GAMES.map((game) => DEFAULT_GAME_SETTINGS[game]),
  lineUpAt: 0,
  roundCount: 10
}

const loaded = readyMadeFollowed({ held: null, settings: onQuick })

describe('the ready-made line-up a table keeps for its row', () => {
  it('[ledger] names the line-up the host loaded, unchanged', () => {
    expect(loaded).toMatchObject({ id: 'quick', isChanged: false })
  })

  it('[ledger] stays unchanged while the rounds move along its entries', () => {
    const drawn = readyMadeFollowed({
      held: loaded,
      settings: {
        ...onQuick,
        game: DEFAULT_GAME_SETTINGS.lights,
        lineUpAt: 1,
        lineUpModes: [null, DEFAULT_MODE_SETTINGS.buzzer]
      }
    })

    expect(drawn?.isChanged).toBe(false)
  })

  it('[ledger] is changed once a setting moves after it loaded', () => {
    expect(
      readyMadeFollowed({
        held: loaded,
        settings: { ...onQuick, roundCount: 30 }
      })?.isChanged
    ).toBe(true)
  })

  it('[ledger] is changed once an entry is answered another way', () => {
    const drawn = readyMadeFollowed({
      held: loaded,
      settings: { ...onQuick, lineUpModes: [DEFAULT_MODE_SETTINGS.buzzer] }
    })

    expect(
      readyMadeFollowed({
        held: drawn,
        settings: { ...onQuick, lineUpModes: [DEFAULT_MODE_SETTINGS.typed] }
      })?.isChanged
    ).toBe(true)
  })

  it('[ledger] keeps the name and is changed once a game is taken out', () => {
    expect(
      readyMadeFollowed({
        held: loaded,
        settings: { ...onQuick, lineUp: onQuick.lineUp.slice(1) }
      })
    ).toMatchObject({ id: 'quick', isChanged: true })
  })

  it('[ledger] holds nothing for a line-up the app does not ship', () => {
    expect(
      readyMadeFollowed({
        held: null,
        settings: { ...onQuick, lineUp: onQuick.lineUp.slice(1) }
      })
    ).toBeNull()
  })
})
