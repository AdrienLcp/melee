import { describe, expect, it } from 'vite-plus/test'

import { placeOf, reportIdOf } from './admin-place'

describe('the place an address names', () => {
  it('[admin] is a view, what it has open, and the round of a table', () => {
    expect(placeOf(['sessions', 't1', 'r1'])).toEqual({
      itemId: 't1',
      roundId: 'r1',
      view: 'sessions'
    })
    expect(placeOf(['activity'])).toEqual({
      itemId: null,
      roundId: null,
      view: 'activity'
    })
  })

  it.each([[[]], [['nowhere', 't1']]])(
    "[admin] is the sessions' list for %j",
    (segments) => {
      expect(placeOf(segments)).toEqual({
        itemId: null,
        roundId: null,
        view: 'sessions'
      })
    }
  )

  it('[admin] opens a report on a whole positive id alone', () => {
    expect(reportIdOf(placeOf(['reports', '42']))).toBe(42)
    expect(reportIdOf(placeOf(['reports']))).toBeNull()
    expect(reportIdOf(placeOf(['reports', 'x']))).toBeNull()
    expect(reportIdOf(placeOf(['sessions', '42']))).toBeNull()
  })
})
