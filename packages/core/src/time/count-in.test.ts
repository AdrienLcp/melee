import { describe, expect, it } from 'vite-plus/test'

import { COUNT_IN_LEAD_MS, countInMs } from './count-in'

describe('countInMs', () => {
  it('[clock] opens a count of seconds a silent beat early', () => {
    expect(countInMs(3_000)).toBe(3_000 + COUNT_IN_LEAD_MS)
  })

  it('[clock] gives a count under a second no beat, and no count none', () => {
    expect(countInMs(400)).toBe(400)
    expect(countInMs(0)).toBe(0)
  })
})
