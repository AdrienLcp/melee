import type React from 'react'
import { useEffect, useRef } from 'react'
import { Button, Link } from 'react-aria-components'

import type { SavedEvening } from '@melee/core/room/saved-evening'

import { useEveningFragment } from '@/features/host/use-evening-fragment'
import { newTablePathFor } from '@/infrastructure/router/navigation'
import { Button as ControlButton } from '@/presentation/components/button'
import { CrossIcon, StarIcon } from '@/presentation/components/icons'
import { CutNameTip, LabelTip } from '@/presentation/components/label-tip'
import { TableOpener } from '@/presentation/components/table-ticket'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './line-up-ticket.sass'

/**
 * How a line-up is taken off the row and put back. A removed one keeps its
 * place as a socket offering it back, so nothing beside it moves.
 */
export type TicketRemoval = {
  isRemoved: boolean
  onPutBack: () => void
  onRemove: () => void
}

/**
 * The presses that change places as a line-up is removed and put back: the
 * one pressed goes invisible under the finger, so the focus follows to what
 * took its place.
 */
export const useRemovalFocus = (isRemoved: boolean) => {
  const openRef = useRef<HTMLAnchorElement>(null)
  const putBackRef = useRef<HTMLDivElement>(null)
  const wasRemoved = useRef(isRemoved)

  useEffect(() => {
    if (wasRemoved.current === isRemoved) {
      return
    }

    wasRemoved.current = isRemoved
    const takesFocus = isRemoved
      ? putBackRef.current?.querySelector('button')
      : openRef.current
    takesFocus?.focus()
  }, [isRemoved])

  return { openRef, putBackRef }
}

type RemovedSocketProps = {
  name: string
  onPutBack: () => void
  ref: React.RefObject<HTMLDivElement | null>
}

/** The socket cut where a removed line-up stood, offering it back. */
export const RemovedSocket: React.FC<RemovedSocketProps> = ({
  name,
  onPutBack,
  ref
}) => {
  const translate = useTranslate()

  return (
    <div className='removed' ref={ref}>
      <p>{translate('home.yourLineUps.removed', { name })}</p>
      <ControlButton onPress={onPutBack} size='small' variant='underlined'>
        {translate('home.yourLineUps.putBack')}
      </ControlButton>
    </div>
  )
}

type LineUpTicketProps = {
  /** What a table opened on the ticket lays out. */
  evening: SavedEvening
  /** When its last table was played. */
  meta: string
  name: string
  /** Keeps the line-up among the host's own, where it moves to as a box. */
  onSave: () => void
  removal: TicketRemoval
}

/**
 * A table this device played and the host did not keep, as a ticket cut into
 * the board: the star that keeps it, its name and when it was played — a link
 * to a table opened on it again — and the cross that forgets it. Each is a
 * press of its own, side by side, so a host aiming at one cannot land on
 * another.
 */
export const LineUpTicket: React.FC<LineUpTicketProps> = ({
  evening,
  meta,
  name,
  onSave,
  removal
}) => {
  const translate = useTranslate()
  const eveningFragment = useEveningFragment(evening)
  const href =
    eveningFragment === undefined
      ? undefined
      : newTablePathFor({ door: 'lineUp', eveningFragment })
  const { openRef, putBackRef } = useRemovalFocus(removal.isRemoved)
  const nameRef = useRef<HTMLSpanElement>(null)

  return (
    <TableOpener opener={`line-up-${href ?? name}`}>
      {(onPressStart) => (
        <div
          className='line-up-ticket'
          data-removed={removal.isRemoved || undefined}
        >
          <LabelTip isShown label={translate('home.yourLineUps.saveTip')}>
            <Button
              aria-label={translate('home.saveLineUp', { name })}
              className='token keep'
              onPress={onSave}
            >
              <StarIcon />
            </Button>
          </LabelTip>
          <CutNameTip name={name} nameRef={nameRef}>
            <Link
              className='open'
              href={href}
              onPressStart={onPressStart}
              ref={openRef}
            >
              <span className='name' ref={nameRef}>
                {name}
              </span>
              <span className='meta'>{meta}</span>
            </Link>
          </CutNameTip>
          <LabelTip isShown label={translate('home.yourLineUps.forgetTip')}>
            <Button
              aria-label={translate('home.yourLineUps.forget', { name })}
              className='token remove'
              onPress={removal.onRemove}
            >
              <CrossIcon />
            </Button>
          </LabelTip>
          <RemovedSocket
            name={name}
            onPutBack={removal.onPutBack}
            ref={putBackRef}
          />
        </div>
      )}
    </TableOpener>
  )
}
