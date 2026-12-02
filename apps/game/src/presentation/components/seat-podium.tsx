import type React from 'react'

import type { GameKind } from '@melee/protocol/game'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer } from '@melee/protocol/room'

import { buildScoreboard, standsOnPodium } from '@melee/core/scoring/scoreboard'

import { shownPoints } from '@/helpers/shown-points'
import { Pawn } from '@/presentation/components/pawn'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { Podium, type PodiumTitles } from './podium'

import './seat-podium.sass'

type SeatPodiumProps = {
  /**
   * The steps are the game's result rather than a line under a winning team:
   * no heading, and drawn large enough to be the first thing the final board
   * says.
   */
  isWinners?: boolean
  /** Hears the games whose marks are printed with no name beside them. */
  onUnnamedChange?: (unnamed: ReadonlySet<GameKind>) => void
  players: readonly PublicPlayer[]
  /**
   * The games each seat played best, printed under its card: the final board
   * of an evening of several games. Omitted, no seat has any.
   */
  titles?: ReadonlyMap<PlayerId, readonly GameKind[]>
  /** How the titles are printed: named while they fit (the default), or as marks. */
  titlesShown?: PodiumTitles
  /**
   * The seat this screen holds, named so to a screen reader: its pawn's colour
   * is the mark a sighted reader has, a ring having read as a bigger card.
   */
  youId: PlayerId | null
}

/**
 * The best three seats, each pawn standing on its card: the final board of a
 * seat-by-seat evening, and on a team evening the seats under the winning
 * team, whose scores kept counting.
 *
 * Ranked as the scoreboard ranks, so a tie shares its place and the next one
 * is skipped; a seat on nought never climbs one.
 */
export const SeatPodium: React.FC<SeatPodiumProps> = ({
  isWinners = false,
  onUnnamedChange,
  players,
  titles,
  titlesShown = 'named',
  youId
}) => {
  const translate = useTranslate()
  const placed = buildScoreboard(players).filter(standsOnPodium)

  if (placed.length === 0) {
    return null
  }

  return (
    <section className='seat-podium' data-winners={isWinners || undefined}>
      {!isWinners && (
        <h2 className='title'>{translate('team.final.podium')}</h2>
      )}
      <Podium
        entries={placed.map(({ player, rank }) => ({
          id: player.id,
          isYou: player.id === youId,
          name: player.nickname,
          pawn: <Pawn seat={players.indexOf(player)} />,
          rank,
          score:
            player.board === null
              ? translate('player.score', { points: shownPoints(player.score) })
              : translate('board.at', { case: player.board.case }),
          titles: titles?.get(player.id) ?? []
        }))}
        onUnnamedChange={onUnnamedChange}
        titles={titlesShown}
      />
    </section>
  )
}
