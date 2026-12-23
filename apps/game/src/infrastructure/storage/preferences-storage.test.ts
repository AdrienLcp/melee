import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  DEFAULT_BOARD_SETTINGS,
  DEFAULT_TRACK_SETTINGS
} from '@melee/protocol/board'
import {
  DEFAULT_BLINDTEST_SETTINGS,
  DEFAULT_QUIZ_SETTINGS
} from '@melee/protocol/game'
import { DEFAULT_ROOM_SETTINGS } from '@melee/protocol/room'

import {
  eveningCarriedBy,
  eveningFragmentOf
} from '@melee/core/room/evening-link'
import type { RecentTable } from '@melee/core/room/recent-tables'

import {
  emptyStoredLineUps,
  HOST_SETUP_KEY,
  RECENT_TABLES_KEY,
  readStoredHostPreferences,
  readStoredPanelFolded,
  readStoredRecentTables,
  readStoredSavedEvenings,
  readStoredShelfChanges,
  SAVED_EVENINGS_KEY,
  SHELF_CHANGES_KEY,
  savedEveningSchema,
  writeStoredPanelFolded,
  writeStoredRecentTables,
  writeStoredShelfChanges
} from './preferences-storage'

const storedBeforeTheBoard = (teams: object) => {
  const { board: _board, ...room } = {
    ...DEFAULT_ROOM_SETTINGS,
    teams
  }

  return JSON.stringify({ games: {}, room })
}

describe('readStoredHostPreferences', () => {
  let store: Map<string, string>

  beforeEach(() => {
    store = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      removeItem: (key: string) => store.delete(key),
      setItem: (key: string, value: string) => store.set(key, value)
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[host-setup] reads a setup left on a screen per team as one without teams, keeping the rest', () => {
    store.set(
      HOST_SETUP_KEY,
      JSON.stringify({
        games: {},
        room: {
          ...DEFAULT_ROOM_SETTINGS,
          hasJudge: true,
          teams: { kind: 'teamsOnly' }
        }
      })
    )

    const stored = readStoredHostPreferences()

    expect(stored.status === 'success' && stored.data?.room).toMatchObject({
      teams: { kind: 'off' }
    })
    expect(stored.status === 'success' && stored.data?.room).not.toHaveProperty(
      'hasJudge'
    )
  })

  it('[host-setup] reads a setup in teams stored before the board as one raced on the track', () => {
    store.set(HOST_SETUP_KEY, storedBeforeTheBoard({ count: 3, kind: 'drawn' }))

    const stored = readStoredHostPreferences()

    expect(stored.status === 'success' && stored.data?.room.board).toEqual(
      DEFAULT_TRACK_SETTINGS
    )
  })

  it('[host-setup] reads a setup without teams stored before the board as one with no track', () => {
    store.set(HOST_SETUP_KEY, storedBeforeTheBoard({ kind: 'off' }))

    const stored = readStoredHostPreferences()

    expect(stored.status === 'success' && stored.data?.room.board).toEqual(
      DEFAULT_BOARD_SETTINGS
    )
  })

  it('[host-setup] reads a board stored as off, before it said points, as points', () => {
    store.set(
      HOST_SETUP_KEY,
      JSON.stringify({
        games: {},
        room: {
          ...DEFAULT_ROOM_SETTINGS,
          board: { kind: 'off' },
          teams: { count: 3, kind: 'drawn' }
        }
      })
    )

    const stored = readStoredHostPreferences()

    expect(stored.status === 'success' && stored.data?.room.board).toEqual({
      kind: 'points'
    })
  })

  it('[host-setup] keeps a track stored before the catch-up, with it off', () => {
    store.set(
      HOST_SETUP_KEY,
      JSON.stringify({
        games: {},
        room: {
          ...DEFAULT_ROOM_SETTINGS,
          board: { kind: 'track', length: 40, strategy: 'onePointOneCase' },
          teams: { count: 3, kind: 'drawn' }
        }
      })
    )

    const stored = readStoredHostPreferences()

    expect(stored.status === 'success' && stored.data?.room.board).toEqual({
      ...DEFAULT_TRACK_SETTINGS,
      length: 40
    })
  })
})

describe('readStoredPanelFolded', () => {
  let store: Map<string, string>

  beforeEach(() => {
    store = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      removeItem: (key: string) => store.delete(key),
      setItem: (key: string, value: string) => store.set(key, value)
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[panel] leaves a fold never chosen to the room', () => {
    expect(readStoredPanelFolded()).toEqual({ data: null, status: 'success' })
  })

  it('[panel] reads back the fold the host left', () => {
    writeStoredPanelFolded(false)

    expect(readStoredPanelFolded()).toEqual({ data: false, status: 'success' })
  })

  it('[panel] drops the side an earlier build stored', () => {
    store.set('melee:panel-side', 'left')

    readStoredPanelFolded()

    expect(store.has('melee:panel-side')).toBe(false)
  })
})

