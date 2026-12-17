import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_SCALE_SETTINGS } from '@melee/protocol/game'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings,
  type RoundContent,
  type RoundView
} from '@melee/protocol/room'
import type { PlayerServerMessage } from '@melee/protocol/server-message'

import { pointsForSize } from '@melee/core/scale/size-pay'
import { clockedPay } from '@melee/core/scoring/speed-bonus'

import { servedScaleFigures } from '@/infrastructure/scale/scale-figures'

import { startRoomHarness } from './node-room-harness'
import {
  basePointsFor,
  errorsIn,
  hostView,
  type Peer,
  playerView,
  type RoomHarness,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

vi.mock('@/env', async (importOriginal) => {
  const { env } = await importOriginal<typeof import('@/env')>()

  return { env: { ...env, TRIAL_GAMES: true } }
})

/** The pair is pinned rather than drawn: what is checked is what travels and what pays, not the deal. */
vi.mock('@melee/core/scale/scale-pairs', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@melee/core/scale/scale-pairs')>()

  return {
    ...actual,
    dealScalePair: <TFigure extends { id: string }>({
      figures
    }: {
      figures: readonly TFigure[]
    }) => {
      const reference = figures.find(({ id }) => id === 'person')
      const target = figures.find(({ id }) => id === 'giraffe')

      return reference && target ? { reference, target } : null
    }
  }
})

const figureOf = (id: string) => {
  const figure = servedScaleFigures().find((candidate) => candidate.id === id)

  if (figure === undefined) {
    throw new Error(`No figure ${id}`)
  }

  return figure
}

const TRUTH = figureOf('giraffe').heightMetres / figureOf('person').heightMetres

/** On trial, so a settings frame reaches it on a deployment whose switch is on. */
const SCALE: RoomSettings = {
  ...DEFAULT_ROOM_SETTINGS,
  countdownMs: 20,
  game: DEFAULT_SCALE_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.size,
  roundCount: 3
}

const scaleRound = (
  view: { round: RoundView | null } | null
): Extract<RoundContent, { kind: 'scale' }> | null => {
  const content = view?.round?.content

  return content?.kind === 'scale' ? content : null
}

const transcriptOf = (frames: { raw: string }[]): string =>
  frames.map(({ raw }) => raw).join('')

let harness: RoomHarness

beforeEach(async () => {
  harness = await startRoomHarness()
})

afterEach(async () => {
  await harness.stop()
})

const roundInPlay = async () => {
  const { code, host } = await harness.openRoom(SCALE)
  const zoe = await harness.seat({ code, nickname: 'Zoe' })
  const max = await harness.seat({ code, nickname: 'Max' })

  host.send({ type: 'host.startRound' })
  await waitFor(
    () => playerView(zoe)?.phase === 'playing',
    'the figures to go up'
  )

  return { host, max, roundId: playerView(zoe)?.round?.id ?? '', zoe }
}

const sendSize = ({
  ratio,
  roundId,
  seat,
  type = 'player.answer'
}: {
  ratio: number
  roundId: string
  seat: Peer<PlayerServerMessage>
  type?: 'player.answer' | 'player.lean'
}) => seat.send({ answer: { kind: 'size', ratio }, roundId, type })

describe('a to-scale round through the seam', () => {
  it('[scale] draws both figures on every seat and sends no size before the reveal, the seatless console alone holding the truth', async () => {
    const { host, zoe } = await roundInPlay()
    const round = scaleRound(playerView(zoe))

    expect(round?.target.file).toBe(figureOf('giraffe').file)
    expect(round?.reference.box).toEqual(figureOf('person').box)
    expect(round?.revealedRatio).toBeNull()
    expect(round?.revealedMetres).toBeNull()
    expect(round?.revealedSizes).toBeNull()
    expect(transcriptOf(zoe.frames)).not.toContain(String(TRUTH))
    expect(transcriptOf(zoe.frames)).not.toContain('heightMetres')
    expect(transcriptOf(zoe.frames)).not.toContain('"measure"')
    expect(hostView(host)?.currentContent).toEqual({
      kind: 'scale',
      ratio: TRUTH
    })
  })

  it('[scale] pays the true size the whole round, a farther one less and twice too big nothing, then reveals every size and the truth', async () => {
    const { host, max, roundId, zoe } = await roundInPlay()
    const lou = await harness.seat({
      code: hostView(host)?.code ?? '',
      nickname: 'Lou'
    })

    sendSize({ ratio: TRUTH, roundId, seat: zoe })
    sendSize({ ratio: TRUTH * 1.2, roundId, seat: max })
    await waitFor(
      () => (playerView(zoe)?.round?.answers.length ?? 0) === 2,
      'both sizes to land'
    )

    expect(lou.frames.length).toBeGreaterThan(0)
    expect(playerView(zoe)?.phase).toBe('revealed')

    const view = hostView(host)
    const zoeId = playerView(zoe)?.youId ?? null
    const maxId = playerView(max)?.youId ?? null

    const earned = (playerId: string | null) =>
      view?.round?.awards.find((award) => award.playerId === playerId)

    expect(earned(zoeId)?.isPerfect).toBe(true)
    expect(earned(zoeId)?.speedBonus).toBeGreaterThan(0)
    expect(basePointsFor({ playerId: maxId, view })).toBe(
      clockedPay({
        earned: pointsForSize({ ratio: 1.2 }),
        elapsedMs: 0,
        roundDurationMs: DEFAULT_SCALE_SETTINGS.roundDurationMs
      }).points
    )
    expect(earned(maxId)?.speedBonus).toBe(0)

    const revealed = scaleRound(playerView(max))

    expect(revealed?.revealedRatio).toBe(TRUTH)
    expect(revealed?.revealedMetres).toEqual({
      reference: { measure: 'height', metres: 1.75 },
      target: { measure: 'height', metres: 5.5 }
    })
    expect(
      revealed?.revealedSizes?.map(({ ratio }) => ratio).toSorted()
    ).toEqual([TRUTH, TRUTH * 1.2].toSorted())
    expect(revealed?.yourRatio).toBe(TRUTH * 1.2)
    expect(pointsForSize({ ratio: 2 })).toBe(0)
  })

  it('[scale] pays a seat that never sent on its last lean, and says so on its award', async () => {
    const { host, max, roundId, zoe } = await roundInPlay()

    sendSize({ ratio: 1, roundId, seat: zoe, type: 'player.lean' })
    sendSize({ ratio: TRUTH, roundId, seat: zoe, type: 'player.lean' })
    sendSize({ ratio: TRUTH, roundId, seat: max })
    await waitFor(
      () => (playerView(zoe)?.round?.answers.length ?? 0) === 1,
      'the sent size to land'
    )
    host.send({ roundId, type: 'host.reveal' })
    await waitFor(() => playerView(zoe)?.phase === 'revealed', 'the reveal')

    const award = hostView(host)?.round?.awards.find(
      ({ playerId }) => playerId === playerView(zoe)?.youId
    )

    expect(award).toMatchObject({
      isPerfect: true,
      isUnsent: true,
      speedBonus: 0
    })
  })

  it('[scale] refuses a size past the scale either way', async () => {
    const { roundId, zoe } = await roundInPlay()

    sendSize({ ratio: 40, roundId, seat: zoe })
    await waitFor(() => errorsIn(zoe).length === 1, 'the size refused')

    expect(scaleRound(playerView(zoe))?.yourRatio).toBeNull()
  })
})
