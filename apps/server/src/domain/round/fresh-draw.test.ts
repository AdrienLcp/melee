import { describe, expect, it } from 'vite-plus/test'

import { drawFresh } from './fresh-draw'

const BANK = ['a', 'b', 'c']

/** The bank's first row the set does not hold, spent into it as the atlas does. */
const firstUnplayed = (playedIds: Set<string>): string | null => {
  const row = BANK.find((id) => !playedIds.has(id)) ?? null

  if (row !== null) {
    playedIds.add(row)
  }

  return row
}

const roomOf = ({
  played,
  recent
}: {
  played: readonly string[]
  recent: readonly string[]
}) => ({
  playedContentIds: new Set(played),
  recentContentIds: new Set(recent)
})

describe('drawFresh', () => {
  it('[recent-content] deals around what the last tables played while the bank holds more', () => {
    const room = roomOf({ played: [], recent: ['a', 'b'] })

    expect(drawFresh(room, firstUnplayed)).toBe('c')
    expect([...room.playedContentIds]).toEqual(['c'])
  })

  it('[recent-content] deals a row the last tables played once nothing else is left', () => {
    const room = roomOf({ played: ['c'], recent: ['a', 'b'] })

    expect(drawFresh(room, firstUnplayed)).toBe('a')
  })

  it('[recent-content] never deals what this table played, recent or not', () => {
    const room = roomOf({ played: BANK, recent: ['a'] })

    expect(drawFresh(room, firstUnplayed)).toBeNull()
  })
})
