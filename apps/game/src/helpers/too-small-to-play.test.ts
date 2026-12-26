import { describe, expect, it } from 'vite-plus/test'

import { isTooSmallToPlay } from './too-small-to-play'

describe('a screen too small to play on', () => {
  it('[layout] refuses the cover screen of a closed Flip', () => {
    expect(isTooSmallToPlay({ height: 361, width: 399 })).toBe(true)
    expect(isTooSmallToPlay({ height: 400, width: 466 })).toBe(true)
  })

  it('[layout] keeps the smallest phone, either way up', () => {
    expect(isTooSmallToPlay({ height: 568, width: 320 })).toBe(false)
    expect(isTooSmallToPlay({ height: 320, width: 568 })).toBe(false)
  })
})
