import type React from 'react'

import type { HostRoomView } from '@melee/protocol/room'

import { LeavesInPlace } from '@/presentation/components/leaves-in-place'
import { RollingLabel } from '@/presentation/components/rolling-label'
import { SpineMark } from '@/presentation/components/spine-mark'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useEntryName } from '@/presentation/i18n/line-up-entry-names'
import { partieNameOf } from '@/presentation/i18n/partie-name'

import './stage-game.sass'

/** Stands for a line-up's name, which is no one game's and wears no mark. */
const NO_MARK = 'none'

/**
 * What the table is about to play, at the head of the console's lobby where
 * the round's index stands once a round is on: the game's mark and its name,
 * or what a line-up of several is called. A host who opened a table from a
 * game's front door read that name once, on the page before; here it stays
 * under their eyes while the room fills, where it was otherwise three presses
 * into the settings. Nothing before a game is chosen, and a table changing its
 * mind rolls one name out as the next rolls in.
 */
export const StageGame: React.FC<{ view: HostRoomView }> = ({ view }) => {
  const translate = useTranslate()
  const entryName = useEntryName(view.settings)
  const partie = partieNameOf({ settings: view.settings, translate })
  const name = view.phase === 'lobby' ? (partie ?? entryName) : null
  const mark = useLastShown(
    name === null
      ? null
      : partie === null
        ? (view.settings.game?.kind ?? NO_MARK)
        : NO_MARK
  )

  return (
    <LeavesInPlace value={name}>
      {(shown) => (
        <h2 className='stage-game'>
          <RollingLabel face={`${mark} ${shown}`}>
            {mark !== null && mark !== NO_MARK && <SpineMark game={mark} />}
            {shown}
          </RollingLabel>
        </h2>
      )}
    </LeavesInPlace>
  )
}
