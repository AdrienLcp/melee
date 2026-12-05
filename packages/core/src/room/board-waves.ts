import type { GameKind } from '@melee/protocol/game'
import type { PlayerId } from '@melee/protocol/identifiers'
import { PAIRS_WAVE_SIZE } from '@melee/protocol/pairs-brawl'
import { TRAILS_WAVE_SIZE } from '@melee/protocol/trails'

/**
 * The games whose board holds fewer seats than a room: a round seats this many
 * at most, and a room of more plays in waves, a round each in turn.
 */
const SEAT_CAP: Partial<Record<GameKind, number>> = {
  pairsbrawl: PAIRS_WAVE_SIZE,
  trails: TRAILS_WAVE_SIZE
}

/** How many seats a round of `game` holds, `null` for a game that seats the room. */
export const seatCapOf = (game: GameKind): number | null =>
  SEAT_CAP[game] ?? null

/** How many waves a room of `seats` plays `game` in: one for a game that seats the room. */
export const waveCountFor = ({
  game,
  seats
}: {
  game: GameKind
  seats: number
}): number => {
  const cap = seatCapOf(game)

  return cap === null ? 1 : Math.max(1, Math.ceil(seats / cap))
}

/**
 * Whether the room has outgrown `game`: what the cap's warning is said for,
 * before a round opens and never during one.
 */
export const outgrowsTheBoard = ({
  game,
  seats
}: {
  game: GameKind
  seats: number
}): boolean => waveCountFor({ game, seats }) > 1

/**
 * The room's seats split into waves of at most `size`, as even as they come,
 * dealt in turn so the order seats sat in spreads across them.
 */
export const boardWavesOf = ({
  seatIds,
  size
}: {
  seatIds: readonly PlayerId[]
  size: number
}): PlayerId[][] => {
  const count = Math.max(1, Math.ceil(seatIds.length / size))
  const waves = Array.from({ length: count }, (): PlayerId[] => [])

  seatIds.forEach((seatId, index) => {
    waves[index % count]?.push(seatId)
  })

  return waves
}
