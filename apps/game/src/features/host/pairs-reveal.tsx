import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PairsBrawlRoundContent } from '@melee/protocol/pairs-brawl'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { pairsBrawlContent } from '@/helpers/round-content'
import { shownPoints } from '@/helpers/shown-points'
import { usePlaysOnTrack } from '@/presentation/components/board-kind'
import {
  PairsBoard,
  pairsCardStates
} from '@/presentation/components/pairs-board'
import { PairsPicture } from '@/presentation/components/pairs-picture'
import { Pawn } from '@/presentation/components/pawn'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { pairsWonBy } from './pairs-table'

import './pairs-reveal.sass'

type PairsRevealProps = {
  /** Cards a row: four on a narrow screen, half the board's pairs on the wall. */
  columns: number
  players: readonly PublicPlayer[]
  round: RoundView
  /** The seat this screen holds, underlined in the ranking; `null` on the wall. */
  youId: PlayerId | null
}

/**
 * The board as it ended, every card face up and each pair in its finder's
 * colour so the table reads at a glance who swept what, beside the seats
 * ranked by their pairs: the small cards each won and what the round paid.
 * A seat that found nothing stays listed, with no card. Equal pairs share a
 * place.
 */
export const PairsReveal: React.FC<PairsRevealProps> = (props) => {
  const content = pairsBrawlContent(props.round)

  return content === null ? null : <RevealBoard {...props} content={content} />
}

const RevealBoard: React.FC<
  PairsRevealProps & { content: PairsBrawlRoundContent }
> = ({ columns, content, players, round, youId }) => {
  const translate = useTranslate()
  const isOnTrack = usePlaysOnTrack()
  const won = pairsWonBy(content)
  const states = pairsCardStates({ content, now: 0 })
  const seatOf = (playerId: PlayerId): number =>
    players.findIndex((player) => player.id === playerId)
  const ranked = content.seatIds
    .map((playerId, order) => ({
      order,
      pictures: won.get(playerId) ?? [],
      playerId,
      seat: seatOf(playerId)
    }))
    .filter((row) => row.seat !== -1)
    .toSorted(
      (left, right) =>
        right.pictures.length - left.pictures.length || left.order - right.order
    )
  const placeOf = (count: number): number =>
    ranked.findIndex((row) => row.pictures.length === count) + 1
  const most = Math.max(0, ...ranked.map((row) => row.pictures.length))
  const paidTo = (playerId: PlayerId): number =>
    round.awards.find((award) => award.playerId === playerId)?.points ?? 0

  return (
    <div className='pairs-reveal'>
      <div className='board-room'>
        <PairsBoard
          columns={columns}
          content={content}
          isRevealed
          now={0}
          players={players}
          states={states}
          youId={youId}
        />
      </div>
      <ol className='ranking' data-dense={ranked.length > 6 || undefined}>
        {ranked.map((row, index) => (
          <li
            className='rank-row'
            data-none={row.pictures.length === 0 || undefined}
            data-won={(most > 0 && row.pictures.length === most) || undefined}
            data-you={row.playerId === youId || undefined}
            key={row.playerId}
            style={{ '--delay': `${index * 70}ms` }}
          >
            <span aria-hidden='true' className='place'>
              {placeOf(row.pictures.length)}
            </span>
            <Pawn seat={row.seat} />
            <span className='who'>
              <span className='name'>{players[row.seat]?.nickname ?? ''}</span>
              <span className='why'>
                {row.pictures.length === 0
                  ? translate('pairsbrawl.noPair')
                  : translate('pairsbrawl.pairs', {
                      count: row.pictures.length
                    })}
              </span>
            </span>
            <span aria-hidden='true' className='tiles'>
              {row.pictures.map((picture) => (
                <span className='tile' key={picture}>
                  <PairsPicture picture={picture} />
                </span>
              ))}
            </span>
            {!isOnTrack && (
              <span className='paid'>
                {translate('round.scored', {
                  points: shownPoints(paidTo(row.playerId))
                })}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