describe('readStoredShelfChanges', () => {
  let store: Map<string, string>

  beforeEach(() => {
    store = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      removeItem: (key: string) => store.delete(key),
      setItem: (key: string, value: string) => store.set(key, value)
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[shelf] holds nothing before the hand changed a tick', () => {
    expect(readStoredShelfChanges()).toEqual({ data: null, status: 'success' })
  })

  it('[shelf] reads back what the hand changed', () => {
    writeStoredShelfChanges({ ticked: ['buzzer'], unticked: ['quiz'] })

    expect(readStoredShelfChanges()).toEqual({
      data: { ticked: ['buzzer'], unticked: ['quiz'] },
      status: 'success'
    })
  })

  it('[shelf] drops a game no longer shelved and reads an old id as the game it names today', () => {
    store.set(
      SHELF_CHANGES_KEY,
      JSON.stringify({ ticked: [], unticked: ['chess', 'guessnine', 'quiz'] })
    )

    expect(readStoredShelfChanges()).toEqual({
      data: { ticked: [], unticked: ['blacksquare', 'quiz'] },
      status: 'success'
    })
  })

  it('[shelf] drops the ticked set an evening could have written, and starts on the default', () => {
    store.set('melee:line-up-games', JSON.stringify(['quiz', 'blindtest']))

    expect(readStoredShelfChanges()).toEqual({ data: null, status: 'success' })
    expect(store.has('melee:line-up-games')).toBe(false)
  })
})

