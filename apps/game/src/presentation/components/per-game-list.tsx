import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer } from '@melee/protocol/room'

import type { GameBest } from '@melee/core/scoring/best-per-game'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'

import { Pawn } from './pawn'
import { SpineMark } from './spine-mark'
import { VisuallyHidden } from './visually-hidden'

import './per-game-list.sass'

type PerGameListProps = {
  /** Every game of the evening, folded by kind, in the order each was first played. */
  bests: readonly GameBest[]
  players: readonly PublicPlayer[]
  /** The seat reading it, named _you_ where it topped a game; `null` on a screen nobody sits at. */
  youId: PlayerId | null
}

/**
 * Every game the evening played, one line each: its mark, its name and who
 * played it best — a tie naming every seat in it. No figure: the title is
 * the prize. It grows with the shelf, so whatever holds it scrolls.
 */
export const PerGameList: React.FC<PerGameListProps> = ({
  bests,
  players,
  youId
}) => {
  const translate = useTranslate()

  return (
    <ul className='per-game-list'>
      {bests.map(({ bestIds, kind }, at) => (
        <li key={kind} style={{ '--game-at': at }}>
          <SpineMark game={kind} />
          <span className='game'>{translate(gameNameKey(kind))}</span>
          <span className='champions'>
            {bestIds.length === 0 ? (
              <span className='nobody'>{translate('host.final.nobody')}</span>
            ) : (
              bestIds.map((playerId) => {
                const seat = players.findIndex(
                  (player) => player.id === playerId
                )

                return (
                  <span className='champion' key={playerId}>
                    <Pawn seat={seat} />
                    <span className='name'>
                      {playerId === youId ? (
                        <>
                          {translate('player.you')}
                          <VisuallyHidden elementType='span'>{` (${players[seat]?.nickname ?? ''})`}</VisuallyHidden>
                        </>
                      ) : (
                        (players[seat]?.nickname ?? '')
                      )}
                    </span>
                  </span>
                )
              })
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}
