import { describe, expect, it } from 'vitest'

import type { ProtocolErrorMessage } from '@melee/protocol/server-message'

import { doesSentAnswerStand, type SentAnswer } from './sent-answer'

const REFUSAL: ProtocolErrorMessage = {
  code: 'room_paused',
  fatal: false,
  message: 'the room is paused',
  type: 'error'
}

const HELD = { snapshot: 'held as the socket opened again' }
const LATER = { snapshot: 'sent by the server since' }

const sent = (over: Partial<SentAnswer<number>> = {}): SentAnswer<number> => ({
  doubtedIn: null,
  openings: 1,
  refusalAtSend: null,
  value: 2,
  ...over
})

const stands = (
  over: Partial<Parameters<typeof doesSentAnswerStand<number>>[0]>
) =>
  doesSentAnswerStand({
    isCounted: false,
    refusal: null,
    round: HELD,
    sent: sent(),
    ...over
  })

describe('doesSentAnswerStand', () => {
  it('[sent-answer] stands while the server has said nothing', () => {
    expect(stands({})).toBe(true)
  })

  it('[sent-answer] falls to a refusal newer than the press', () => {
    expect(stands({ refusal: REFUSAL })).toBe(false)
  })

  it('[sent-answer] ignores a refusal the press came after', () => {
    expect(
      stands({ refusal: REFUSAL, sent: sent({ refusalAtSend: REFUSAL }) })
    ).toBe(true)
  })

  it('[sent-answer] waits for a snapshot after a reconnection, then falls without it', () => {
    const doubted = sent({ doubtedIn: HELD })

    expect(stands({ sent: doubted })).toBe(true)
    expect(stands({ round: LATER, sent: doubted })).toBe(false)
  })

  it('[sent-answer] keeps an answer the room counts, whatever was refused since', () => {
    expect(
      stands({
        isCounted: true,
        refusal: REFUSAL,
        round: LATER,
        sent: sent({ doubtedIn: HELD })
      })
    ).toBe(true)
  })
})
