import type React from 'react'
import { ViewTransition } from 'react'

import type { ShelvedGame } from '@melee/protocol/game'

/**
 * The piece of a game's box that one page shows and the next shows again —
 * its body, its name, its tagline, its colour — named the same on both, so a
 * change of page carries it from where it stood to where it lands.
 */
export type TravellingPart = 'band' | 'box' | 'name' | 'tagline'

type TravellingProps = {
  children: React.ReactNode
  game: ShelvedGame
  part: TravellingPart
}

/**
 * Names its child for a change of page alone: when the page left held the
 * same part of the same game, the browser moves the one into the other,
 * growing or shrinking it on the way (`travelling` in `globals.sass`), and the
 * rest of the page changes around it. Nothing else that happens to it moves
 * through here (`default='none'`), and React names only the pairs a change of
 * page actually holds, so a shelf of spines costs nothing until one travels.
 */
export const Travelling: React.FC<TravellingProps> = ({
  children,
  game,
  part
}) => (
  <ViewTransition default='none' name={`${part}-${game}`} share='travelling'>
    {children}
  </ViewTransition>
)
