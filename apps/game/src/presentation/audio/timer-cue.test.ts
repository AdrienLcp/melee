import { describe, expect, it } from 'vite-plus/test'

import { countTones } from './timer-cue'

const countIn = (remainingMs: number, currentTime = 10) =>
  countTones({
    currentTime,
    fromSecond: 5,
    kind: 'countdown',
    remainingMs,
    volume: 1
  })

describe('countTones', () => {
  it('[timer-cue] lays a count of three and its go a whole second apart, all ahead of now', () => {
    const starts = countIn(3_600).map((tone) => tone.at)

    expect(starts).toHaveLength(4)
    expect(starts.every((at) => at > 10)).toBe(true)
    expect(
      starts.slice(1).map((at, index) => at - (starts[index] ?? 0))
    ).toEqual([1, 1, 1].map((gap) => expect.closeTo(gap, 9)))
    expect(starts.at(-1)).toBeCloseTo(13.6, 9)
  })

  it('[timer-cue] sounds the go lower and longer than every second before it', () => {
    const [go, ...seconds] = countIn(3_600).toReversed()

    expect(
      seconds.every(
        (tone) =>
          tone.hertz > (go?.hertz ?? 0) && tone.lengthS < (go?.lengthS ?? 0)
      )
    ).toBe(true)
  })

  it('[timer-cue] leaves a second already begun silent', () => {
    expect(countIn(2_500, 0).map((tone) => tone.at)).toEqual([
      expect.closeTo(0.5, 9),
      expect.closeTo(1.5, 9),
      expect.closeTo(2.5, 9)
    ])
  })

  it('[timer-cue] lets a call-off silence every tone still ahead, and keeps a go the round opened on', () => {
    const tones = countIn(3_600, 0)
    const calledOffAt = (time: number) =>
      tones.filter((tone) => time < tone.callableUntil).length

    expect(calledOffAt(1.2)).toBe(3)
    expect(calledOffAt(3.4)).toBe(0)
  })

  it('[timer-cue] ends a round clock on its last tick, with no go', () => {
    const tones = countTones({
      currentTime: 0,
      fromSecond: 5,
      kind: 'round',
      remainingMs: 8_000,
      volume: 1
    })

    expect(tones.map((tone) => tone.at)).toEqual([3, 4, 5, 6, 7])
  })
})
