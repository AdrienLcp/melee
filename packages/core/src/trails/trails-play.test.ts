import { describe, expect, it } from 'vitest'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { TrailsStart, TrailsTurn } from '@melee/protocol/trails'

import {
  trailsBoardSizeFor,
  trailsStartSpots,
  trailsWavesOf
} from './trails-board'
import {
  playTrails,
  trailsEndStep,
  trailsLastedOf,
  trailsNextStepAt,
  trailsStepForPress
} from './trails-play'

const ana: PlayerId = 'ana'
const bea: PlayerId = 'bea'
const cid: PlayerId = 'cid'

const start = (
  playerId: PlayerId,
  x: number,
  y: number,
  direction: 0 | 1 | 2 | 3
): TrailsStart => ({ direction, playerId, x, y })

describe('the play', () => {
  it('[trails] runs a line straight into the edge', () => {
    const play = playTrails({
      columns: 5,
      rows: 5,
      starts: [start(ana, 2, 2, 1)],
      toStep: 10,
      turns: []
    })
    const [line] = play.lines

    expect(line?.cells).toEqual([
      [2, 2],
      [3, 2],
      [4, 2]
    ])
    expect(line?.crash).toEqual({
      cause: 'edge',
      otherId: null,
      step: 3,
      x: 5,
      y: 2
    })
    expect(play.endStep).toBe(3)
  })

  it('[trails] turns on the move the turn is filed on', () => {
    const play = playTrails({
      columns: 9,
      rows: 9,
      starts: [start(ana, 4, 4, 0)],
      toStep: 2,
      turns: [{ playerId: ana, side: 1, step: 2 }]
    })

    expect(play.lines[0]?.cells).toEqual([
      [4, 4],
      [4, 3],
      [5, 3]
    ])
    expect(play.lines[0]?.headings).toEqual([0, 1])
  })

  it('[trails] stops a line on a line already drawn, its own included', () => {
    const turns: TrailsTurn[] = [
      { playerId: ana, side: 1, step: 2 },
      { playerId: ana, side: 1, step: 3 },
      { playerId: ana, side: 1, step: 4 }
    ]
    const play = playTrails({
      columns: 9,
      rows: 9,
      starts: [start(ana, 4, 4, 0)],
      toStep: 10,
      turns
    })

    expect(play.lines[0]?.crash).toMatchObject({ cause: 'trail', step: 4 })
  })

  it('[trails] stops a line on the cell another head is leaving', () => {
    const play = playTrails({
      columns: 9,
      rows: 5,
      starts: [start(ana, 2, 2, 1), start(bea, 3, 2, 0)],
      toStep: 1,
      turns: []
    })

    expect(play.lines.map((line) => line.crash?.cause ?? null)).toEqual([
      'trail',
      null
    ])
  })

  it('[trails] calls a shared cell a head-on crash, naming the other', () => {
    const play = playTrails({
      columns: 9,
      rows: 5,
      starts: [start(ana, 2, 2, 1), start(bea, 4, 2, 3)],
      toStep: 10,
      turns: []
    })

    expect(play.lines.map((line) => line.crash)).toEqual([
      { cause: 'head', otherId: bea, step: 1, x: 3, y: 2 },
      { cause: 'head', otherId: ana, step: 1, x: 3, y: 2 }
    ])
  })

  it('[trails] calls two heads swapping cells a head-on crash', () => {
    const play = playTrails({
      columns: 9,
      rows: 5,
      starts: [start(ana, 3, 2, 1), start(bea, 4, 2, 3)],
      toStep: 10,
      turns: []
    })

    expect(play.lines.map((line) => line.crash?.cause)).toEqual([
      'head',
      'head'
    ])
  })

  it('[trails] ends a board of three when one line is left', () => {
    const board = {
      columns: 20,
      rows: 20,
      starts: [
        start(ana, 10, 10, 0),
        start(bea, 2, 18, 3),
        start(cid, 17, 2, 1)
      ],
      turns: []
    }

    expect(trailsEndStep({ ...board, maxSteps: 100 })).toBe(3)
    expect(playTrails({ ...board, toStep: 2 }).endStep).toBeNull()
  })

  it('[trails] stops at the ceiling with lines still running', () => {
    const turns: TrailsTurn[] = Array.from({ length: 40 }, (_, index) => ({
      playerId: ana,
      side: index % 2 === 0 ? 1 : -1,
      step: index + 1
    }))

    expect(
      trailsEndStep({
        columns: 50,
        maxSteps: 30,
        rows: 50,
        starts: [start(ana, 2, 48, 0), start(bea, 48, 2, 2)],
        turns: [...turns, ...turns.map((turn) => ({ ...turn, playerId: bea }))]
      })
    ).toBe(30)
  })

  it('[trails] counts a line out on move nine as lasting eight', () => {
    const play = playTrails({
      columns: 12,
      rows: 5,
      starts: [start(ana, 2, 2, 1), start(bea, 2, 4, 3)],
      toStep: 20,
      turns: []
    })
    const lasted = trailsLastedOf({
      endStep: play.endStep ?? 0,
      lines: play.lines
    })

    expect(play.endStep).toBe(3)
    expect(lasted.get(bea)).toBe(2)
    expect(lasted.get(ana)).toBe(3)
  })
})

