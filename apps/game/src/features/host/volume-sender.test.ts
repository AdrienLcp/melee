import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { nowMs } from '@/infrastructure/clock'

import { createVolumeSender, VOLUME_SEND_INTERVAL_MS } from './volume-sender'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('a dragged volume on its way to the room', () => {
  it('[volume] sends a drag once every interval, and always its last notch', () => {
    const written: { at: number; volume: number }[] = []
    const sender = createVolumeSender((volume) => {
      written.push({ at: nowMs(), volume })
    })
    const start = nowMs()

    for (let notch = 50; notch <= 80; notch += 1) {
      sender.change(notch / 100)
      vi.advanceTimersByTime(10)
    }

    vi.advanceTimersByTime(VOLUME_SEND_INTERVAL_MS)

    expect(written.length).toBeLessThanOrEqual(5)
    expect(written[0]).toEqual({ at: start, volume: 0.5 })
    expect(written.at(-1)?.volume).toBe(0.8)
    for (const [index, sent] of written.slice(1).entries()) {
      expect(sent.at - (written[index]?.at ?? 0)).toBeGreaterThanOrEqual(
        VOLUME_SEND_INTERVAL_MS
      )
    }
  })

  it('[volume] sends nothing once disposed', () => {
    const written: number[] = []
    const sender = createVolumeSender((volume) => {
      written.push(volume)
    })

    sender.change(0.3)
    sender.dispose()
    vi.advanceTimersByTime(VOLUME_SEND_INTERVAL_MS)

    expect(written).toEqual([])
  })
})
