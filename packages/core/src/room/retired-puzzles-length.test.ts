import { describe, expect, it } from 'vite-plus/test'

import { DEFAULT_PUZZLES_ROUND_MS } from '@melee/protocol/puzzles'

import { withPuzzlesOnTheMinute } from './retired-puzzles-length'

describe('withPuzzlesOnTheMinute', () => {
  it('[retired-puzzles-length] reads a Casse-tête kept at the trial’s three minutes on the minute', () => {
    const stored = {
      games: {
        puzzles: { game: { kind: 'puzzles', roundDurationMs: 180_000 } }
      }
    }

    expect(withPuzzlesOnTheMinute(stored)).toEqual({
      games: {
        puzzles: {
          game: { kind: 'puzzles', roundDurationMs: DEFAULT_PUZZLES_ROUND_MS }
        }
      }
    })
  })

  it('[retired-puzzles-length] keeps a length a host picked', () => {
    const stored = [{ kind: 'puzzles', roundDurationMs: 120_000 }]

    expect(withPuzzlesOnTheMinute(stored)).toEqual(stored)
  })
})
