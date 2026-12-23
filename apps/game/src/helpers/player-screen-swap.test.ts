import { describe, expect, it } from 'vite-plus/test'

import { playerIdSchema } from '@melee/protocol/identifiers'

import { playerScreenLanding, swapsThePlayerScreen } from './player-screen-swap'
import { watchesTheRound } from './watched-round'

const SEAT = playerIdSchema.parse('seat-1')

const at = (
  phase: 'buzzed' | 'countdown' | 'finished' | 'lobby' | 'playing' | 'revealed',
  {
    isHostConnected = true,
    isLate = false,
    isPaused = false,
    hasNoTeam = false,
    sheetsClosed
  }: {
    isHostConnected?: boolean
    isLate?: boolean
    isPaused?: boolean
    hasNoTeam?: boolean
    sheetsClosed?: boolean
  } = {}
) => ({
  isHostConnected,
  isPaused,
  phase,
  round:
    sheetsClosed === undefined && !isLate
      ? null
      : {
          content: { kind: 'petitbac', sheetsClosed },
          duel: null,
          joinedAfterStart: isLate
        },
  settings: {
    teams: hasNoTeam
      ? ({ count: 2, kind: 'chosen' } as const)
      : ({ kind: 'off' } as const)
  },
  teams: [],
  youId: SEAT
})

describe('swapsThePlayerScreen', () => {
  it('[screen] replaces the lobby, the reveal and the final board as they come and go', () => {
    expect(
      swapsThePlayerScreen({ from: at('lobby'), to: at('countdown') })
    ).toBe(true)
    expect(
      swapsThePlayerScreen({ from: at('playing'), to: at('revealed') })
    ).toBe(true)
    expect(
      swapsThePlayerScreen({ from: at('buzzed'), to: at('revealed') })
    ).toBe(true)
    expect(
      swapsThePlayerScreen({ from: at('revealed'), to: at('countdown') })
    ).toBe(true)
    expect(
      swapsThePlayerScreen({ from: at('countdown'), to: at('finished') })
    ).toBe(true)
    expect(
      swapsThePlayerScreen({ from: at('finished'), to: at('lobby') })
    ).toBe(true)
  })

  it('[screen] never holds a press: the floor changing hands, the round dealt, a freeze lifted', () => {
    expect(
      swapsThePlayerScreen({ from: at('playing'), to: at('buzzed') })
    ).toBe(false)
    expect(
      swapsThePlayerScreen({ from: at('buzzed'), to: at('playing') })
    ).toBe(false)
    expect(
      swapsThePlayerScreen({ from: at('countdown'), to: at('playing') })
    ).toBe(false)
    expect(
      swapsThePlayerScreen({
        from: at('playing', { isPaused: true }),
        to: at('playing')
      })
    ).toBe(false)
    expect(
      swapsThePlayerScreen({
        from: at('playing', { isHostConnected: false }),
        to: at('playing')
      })
    ).toBe(false)
  })

  it('[screen] replaces the Petit Bac sheet with its vote, and never reopens the sheet', () => {
    expect(
      swapsThePlayerScreen({
        from: at('playing', { sheetsClosed: false }),
        to: at('playing', { sheetsClosed: true })
      })
    ).toBe(true)
    expect(
      swapsThePlayerScreen({
        from: at('playing', { sheetsClosed: true }),
        to: at('playing', { sheetsClosed: true })
      })
    ).toBe(false)
  })

  it('[screen] replaces a round frozen, and leaves the reveal and the final board their own word for the host away', () => {
    expect(
      swapsThePlayerScreen({
        from: at('playing'),
        to: at('playing', { isPaused: true })
      })
    ).toBe(true)
    expect(
      swapsThePlayerScreen({
        from: at('playing'),
        to: at('playing', { isHostConnected: false })
      })
    ).toBe(true)
    expect(
      swapsThePlayerScreen({
        from: at('revealed'),
        to: at('revealed', { isHostConnected: false })
      })
    ).toBe(false)
    expect(
      swapsThePlayerScreen({
        from: at('finished'),
        to: at('finished', { isHostConnected: false })
      })
    ).toBe(false)
  })

  it('[screen] draws the first view as it comes', () => {
    expect(swapsThePlayerScreen({ from: null, to: at('revealed') })).toBe(false)
  })
})

describe('playerScreenLanding', () => {
  it('[screen] fades the countdown off over the round it counted in, which takes presses at once', () => {
    expect(
      playerScreenLanding({ from: at('countdown'), to: at('playing') })
    ).toBe('faded-over')
  })

  it('[screen] draws the floor changing hands as it comes', () => {
    expect(playerScreenLanding({ from: at('buzzed'), to: at('playing') })).toBe(
      'drawn'
    )
  })

  it('[screen] swaps what swapsThePlayerScreen lists', () => {
    expect(
      playerScreenLanding({ from: at('playing'), to: at('revealed') })
    ).toBe('swapped')
  })

  it('[latecomer] swaps every stage a seat looks on at, since it presses nothing', () => {
    const changes = [
      [at('playing', { isLate: true }), at('buzzed', { isLate: true })],
      [at('buzzed', { isLate: true }), at('playing', { isLate: true })],
      [
        at('playing', { isLate: true, isPaused: true }),
        at('playing', { isLate: true })
      ],
      [
        at('playing', { isHostConnected: false, isLate: true }),
        at('playing', { isLate: true })
      ],
      [
        at('playing', { isLate: true, hasNoTeam: true }),
        at('playing', { isLate: true })
      ]
    ] as const

    for (const [from, to] of changes) {
      expect(playerScreenLanding({ from, to })).toBe('swapped')
    }
  })

  it('[latecomer] draws a snapshot that keeps the stage, and the first one, as they come', () => {
    const watching = at('playing', { isLate: true })

    expect(playerScreenLanding({ from: watching, to: watching })).toBe('drawn')
    expect(playerScreenLanding({ from: null, to: watching })).toBe('drawn')
  })

  it('[latecomer] leaves a duel and a pairs wave to the screens those rounds have', () => {
    const late = at('playing', { isLate: true })
    const round = { duel: null, joinedAfterStart: true }
    const waves = (count: number) => ({ kind: 'pairsbrawl', wave: { count } })

    expect(watchesTheRound(late)).toBe(true)
    expect(
      watchesTheRound({ ...late, round: { ...round, content: waves(1) } })
    ).toBe(true)
    expect(
      watchesTheRound({ ...late, round: { ...round, content: waves(3) } })
    ).toBe(false)
    expect(
      watchesTheRound({
        ...late,
        round: { ...round, content: { kind: 'quiz' }, duel: { seatIds: [] } }
      })
    ).toBe(false)
  })
})
