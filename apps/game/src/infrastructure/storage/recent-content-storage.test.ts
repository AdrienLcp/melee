import { describe, expect, it } from 'vite-plus/test'

import { RECENT_CONTENT_MAX } from '@melee/protocol/recent-content'

import { mergedRecentContent } from './recent-content-storage'

describe('mergedRecentContent', () => {
  it('[recent-content] moves what a table played to the newest end', () => {
    expect(
      mergedRecentContent({ kept: ['a', 'b', 'c'], played: ['b', 'd'] })
    ).toEqual(['a', 'c', 'b', 'd'])
  })

  it('[recent-content] changes nothing when the same table is merged twice', () => {
    const once = mergedRecentContent({ kept: ['a'], played: ['b', 'c'] })

    expect(mergedRecentContent({ kept: once, played: ['b', 'c'] })).toEqual(
      once
    )
  })

  it('[recent-content] drops the oldest past the cap', () => {
    const kept = Array.from({ length: RECENT_CONTENT_MAX }, (_, at) => `k${at}`)
    const merged = mergedRecentContent({ kept, played: ['new'] })

    expect(merged).toHaveLength(RECENT_CONTENT_MAX)
    expect(merged[0]).toBe('k1')
    expect(merged.at(-1)).toBe('new')
  })
})
