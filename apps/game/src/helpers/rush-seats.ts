import type { PlayerId } from '@melee/protocol/identifiers'
import type { RushRoundContent, RushTake } from '@melee/protocol/rush'

/**
 * Where a seat stands in the rush: still `in`, `taken` and safe, caught in
 * the `burst`, or the `lastIn`, left alone once every other seat took.
 */
export type RushSeatState = 'burst' | 'in' | 'lastIn' | 'taken'

export type RushSeat<TPlayer> = {
  player: TPlayer
  /** The seat's place in the room's roster, which its pawn is looked up by. */
  seat: number
  state: RushSeatState
  take: RushTake | null
}

/**
 * The seats a rush round is played by, in roster order, each with where it
 * stands: the seats the round opened on — every seat during the countdown,
 * when nobody is late yet — and of those only the two a duel names. A seat
 * that did not take is caught once the burst is published, which is the
 * reveal, save the one the round ended on.
 */
export const rushSeatsOf = <TPlayer extends { id: PlayerId }>({
  content,
  duelSeatIds,
  openedWith,
  players
}: {
  content: RushRoundContent
  duelSeatIds: readonly PlayerId[] | null
  openedWith: readonly PlayerId[] | null
  players: readonly TPlayer[]
}): RushSeat<TPlayer>[] =>
  players.flatMap((player, seat) => {
    const isPlaying =
      (openedWith === null || openedWith.includes(player.id)) &&
      (duelSeatIds === null || duelSeatIds.includes(player.id))

    if (!isPlaying) {
      return []
    }

    const take =
      content.takes.find((each) => each.playerId === player.id) ?? null

    const stateOf = (): RushSeatState => {
      if (take !== null) {
        return 'taken'
      }

      if (content.lastInId === player.id) {
        return 'lastIn'
      }

      return content.burst === null ? 'in' : 'burst'
    }

    return [{ player, seat, state: stateOf(), take }]
  })

/**
 * Where the pot stood as the round ended, in `POINT`s, and whether it burst
 * there: at the burst, or at the last take when the round ended on the seat
 * left in. `null` while the round runs.
 */
export const rushEndOf = (
  content: RushRoundContent
): { hasBurst: boolean; points: number } | null => {
  if (content.burst === null) {
    return null
  }

  if (content.lastInId !== null) {
    return {
      hasBurst: false,
      points: Math.max(0, ...content.takes.map((take) => take.points))
    }
  }

  return { hasBurst: true, points: content.burst }
}

/**
 * The level each take stands on above the reveal's ruler, the takes given
 * lowest first in printed points: the lowest level that is `room` clear of
 * the last take standing on it, a new one while fewer than `mostLevels`
 * stand, and past that the level whose last take is furthest back, where two
 * pawns may touch — twenty seats taking within ten points stand in a pile
 * rather than a tower the panel cannot hold.
 */
export const rushMarkLevelsOf = ({
  ats,
  mostLevels,
  room
}: {
  ats: readonly number[]
  mostLevels: number
  room: number
}): number[] => {
  const lastOn: number[] = []

  return ats.map((at) => {
    const clear = lastOn.findIndex((last) => at - last >= room)
    const level =
      clear !== -1
        ? clear
        : lastOn.length < mostLevels
          ? lastOn.length
          : lastOn.indexOf(Math.min(...lastOn))

    lastOn[level] = at

    return level
  })
}
