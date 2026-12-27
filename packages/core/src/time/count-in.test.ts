import { describe, expect, it } from 'vite-plus/test'

import {
  COUNT_IN_LEAD_MS,
  countdownMsOf,
  countInMs,
  RULE_COUNTDOWN_MS
} from './count-in'

describe('countInMs', () => {
  it('[clock] opens a count of seconds a silent beat early', () => {
    expect(countInMs(3_000)).toBe(3_000 + COUNT_IN_LEAD_MS)
  })

  it('[clock] gives a count under a second no beat, and no count none', () => {
    expect(countInMs(400)).toBe(400)
    expect(countInMs(0)).toBe(0)
  })
})

describe('countdownMsOf', () => {
  it('[clock] leaves time to read the rule of a game the table has not played', () => {
    const countdownMs = 3_000

    expect(countdownMsOf({ countdownMs, isFirstOfItsGame: true })).toBe(
      RULE_COUNTDOWN_MS
    )
    expect(countdownMsOf({ countdownMs, isFirstOfItsGame: false })).toBe(
      countdownMs
    )
  })

  it('[clock] never cuts a longer count, nor lengthens one that strikes nothing', () => {
    expect(countdownMsOf({ countdownMs: 10_000, isFirstOfItsGame: true })).toBe(
      10_000
    )
    expect(countdownMsOf({ countdownMs: 0, isFirstOfItsGame: true })).toBe(0)
  })
})
