import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type {
  PairsBrawlRoundContent,
  PairsPicture as PictureIndex
} from '@melee/protocol/pairs-brawl'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { pairsBrawlContent } from '@/helpers/round-content'
import {
  PairsBoard,
  pairsCardStates,
  usePairsNow
} from '@/presentation/components/pairs-board'
import { PairsPicture } from '@/presentation/components/pairs-picture'
import { Pawn } from '@/presentation/components/pawn'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './pairs-table.sass'

/** The wall lays the board in four rows, as the box's tray holds it. */
const WALL_ROWS = 4

/** The pictures each seat won, in the order the board lists them. */
export const pairsWonBy = (
  content: PairsBrawlRoundContent
): Map<PlayerId, PictureIndex[]> => {
  const won = new Map<PlayerId, PictureIndex[]>()

  for (const card of content.cards) {
    if (card.wonBy !== null && card.picture !== null) {
      const pictures = won.get(card.wonBy) ?? []

      if (!pictures.includes(card.picture)) {
        won.set(card.wonBy, [...pictures, card.picture])
      }
    }
  }

  return won
}

type PairsTableProps = {
  clock: ClockEstimate | null
  players: readonly PublicPlayer[]
  round: RoundView
  /** The seat this screen holds, its cards ringed twice; `null` on the wall. */
  youId: PlayerId | null
}

/**
 * The board as the room watches it, on the wall or a console nobody plays
 * from: the rule, the board as large as the screen allows, and beside it how
 * many pairs are left and each seat's pairs in small cards, most first — a row
 * ringed while its seat shows a card. Past eight seats a line says which table
 * is on the board.
 */
export const PairsTable: React.FC<PairsTableProps> = (props) => {
  const content = pairsBrawlContent(props.round)

  return content === null ? null : <TableBoard {...props} content={content} />
}

const TableBoard: React.FC<
  PairsTableProps & { content: PairsBrawlRoundContent }
> = ({ clock, content, players, youId }) => {
  const translate = useTranslate()
  const now = usePairsNow({ clock, content })
  const states = pairsCardStates({ content, now })
  const won = pairsWonBy(content)
  const pairsLeft =
    content.cards.filter((card) => card.wonBy === null).length / 2
  const seatOf = (playerId: PlayerId): number =>
    players.findIndex((player) => player.id === playerId)
  const rows = content.seatIds
    .map((playerId, order) => ({
      isShowing: states.some((state) => state.holder === playerId),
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

  return (
    <section aria-label={translate('pairsbrawl.name')} className='pairs-table'>
      <header className='head'>
        <p className='rule'>{translate('pairsbrawl.rule')}</p>
        {content.wave.count > 1 && (
          <p className='wave'>
            {translate('pairsbrawl.wave', {
              count: content.wave.count,
              index: content.wave.index + 1
            })}
          </p>
        )}
      </header>
      <div className='body'>
        <div className='board-room'>
          <PairsBoard
            columns={Math.ceil(content.cards.length / WALL_ROWS)}
            content={content}
            now={now}
            players={players}
            states={states}
            youId={youId}
          />
        </div>
        <div className='side'>
          <p className='left' role='status'>
            {content.isCleared
              ? translate('pairsbrawl.cleared')
              : translate('pairsbrawl.left', { count: pairsLeft })}
          </p>
          <h3 className='side-head'>{translate('pairsbrawl.standings')}</h3>
          <ol className='rows' data-dense={rows.length > 6 || undefined}>
            {rows.map((row) => (
              <li
                className='row'
                data-showing={row.isShowing || undefined}
                data-you={row.playerId === youId || undefined}
                key={row.playerId}
              >
                <Pawn seat={row.seat} />
                <span className='name'>
                  {players[row.seat]?.nickname ?? ''}
                </span>
                <span className='tiles'>
                  {row.pictures.map((picture) => (
                    <span className='tile' key={picture}>
                      <PairsPicture picture={picture} />
                    </span>
                  ))}
                </span>
                <b className='count'>{row.pictures.length}</b>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