describe('readStoredSavedEvenings', () => {
  const store = new Map<string, string>()

  beforeEach(() => {
    store.clear()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      removeItem: (key: string) => store.delete(key),
      setItem: (key: string, value: string) => store.set(key, value)
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const gameNight = {
    colour: null,
    decks: [],
    flow: null,
    lineUp: [DEFAULT_QUIZ_SETTINGS, DEFAULT_BLINDTEST_SETTINGS],
    lineUpDeals: ['chance', 'both'],
    lineUpModes: [],
    lineUpTours: [],
    name: 'Game night',
    roundCount: 8,
    runningOrder: [1, 0]
  }

  it('[chance-pool] reads an evening kept before the draw was chosen as every entry on its default', () => {
    const { decks: _none, lineUpDeals: _dropped, ...older } = gameNight

    store.set(SAVED_EVENINGS_KEY, JSON.stringify([older]))

    expect(readStoredSavedEvenings()).toEqual({
      data: [{ ...older, decks: [], lineUpDeals: [] }],
      status: 'success'
    })
  })

  it('[saved-evening] keeps none before any evening was saved', () => {
    expect(readStoredSavedEvenings()).toEqual({ data: [], status: 'success' })
  })

  it('[saved-evening] keeps the game of an entry whose settings changed shape', () => {
    store.set(
      SAVED_EVENINGS_KEY,
      JSON.stringify([
        {
          ...gameNight,
          lineUp: [
            { ...DEFAULT_QUIZ_SETTINGS, roundDurationMs: 'long' },
            gameNight.lineUp[1]
          ]
        }
      ])
    )

    expect(readStoredSavedEvenings()).toEqual({
      data: [{ ...gameNight, lineUp: ['quiz', DEFAULT_BLINDTEST_SETTINGS] }],
      status: 'success'
    })
  })

  it('[saved-evening] reads back an entry kept as its game alone, as it was written', () => {
    const kept = { ...gameNight, lineUp: ['quiz', DEFAULT_BLINDTEST_SETTINGS] }

    store.set(SAVED_EVENINGS_KEY, JSON.stringify([kept]))

    expect(readStoredSavedEvenings()).toEqual({
      data: [kept],
      status: 'success'
    })
  })

  it('[saved-evening] drops a game this build does not serve and has the room deal the order', () => {
    store.set(
      SAVED_EVENINGS_KEY,
      JSON.stringify([
        { ...gameNight, lineUp: [{ kind: 'chess' }, ...gameNight.lineUp] },
        { ...gameNight, lineUp: [{ kind: 'chess' }], name: 'Gone' },
        { name: 'Broken' }
      ])
    )

    expect(readStoredSavedEvenings()).toEqual({
      data: [{ ...gameNight, lineUpDeals: [], runningOrder: [] }],
      status: 'success'
    })
  })

  const firstSavedDecks = () => {
    const evenings = readStoredSavedEvenings()

    return evenings.status === 'success' ? evenings.data[0]?.decks : null
  }

  const familyQuiz = {
    game: 'quiz',
    items: [
      {
        accepted: [],
        answer: 'Granny Rose',
        category: null,
        choiceOnly: false,
        decoys: ['Uncle Paul', 'Aunt Mia', 'Cousin Léo'],
        note: null,
        prompt: 'Who baked the wedding cake?'
      }
    ]
  }

  it('[deck] keeps a deck beside its entry when an entry before it is gone', () => {
    store.set(
      SAVED_EVENINGS_KEY,
      JSON.stringify([
        {
          ...gameNight,
          decks: [null, familyQuiz],
          lineUp: [{ kind: 'chess' }, ...gameNight.lineUp]
        }
      ])
    )

    expect(firstSavedDecks()).toEqual([familyQuiz, null])
  })

  it('[deck] drops a deck this build cannot read, and keeps the evening', () => {
    store.set(
      SAVED_EVENINGS_KEY,
      JSON.stringify([
        { ...gameNight, decks: [{ ...familyQuiz, items: [] }, familyQuiz] }
      ])
    )

    expect(firstSavedDecks()).toEqual([null, familyQuiz])
  })
})

describe('savedEveningSchema', () => {
  it('[saved-evening] reads one evening the way the list reads each', () => {
    const evening = {
      lineUp: [DEFAULT_QUIZ_SETTINGS, { ...DEFAULT_BLINDTEST_SETTINGS, x: 1 }],
      lineUpDeals: ['both', 'both'],
      name: ' Friday ',
      roundCount: 8,
      runningOrder: 'shuffled'
    }

    expect(savedEveningSchema.safeParse(evening).data).toEqual({
      colour: null,
      decks: [],
      flow: null,
      lineUp: [DEFAULT_QUIZ_SETTINGS, DEFAULT_BLINDTEST_SETTINGS],
      lineUpDeals: ['both', 'both'],
      lineUpModes: [],
      lineUpTours: [],
      name: 'Friday',
      roundCount: 8,
      runningOrder: []
    })
  })

  it('[saved-evening] reads the colour an evening was given, and none for a colour this build does not know', () => {
    const evening = {
      lineUp: [DEFAULT_QUIZ_SETTINGS],
      lineUpDeals: [],
      name: 'Friday',
      roundCount: 8,
      runningOrder: []
    }

    expect(
      savedEveningSchema.safeParse({ ...evening, colour: 'mint' }).data?.colour
    ).toBe('mint')
    expect(
      savedEveningSchema.safeParse({ ...evening, colour: 'teal' }).data?.colour
    ).toBeNull()
  })

  it('[saved-evening] reads a shared link back, an entry an older build set differently kept as its game', async () => {
    const fragment = await eveningFragmentOf({
      decks: [],
      flow: {
        autoAdvanceMs: 10_000,
        countdownMs: 0,
        hostOpensNextRound: true
      },
      lineUp: [
        DEFAULT_BLINDTEST_SETTINGS,
        { ...DEFAULT_QUIZ_SETTINGS, roundDurationMs: 1 }
      ],
      lineUpDeals: [],
      name: 'Chez Léa',
      roundCount: 12,
      runningOrder: []
    })

    expect(
      savedEveningSchema.safeParse(await eveningCarriedBy(fragment)).data
    ).toEqual({
      colour: null,
      decks: [],
      flow: {
        autoAdvanceMs: 10_000,
        countdownMs: 0,
        hostOpensNextRound: true
      },
      lineUp: [DEFAULT_BLINDTEST_SETTINGS, 'quiz'],
      lineUpDeals: [],
      lineUpModes: [],
      lineUpTours: [],
      name: 'Chez Léa',
      roundCount: 12,
      runningOrder: []
    })
  })
})

describe('readStoredRecentTables', () => {
  const store = new Map<string, string>()

  beforeEach(() => {
    store.clear()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      removeItem: (key: string) => store.delete(key),
      setItem: (key: string, value: string) => store.set(key, value)
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const fridayTable: RecentTable = {
    lineUp: [DEFAULT_QUIZ_SETTINGS, DEFAULT_BLINDTEST_SETTINGS],
    lineUpDeals: ['chance', 'both'],
    lineUpModes: [],
    lineUpTours: [],
    playedAt: 1_700_000_000_000,
    readyMade: 'music',
    roomCode: 'ABCD',
    roundCount: 8,
    roundsPlayed: 3,
    runningOrder: [1, 0]
  }

  it('[recent-tables] keeps none before any table was played', () => {
    expect(readStoredRecentTables()).toEqual({ data: [], status: 'success' })
  })

  it('[first-visit] empties the line-ups a device holds, and writes none on a device that holds none', () => {
    emptyStoredLineUps()

    expect([...store.keys()]).toEqual([])

    store.set(RECENT_TABLES_KEY, '[{"unreadable":true}]')
    emptyStoredLineUps()

    expect([...store.entries()]).toEqual([[RECENT_TABLES_KEY, '[]']])
  })

  it('[recent-tables] reads back the tables it wrote, in their order', () => {
    const later = {
      ...fridayTable,
      playedAt: 1_700_000_100_000,
      roomCode: 'EFGH'
    }

    writeStoredRecentTables([later, fridayTable])

    expect(readStoredRecentTables()).toEqual({
      data: [later, fridayTable],
      status: 'success'
    })
  })

  it('[recent-tables] drops a table it cannot read and keeps the rest', () => {
    store.set(
      RECENT_TABLES_KEY,
      JSON.stringify([
        { ...fridayTable, roomCode: 'not a code' },
        { ...fridayTable, lineUp: [{ kind: 'chess' }], roomCode: 'EFGH' },
        { ...fridayTable, readyMade: 'retired', roomCode: 'JKLM' },
        fridayTable
      ])
    )

    expect(readStoredRecentTables()).toEqual({
      data: [
        { ...fridayTable, readyMade: null, roomCode: 'JKLM' },
        fridayTable
      ],
      status: 'success'
    })
  })
})
