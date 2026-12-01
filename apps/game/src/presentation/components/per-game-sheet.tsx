import type React from 'react'
import { DialogTrigger } from 'react-aria-components'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer } from '@melee/protocol/room'

import type { GameBest } from '@melee/core/scoring/best-per-game'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { Button } from './button'
import { Leaflet } from './leaflet'
import { PerGameList } from './per-game-list'
import { SpineMark } from './spine-mark'

import './per-game-sheet.sass'

type PerGameSheetProps = {
  /** Every game of the evening, folded by kind; empty draws no press. */
  bests: readonly GameBest[]
  players: readonly PublicPlayer[]
  /** The seat reading it, whose own titles the press carries; `null` on a screen nobody sits at. */
  youId: PlayerId | null
}

/**
 * Who played each game best, behind a press beside the console's exits: the
 * every-game list in a leaflet that scrolls in its own box, never the board
 * under it. The press carries the reader's own titles beside its name.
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
        <PerGameList bests={bests} players={players} youId={youId} />
      </Leaflet>
    </DialogTrigger>
  )
}
