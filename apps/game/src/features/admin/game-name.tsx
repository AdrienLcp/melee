import type React from 'react'

import { gameKindSchema } from '@melee/protocol/game'

import { SpineMark } from '@/presentation/components/spine-mark'

import type { AdminFormat } from './admin-format'

/** A game as the admin names it, behind its spine's colour when it is one the shelf knows. */
export const GameName: React.FC<{ format: AdminFormat; game: string }> = ({
  format,
  game
}) => {
  const kind = gameKindSchema.safeParse(game)

  return (
    <span className='game-name'>
      {kind.success && <SpineMark game={kind.data} />}
      {format.game(game)}
    </span>
  )
}
