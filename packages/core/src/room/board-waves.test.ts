import { describe, expect, it } from 'vite-plus/test'

import {
  boardWavesOf,
  outgrowsTheBoard,
  seatCapOf,
  waveCountFor
} from './board-waves'

describe('board waves', () => {
  it('[board-waves] splits twenty-four seats into three waves of eight, dealt in turn', () => {
    const seats = Array.from({ length: 24 }, (_, index) => `s${index}`)
    const waves = boardWavesOf({ seatIds: seats, size: 8 })

    expect(waves.map((wave) => wave.length)).toEqual([8, 8, 8])
    expect(waves[0]?.slice(0, 2)).toEqual(['s0', 's3'])
    expect(
      boardWavesOf({ seatIds: seats.slice(0, 10), size: 8 }).map(
        (wave) => wave.length
      )
    ).toEqual([5, 5])
    expect(boardWavesOf({ seatIds: seats.slice(0, 8), size: 8 })).toHaveLength(
      1
    )
  })

  it('[board-waves] caps the two board games at eight and no other', () => {
    expect(seatCapOf('pairsbrawl')).toBe(8)
    expect(seatCapOf('trails')).toBe(8)
    expect(seatCapOf('quiz')).toBeNull()
  })

  it('[board-waves] warns a room only once it holds more seats than the board', () => {
    expect(outgrowsTheBoard({ game: 'pairsbrawl', seats: 8 })).toBe(false)
    expect(outgrowsTheBoard({ game: 'pairsbrawl', seats: 9 })).toBe(true)
    expect(outgrowsTheBoard({ game: 'quiz', seats: 24 })).toBe(false)
    expect(waveCountFor({ game: 'pairsbrawl', seats: 17 })).toBe(3)
  })
})
