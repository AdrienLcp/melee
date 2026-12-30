import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { ABANDONED_SEAT_MS } from '@melee/core/room/seat-presence'

import { sendErrorReport } from '@/infrastructure/api/melee-api'
import { nowMs } from '@/infrastructure/clock'

import {
  forgetRoom,
  noteRoomAnswered,
  noteRoomView,
  reportFatalRefusal,
  watchUnhandledFaults
} from './diagnostics'

vi.mock('@/infrastructure/api/melee-api', () => ({ sendErrorReport: vi.fn() }))
vi.mock('@/infrastructure/browser', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  describeScreen: () => ({
    devicePixelRatio: 1,
    path: '/play/W7GE',
    userAgent: '',
    viewport: { height: 800, width: 400 }
  })
}))

const roomNotFound = {
  code: 'room_not_found',
  fatal: true,
  message: 'That room does not exist, or the game is over',
  type: 'error'
} as const

const seeRoom = (roundIndex: number): void => {
  noteRoomView({
    game: 'blindtest',
    isSeated: false,
    isSpeaker: false,
    phase: 'revealed',
    role: 'player',
    roomCode: 'W7GE',
    roundContentKind: null,
    roundIndex,
    settings: null,
    view: null
  })
}

describe('reportFatalRefusal', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', {})
    vi.mocked(sendErrorReport).mockClear()
    forgetRoom()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('[diagnostics] reports a room lost under a screen that was just playing in it', () => {
    seeRoom(1)
    vi.advanceTimersByTime(ABANDONED_SEAT_MS - 1)

    reportFatalRefusal(roomNotFound)

    expect(sendErrorReport).toHaveBeenCalledOnce()
  })

  it('[diagnostics] stays quiet for a screen that slept past its seat while the table closed', () => {
    seeRoom(2)
    vi.advanceTimersByTime(ABANDONED_SEAT_MS)

    reportFatalRefusal(roomNotFound)

    expect(sendErrorReport).not.toHaveBeenCalled()
  })

  it('[diagnostics] stays quiet when the snapshots of before the sleep land on waking', () => {
    seeRoom(4)
    noteRoomAnswered(nowMs())
    vi.advanceTimersByTime(ABANDONED_SEAT_MS)
    seeRoom(4)

    reportFatalRefusal(roomNotFound)

    expect(sendErrorReport).not.toHaveBeenCalled()
  })

  it('[diagnostics] reports a room lost long after the screen joined it, while it still answered', () => {
    seeRoom(5)
    vi.advanceTimersByTime(ABANDONED_SEAT_MS)
    noteRoomAnswered(nowMs())

    reportFatalRefusal(roomNotFound)

    expect(sendErrorReport).toHaveBeenCalledOnce()
  })

  it('[diagnostics] stays quiet for a console taken over from another screen', () => {
    seeRoom(3)

    reportFatalRefusal({ ...roomNotFound, code: 'host_already_connected' })

    expect(sendErrorReport).not.toHaveBeenCalled()
  })
})

describe('watchUnhandledFaults', () => {
  it('[diagnostics] reports a rejection, never a view transition the browser skipped', () => {
    const page = new EventTarget()
    const reject = (reason: unknown): void => {
      page.dispatchEvent(
        Object.assign(new Event('unhandledrejection'), { reason })
      )
    }
    vi.stubGlobal('window', page)
    vi.mocked(sendErrorReport).mockClear()
    watchUnhandledFaults()

    reject(
      new DOMException(
        'Transition was aborted because of invalid state. Document hidden',
        'InvalidStateError'
      )
    )
    expect(sendErrorReport).not.toHaveBeenCalled()

    reject(new TypeError('n is undefined'))
    expect(sendErrorReport).toHaveBeenCalledOnce()
    vi.unstubAllGlobals()
  })
})
