import type React from 'react'
import { useEffect, useRef } from 'react'
import { Button, Link, ToggleButton } from 'react-aria-components'

import type { SavedEvening } from '@melee/core/room/saved-evening'

import { Button as ControlButton } from '@/presentation/components/button'
import { CrossIcon, StarIcon } from '@/presentation/components/icons'
import { LabelTip } from '@/presentation/components/label-tip'
import { TableOpener } from '@/presentation/components/table-ticket'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { useEveningTablePath } from './use-evening-table-path'

import './line-up-ticket.sass'

/** The star a host puts on a ticket to keep its line-up at the head of the row. */
export type TicketStar = {
  isOn: boolean
  onChange: (isOn: boolean) => void
}

/**
 * How a ticket is taken off the row and put back. A removed ticket keeps its
 * place as a socket offering it back, so nothing beside it moves.
 */
export type TicketRemoval = {
  isRemoved: boolean
  onPutBack: () => void
  onRemove: () => void
}

/**
 * Where a ticket the folded row hides stands among the hidden ones: `order`
 * from the first, `fromEnd` from the last, so they arrive in reading order and
 * leave the other way round.
 */
export type TicketUnfolding = {
  fromEnd: number
  order: number
}

type LineUpTicketProps = {
  /** What a table opened on the ticket lays out. */
  evening: SavedEvening
  /** When its last table was played, or `null` for a line-up never played. */
  meta: string | null
  name: string
  removal: TicketRemoval
  star: TicketStar
  /** `null` for a ticket the folded row shows. */
  unfolding: TicketUnfolding | null
}

/**
 * One of the host's own line-ups as a paper ticket: the star that keeps it,
 * its name and when it was last played — a link to a table opened on it — and
 * the cross that takes it off the row. Each is a press of its own, side by
 * side, so a host aiming at one cannot land on another.
 */
export const LineUpTicket: React.FC<LineUpTicketProps> = ({
  evening,
  meta,
  name,
  removal,
  star,
  unfolding
}) => {
  const translate = useTranslate()
  const href = useEveningTablePath(evening)
  const openRef = useRef<HTMLAnchorElement>(null)
  const putBackRef = useRef<HTMLDivElement>(null)
  const wasRemoved = useRef(removal.isRemoved)

  // The press that removed or put back the ticket has just gone invisible
  // under the finger, so the focus follows to what took its place.
  useEffect(() => {
    if (wasRemoved.current === removal.isRemoved) {
      return
    }

    wasRemoved.current = removal.isRemoved
    const takesFocus = removal.isRemoved
      ? putBackRef.current?.querySelector('button')
      : openRef.current
    takesFocus?.focus()
  }, [removal.isRemoved])

  return (
    <TableOpener opener={`line-up-${href ?? name}`}>
      {(onPressStart) => (
        <li
          className='line-up-ticket'
          data-removed={removal.isRemoved || undefined}
          data-unfolds={unfolding !== null || undefined}
          style={
            unfolding === null
              ? undefined
              : {
                  '--fold-order': unfolding.fromEnd,
                  '--unfold-order': unfolding.order
                }
          }
        >
          <LabelTip isShown label={translate('home.saveLineUp', { name })}>
            <ToggleButton
              aria-label={translate('home.saveLineUp', { name })}
              className='token keep'
              isSelected={star.isOn}
              onChange={star.onChange}
            >
              <StarIcon />
            </ToggleButton>
          </LabelTip>
          <Link
            className='open'
            href={href}
            onPressStart={onPressStart}
            ref={openRef}
          >
            <span className='name'>{name}</span>
            {meta !== null && <span className='meta'>{meta}</span>}
          </Link>
          <LabelTip
            isShown
            label={translate('home.yourLineUps.remove', { name })}
          >
            <Button
              aria-label={translate('home.yourLineUps.remove', { name })}
              className='token remove'
              onPress={removal.onRemove}
            >
              <CrossIcon />
            </Button>
          </LabelTip>
          <div className='removed' ref={putBackRef}>
            <p>{translate('home.yourLineUps.removed', { name })}</p>
            <ControlButton
              onPress={removal.onPutBack}
              size='small'
              variant='underlined'
            >
              {translate('home.yourLineUps.putBack')}
            </ControlButton>
          </div>
        </li>
      )}
    </TableOpener>
  )
}
