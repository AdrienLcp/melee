import { describe, expect, it } from 'vite-plus/test'

import type { TrailsRoundContent } from '@melee/protocol/trails'

import {
  lineFrameAt,
  projectedTrails,
  trailsLastedMs,
  trailsStepAt,
  turnCellsOf
} from './trails-frame'

const board: TrailsRoundContent = {
  columns: 6,
  kind: 'trails',
  maxSteps: 50,
  opensAt: 1_000,
  rows: 5,
  starts: [{ direction: 1, playerId: 'ana', x: 1, y: 2 }],
  stepMs: 200,
  stoppedAt: null,
  turns: [],
  wave: { count: 1, index: 0 }
}

describe('the frame', () => {
  it('[trails] glides a head between two cells', () => {
    const [line] = projectedTrails({ content: board, ownTurns: [] }).lines

    if (line === undefined) {
      throw new Error('One line was dealt')
    }

    expect(lineFrameAt(line, 1.5).points).toEqual([
      [1, 2],
      [2, 2],
      [2.5, 2]
    ])
  })

  it('[trails] stops a crashed line half a cell into the edge', () => {
    const [line] = projectedTrails({ content: board, ownTurns: [] }).lines

    if (line === undefined) {
      throw new Error('One line was dealt')
    }

    const frame = lineFrameAt(line, 7)

    expect(frame.isOut).toBe(true)
    expect(frame.points.at(-1)).toEqual([5.5, 2])
    expect(frame.crash?.cause).toBe('edge')
  })

  it('[trails] never runs the clock past the end of the board', () => {
    const play = projectedTrails({ content: board, ownTurns: [] })

    expect(trailsStepAt({ content: board, play, serverTime: 1_300 })).toBe(1.5)
    expect(trailsStepAt({ content: board, play, serverTime: 99_000 })).toBe(5)
    expect(
      trailsStepAt({
        content: { ...board, stoppedAt: 2 },
        play,
        serverTime: 99_000
      })
    ).toBe(2)
  })

  it('[trails] plays the seat its own press before the server carries it back', () => {
    const [line] = projectedTrails({
      content: board,
      ownTurns: [{ playerId: 'ana', side: 1, step: 2 }]
    }).lines

    expect(line?.cells.slice(0, 3)).toEqual([
      [1, 2],
      [2, 2],
      [2, 3]
    ])
  })

  it('[trails] shows the two cells beside the one the line enters', () => {
    const [line] = projectedTrails({ content: board, ownTurns: [] }).lines

    if (line === undefined) {
      throw new Error('One line was dealt')
    }

    expect(turnCellsOf({ columns: 6, line, rows: 5, step: 0 })).toEqual({
      left: [2, 1],
      right: [2, 3]
    })
  })

  it('[trails] counts a line out on move nine eight moves long', () => {
    expect(trailsLastedMs({ moves: 8, stepMs: 260 })).toBe(2_080)
  })
})
