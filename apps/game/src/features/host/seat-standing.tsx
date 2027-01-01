import type React from 'react'
import { DialogTrigger } from 'react-aria-components'

import { Button } from '@/presentation/components/button'
import { CaseMark } from '@/presentation/components/case-mark'
import { ChevronIcon } from '@/presentation/components/icons'
import { Leaflet } from '@/presentation/components/leaflet'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { PointsPad } from './points-pad'
import type { PointsRow } from './points-rows'
import { RemoveSeat } from './remove-seat'

import './seat-standing.sass'

type SeatStandingProps = {
  /** Whether a press reaches the room: a closed socket greys the presses out. */
  isLive: boolean
  /** Moves the standing by a signed amount, in points or in cases on a track. */
  onChange: (amount: number) => void
  /** Takes the seat off the table, `null` on this console's own seat and on a team. */
  onRemove: (() => void) | null
  row: PointsRow
}

/**
 * A seat's or a team's standing as the press that changes it: the leaflet it
 * opens holds the pad the points are typed on and, for a seat other than this
 * console's, its removal — so the row keeps one control and its name the room
 * to be read.
 */
export const SeatStanding: React.FC<SeatStandingProps> = ({
  isLive,
  onChange,
  onRemove,
  row
}) => {
  const translate = useTranslate()
  const label = translate(
    onRemove === null ? 'host.podium.change' : 'host.podium.actions',
    { nickname: row.name, standing: row.standing }
  )
  const standing =
    row.pawnCase === null ? (
      row.standing
    ) : (
      <CaseMark at={row.pawnCase} length={row.most} />
    )

  return (
    <DialogTrigger>
      <Button
        aria-label={label}
        className='seat-standing-chip'
        icon={<ChevronIcon />}
        size='small'
        variant='outlined'
      >
        {standing}
      </Button>
      <Leaflet
        aria-label={label}
        className='seat-standing-leaflet'
        placement='bottom end'
      >
        {({ close }) => (
          <div className='seat-standing-sheet'>
            <p className='seat-standing-name'>{row.name}</p>
            <PointsPad
              isLive={isLive}
              onChange={onChange}
              onDone={close}
              row={row}
              standing={standing}
            />
            {onRemove !== null && (
              <RemoveSeat
                isWorded
                nickname={row.name}
                onRemove={() => {
                  close()
                  onRemove()
                }}
              />
            )}
          </div>
        )}
      </Leaflet>
    </DialogTrigger>
  )
}
