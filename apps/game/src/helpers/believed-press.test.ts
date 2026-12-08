import { describe, expect, it } from 'vite-plus/test'

import type { ProtocolErrorMessage } from '@melee/protocol/server-message'

import { isPressBelieved } from './believed-press'

const refused = (code: ProtocolErrorMessage['code']): ProtocolErrorMessage => ({
  code,
  fatal: false,
  message: 'refused',
  type: 'error'
})

describe('a press sent and not yet confirmed', () => {
  it('[press] is believed while the server has refused nothing since', () => {
    expect(
      isPressBelieved({
        refusal: null,
        roundId: 'round-1',
        sent: { refusalAtPress: null, roundId: 'round-1' }
      })
    ).toBe(true)
  })

  it('[press] is taken back by a refusal that came after it', () => {
    expect(
      isPressBelieved({
        refusal: refused('room_paused'),
        roundId: 'round-1',
        sent: { refusalAtPress: null, roundId: 'round-1' }
      })
    ).toBe(false)
  })

  it('[press] is taken back by a second refusal of the same code', () => {
    const first = refused('host_away')

    expect(
      isPressBelieved({
        refusal: refused('host_away'),
        roundId: 'round-1',
        sent: { refusalAtPress: first, roundId: 'round-1' }
      })
    ).toBe(false)
  })

  it('[press] stays believed under a refusal already held when it left', () => {
    const earlier = refused('room_paused')

    expect(
      isPressBelieved({
        refusal: earlier,
        roundId: 'round-1',
        sent: { refusalAtPress: earlier, roundId: 'round-1' }
      })
    ).toBe(true)
  })

  it('[press] does not carry over to the next round', () => {
    expect(
      isPressBelieved({
        refusal: null,
        roundId: 'round-2',
        sent: { refusalAtPress: null, roundId: 'round-1' }
      })
    ).toBe(false)
  })

  it('[press] is not made before anything was sent', () => {
    expect(
      isPressBelieved({ refusal: null, roundId: 'round-1', sent: null })
    ).toBe(false)
  })
})
