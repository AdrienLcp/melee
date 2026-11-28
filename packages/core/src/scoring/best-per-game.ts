import type { GameKind } from '@melee/protocol/game'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { PlayedGame } from '@melee/protocol/played-game'

/** One seat's place on one game of the evening. */
export type GamePlace = {
  /** Its points a round on that game, on the board's scale. */
  average: number
  playerId: PlayerId
  /** Standard competition ranking: two seats level in 2nd are both 2nd. */
  rank: number
}

export type GameBest = {
  /**
   * The best seats' points a round on that game, on the board's scale:
   * their total over every round the room played on it, so a seat that sat
   * down late is not crowned by the one round it played.
   */
  average: number
  /** Every seat sharing the best total, in the order the game paid them; empty when it paid nobody. */
  bestIds: PlayerId[]
  kind: GameKind
  /** Every seat still at the table that the game paid, best first. */
  places: GamePlace[]
}

/**
 * Who played each game of the evening best, among the seats still at the
 * table: the highest total on its rounds, a tie crowning every seat in it.
 * A game counts once — every rubric, mode, variant and replay of one kind is
 * folded into it, its rounds and totals summed — in the order each was first
 * played. Ranking by the average is ranking by the total, every seat sharing
 * the one round count.
 */
export const bestPerGame = ({
  games,
  seatIds
}: {
  games: readonly PlayedGame[]
  seatIds: readonly PlayerId[]
}): GameBest[] =>
  foldedByKind(games).map(({ kind, roundCount, totals }) => {
    const ordered = [...totals.entries()]
      .filter(([playerId, points]) => points > 0 && seatIds.includes(playerId))
      .toSorted(([, left], [, right]) => right - left)
    const places = ordered.map(([playerId, points]) => ({
      average: points / roundCount,
      playerId,
      rank: ordered.findIndex(([, other]) => other === points) + 1
    }))
    const best = places.filter((place) => place.rank === 1)

    return {
      average: best[0]?.average ?? 0,
      bestIds: best.map((place) => place.playerId),
      kind,
      places
    }
  })

/** Each seat's games, in the evening's order: the ones it played best, a tie crowning every seat in it. */
export const titlesBySeat = (
  bests: readonly GameBest[]
): ReadonlyMap<PlayerId, readonly GameKind[]> => {
  const titles = new Map<PlayerId, GameKind[]>()

  for (const { bestIds, kind } of bests) {
    for (const playerId of bestIds) {
      titles.set(playerId, [...(titles.get(playerId) ?? []), kind])
    }
  }

  return titles
}

/**
 * What the final board says of each game: nothing in an evening of one game,
 * whose podium already crowns its best seat, and otherwise every game's best
 * and the games each seat topped.
 */
export const gameTitlesOf = ({
  games,
  seatIds
}: {
  games: readonly PlayedGame[]
  seatIds: readonly PlayerId[]
}): {
  bests: GameBest[]
  titles: ReadonlyMap<PlayerId, readonly GameKind[]>
} => {
  const bests = bestPerGame({ games, seatIds })

  return bests.length < 2
    ? { bests: [], titles: new Map() }
    : { bests, titles: titlesBySeat(bests) }
}

const foldedByKind = (
  games: readonly PlayedGame[]
): { kind: GameKind; roundCount: number; totals: Map<PlayerId, number> }[] => {
  const folded = new Map<
    GameKind,
    { kind: GameKind; roundCount: number; totals: Map<PlayerId, number> }
  >()

  for (const game of games) {
    const fold = folded.get(game.kind) ?? {
      kind: game.kind,
      roundCount: 0,
      totals: new Map<PlayerId, number>()
    }

    fold.roundCount += game.roundCount

    for (const { playerId, points } of game.totals) {
      fold.totals.set(playerId, (fold.totals.get(playerId) ?? 0) + points)
    }

    folded.set(game.kind, fold)
  }

  return [...folded.values()]
}
