import { nowMs } from '@/infrastructure/clock'

/**
 * How often a dragged volume reaches the room. Every frame republishes the
 * whole room to every screen, and a slider in 1% notches fires one per notch.
 */
export const VOLUME_SEND_INTERVAL_MS = 100

export type VolumeSender = {
  /** The notch under the finger; sent within `VOLUME_SEND_INTERVAL_MS`, the latest winning. */
  change: (volume: number) => void
  /** Drops what is waiting, for a console leaving the screen. */
  dispose: () => void
}

/**
 * A trailing throttle: the first notch goes out at once, the ones after it
 * once an interval has passed since the last send, and the last notch of a
 * drag always lands.
 */
export const createVolumeSender = (
  write: (volume: number) => void
): VolumeSender => {
  let latest = 0
  let lastSentAt = Number.NEGATIVE_INFINITY
  let timer: ReturnType<typeof setTimeout> | null = null

  const dispose = (): void => {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  const change = (volume: number): void => {
    latest = volume

    if (timer === null) {
      timer = setTimeout(
        () => {
          timer = null
          lastSentAt = nowMs()
          write(latest)
        },
        Math.max(0, lastSentAt + VOLUME_SEND_INTERVAL_MS - nowMs())
      )
    }
  }

  return { change, dispose }
}
