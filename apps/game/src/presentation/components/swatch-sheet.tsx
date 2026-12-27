import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { revealedColoursInOrder, swatchContent } from '@/helpers/round-content'
import { roundPlaceOf, roundScorers } from '@/helpers/round-scorers'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { usePlaysOnTrack } from './board-kind'
import { Pawn } from './pawn'
import {
  AwardFigure,
  LiftNote,
  UnpaidFigure,
  UnsentSeats
} from './round-podium'
import { VisuallyHidden } from './visually-hidden'

import './swatch-sheet.sass'

type SwatchSheetProps = {
  /** Needed to turn the colours' player ids into names and pawns. */
  players: readonly PublicPlayer[]
  round: RoundView
  /** The seat this screen holds, ringed on the sheet. */
  youId: PlayerId | null
}

/**
 * Every seat's rebuilt colour on one sheet, nearest first, each laid against
 * the colour shown, which runs unbroken down the sheet's end with the points
 * printed on it: a near guess melts into it, a far one stops at a line. A
 * seat's own screen scrolls, so it lists every seat the round opened on, the
 * silent ones last.
 */
export const SwatchSheet: React.FC<SwatchSheetProps> = ({
  players,
  round,
  youId
}) => {
  const translate = useTranslate()
  const isOnTrack = usePlaysOnTrack()
  const shown = swatchContent(round)?.colour ?? null

  if (shown === null) {
    return null
  }

  const sent = revealedColoursInOrder(round)
  const silent = (
    round.openedWithPlayerIds ?? players.map((player) => player.id)
  )
    .filter((id) => !sent.some((guess) => guess.playerId === id))
    .map((playerId) => ({ colour: null, playerId }))

  return (
    <div className='swatch-sheet' style={{ '--swatch-shown': shown }}>
      <div className='held-against'>
        <p className='shown'>
          <span className='tag'>{translate('swatch.reveal.title')}</span>
        </p>
        <ol aria-label={translate('swatch.reveal.table')}>
          {[...sent, ...silent].map(({ colour, playerId }, order) => {
            const seat = players.findIndex((player) => player.id === playerId)
            const board = players[seat]?.board ?? null
            const award = round.awards.find(
              (each) => each.playerId === playerId
            )
            const place = roundPlaceOf({
              awards: round.awards,
              isOnTrack,
              playerId
            })
            const isYours = playerId === youId

            return (
              <li
                className={isYours ? 'you' : undefined}
                data-unpaid={place === null || undefined}
                key={playerId}
                style={{ '--order': order }}
              >
                <span className='seat'>
                  <span aria-hidden={place === null} className='place'>
                    {place}
                  </span>
                  <Pawn seat={seat} />
                  <span className='nickname'>
                    {players[seat]?.nickname ?? '—'}
                    {isYours && (
                      <VisuallyHidden elementType='span'>
                        {` (${translate('player.you')})`}
                      </VisuallyHidden>
                    )}
                    {colour === null && (
                      <span className='silent'>
                        {translate('round.silent')}
                      </span>
                    )}
                    <LiftNote board={board} />
                  </span>
                </span>
                <span
                  className='guess'
                  data-empty={colour === null || undefined}
                  style={colour === null ? undefined : { '--swatch': colour }}
                />
                <span className='paid'>
                  {award === undefined ? (
                    <UnpaidFigure board={board} />
                  ) : (
                    <AwardFigure award={award} board={board} />
                  )}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
      <UnsentSeats
        awards={roundScorers({ awards: round.awards, isOnTrack })}
        players={players}
      />
    </div>
  )
}
