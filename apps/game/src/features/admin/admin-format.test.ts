import { describe, expect, it } from 'vite-plus/test'

import { hoursAndMinutesOf } from './admin-format'

describe('hoursAndMinutesOf', () => {
  it('[admin] keeps minutes under the hour and splits past it', () => {
    expect(hoursAndMinutesOf(42.4)).toEqual({ h: 0, m: 42 })
    expect(hoursAndMinutesOf(76)).toEqual({ h: 1, m: 16 })
    expect(hoursAndMinutesOf(119.6)).toEqual({ h: 2, m: 0 })
  })
})
