import { describe, expect, it } from 'vite-plus/test'

import { durationReadingOf } from './duration-reading'

describe('a duration as a screen reads it', () => {
  it('[duration] reads seconds to the tenth under a minute', () => {
    expect(durationReadingOf(37_640)).toEqual({
      kind: 'seconds',
      seconds: 37.6
    })
    expect(durationReadingOf(30_000)).toEqual({ kind: 'seconds', seconds: 30 })
  })

  it('[duration] reads minutes and whole seconds from a minute on', () => {
    expect(durationReadingOf(157_600)).toEqual({
      kind: 'minutes',
      minutes: 2,
      seconds: 38
    })
    expect(durationReadingOf(300_000)).toEqual({
      kind: 'minutes',
      minutes: 5,
      seconds: 0
    })
  })

  it('[duration] turns a minute once the tenth would round up to it', () => {
    expect(durationReadingOf(59_960)).toEqual({
      kind: 'minutes',
      minutes: 1,
      seconds: 0
    })
  })
})
