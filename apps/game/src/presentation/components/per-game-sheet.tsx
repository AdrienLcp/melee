import type React from 'react'
import { DialogTrigger } from 'react-aria-components'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer } from '@melee/protocol/room'

import type { GameBest, GamePlace } from '@melee/core/scoring/best-per-game'
import { PODIUM_PLACES } from '@melee/core/scoring/scoreboard'

import { shownPoints } from '@/helpers/shown-points'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'

import { Button } from './button'
import { Leaflet } from './leaflet'
import { Pawn } from './pawn'
import { SpineMark } from './spine-mark'
import { VisuallyHidden } from './visually-hidden'

import './per-game-sheet.sass'

type PerGameSheetProps = {
  /** Every game of the evening, folded by kind; empty draws no press. */
  bests: readonly GameBest[]
  players: readonly PublicPlayer[]
  /** The seat reading it, whose own place each game adds; `null` on a screen nobody sits at. */
  youId: PlayerId | null
}

/**
 * The final board's detail behind a press: one row a game, its best three
 * seats and what each earned a round on it, and the reader's own place. The
 * press carries the reader's own titles beside its name. The sheet scrolls in
 * its own box, never the board under it.
 */
export const PerGameSheet: React.FC<PerGameSheetProps> = ({
  bests,
  players,
  youId
}) => {
  const translate = useTranslate()

  if (bests.length === 0) {
    return null
  }

  const label = translate('round.bestPerGame.title')
  const own = bests.filter((best) =>
    youId === null ? false : best.bestIds.includes(youId)
  )

  return (
    <DialogTrigger>
      <Button
        aria-label={label}
        className='per-game-press'
        size='small'
        variant='outlined'
      >
        {label}
        {own.length > 0 && (
          <span aria-hidden className='own-titles'>
            {own.map(({ kind }) => (
              <SpineMark game={kind} key={kind} />
            ))}
          </span>
        )}
      </Button>
      <Leaflet aria-label={label} className='per-game-sheet' placement='top'>
        <ol className='games'>
          {bests.map(({ kind, places }) => {
            const podium = places.filter((place) => place.rank <= PODIUM_PLACES)
            const yours =
              youId === null || podium.some((place) => place.playerId === youId)
                ? null
                : (places.find((place) => place.playerId === youId) ?? 'none')

            return (
              <li key={kind}>
                <p className='game'>
                  <SpineMark game={kind} />
                  {translate(gameNameKey(kind))}
                </p>
                {podium.length === 0 ? (
                  <p className='nobody'>{translate('host.final.nobody')}</p>
                ) : (
                  <ol className='places'>
                    {podium.map((place) => (
                      <PlaceRow
                        key={place.playerId}
                        place={place}
                        players={players}
                        youId={youId}
                      />
                    ))}
                  </ol>
                )}
                {yours !== null && (
                  <p className='yours'>
                    <span className='rank'>
                      {yours === 'none'
                        ? '—'
                        : translate('player.final.rank', { rank: yours.rank })}
                    </span>
                    <span className='name'>{translate('player.you')}</span>
                    {yours !== 'none' && (
                      <span className='average'>
                        {translate('round.bestPerGame.average', {
                          points: shownPoints(yours.average)
                        })}
                      </span>
                    )}
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      </Leaflet>
    </DialogTrigger>
  )
}

const PlaceRow: React.FC<{
  place: GamePlace
  players: readonly PublicPlayer[]
  youId: PlayerId | null
}> = ({ place, players, youId }) => {
  const translate = useTranslate()
  const seat = players.findIndex((player) => player.id === place.playerId)
  const isYou = place.playerId === youId

  return (
    <li className={isYou ? 'you' : undefined}>
      <span className='rank'>
        {translate('player.final.rank', { rank: place.rank })}
      </span>
      <Pawn seat={seat} />
      <span className='name'>
        {players[seat]?.nickname ?? ''}
        {isYou && (
          <VisuallyHidden elementType='span'>{` (${translate('player.you')})`}</VisuallyHidden>
        )}
      </span>
      <span className='average'>
        {translate('round.bestPerGame.average', {
          points: shownPoints(place.average)
        })}
      </span>
    </li>
  )
}