describe('the press', () => {
  it('[trails] lands on the move after the next one', () => {
    expect(trailsStepForPress({ nextStep: 7, waitingSteps: [] })).toBe(8)
    expect(trailsStepForPress({ nextStep: 7, waitingSteps: [3] })).toBe(8)
  })

  it('[trails] queues a second press behind the first and drops a third', () => {
    expect(trailsStepForPress({ nextStep: 7, waitingSteps: [8] })).toBe(9)
    expect(trailsStepForPress({ nextStep: 7, waitingSteps: [8, 9] })).toBeNull()
  })

  it('[trails] reads the next move off the board clock', () => {
    expect(trailsNextStepAt({ elapsedMs: 0, stepMs: 200 })).toBe(1)
    expect(trailsNextStepAt({ elapsedMs: 199, stepMs: 200 })).toBe(1)
    expect(trailsNextStepAt({ elapsedMs: 200, stepMs: 200 })).toBe(2)
    expect(trailsNextStepAt({ elapsedMs: -50, stepMs: 200 })).toBe(1)
  })
})

describe('the board', () => {
  it('[trails] is the mock-ups board at eight and smaller for two', () => {
    expect(trailsBoardSizeFor(8)).toEqual({ columns: 40, rows: 26 })
    expect(trailsBoardSizeFor(2)).toEqual({ columns: 28, rows: 18 })
  })

  it('[trails] opens eight lines on distinct cells with room ahead', () => {
    const size = trailsBoardSizeFor(8)
    const spots = trailsStartSpots({ ...size, count: 8 })
    const starts = spots.map((spot, index) => ({
      ...spot,
      playerId: `p${index}`
    }))

    expect(new Set(spots.map(({ x, y }) => `${x},${y}`)).size).toBe(8)
    expect(
      trailsEndStep({ ...size, maxSteps: 400, starts, turns: [] })
    ).toBeGreaterThan(4)
  })

  it('[trails] splits twenty-four seats into three waves of eight, dealt in turn', () => {
    const seats = Array.from({ length: 24 }, (_, index) => `s${index}`)
    const waves = trailsWavesOf(seats)

    expect(waves.map((wave) => wave.length)).toEqual([8, 8, 8])
    expect(waves[0]?.slice(0, 2)).toEqual(['s0', 's3'])
    expect(
      trailsWavesOf(seats.slice(0, 10)).map((wave) => wave.length)
    ).toEqual([5, 5])
    expect(trailsWavesOf(seats.slice(0, 8))).toHaveLength(1)
  })
})
