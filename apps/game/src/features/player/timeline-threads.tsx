import { useLayoutEffect, useRef, useState } from 'react'
import type React from 'react'

import type { DatedTimelineEvent } from '@melee/protocol/timeline'

import { swapsOf } from '@melee/core/timeline/order-pay'

import { TimelineCard } from '@/presentation/components/timeline-card'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import { useI18n } from '@/presentation/i18n/i18n-provider'

import './timeline-threads.sass'

type TimelineThreadsProps = {
  /** Read out as the seat's list. */
  'aria-label': string
  /** The events in the order they happened. */
  dated: readonly DatedTimelineEvent[]
  /** The same events in the order this seat sent them. */
  sent: readonly DatedTimelineEvent[]
}

type Thread = { d: string; isSwapped: boolean }

/** Every event caught in a pair this order put the wrong way round. */
const swappedIdsOf = ({
  dated,
  sent
}: Pick<TimelineThreadsProps, 'dated' | 'sent'>): Set<string> =>
  new Set(
    (
      swapsOf({
        sent: sent.map(({ id }) => id),
        trueOrder: dated.map(({ id }) => id)
      }) ?? []
    ).flat()
  )

/** A curve from one card to its true place, leaving and arriving square to either list. */
const threadPath = ({
  from,
  isAcross,
  to
}: {
  from: { x: number; y: number }
  isAcross: boolean
  to: { x: number; y: number }
}): string => {
  if (isAcross) {
    const middle = (from.x + to.x) / 2

    return `M${from.x},${from.y} C${middle},${from.y} ${middle},${to.y} ${to.x},${to.y}`
  }

  const middle = (from.y + to.y) / 2

  return `M${from.x},${from.y} C${from.x},${middle} ${to.x},${middle} ${to.x},${to.y}`
}

/**
 * The seat's order beside the true one, a thread from each card to the year
 * it belongs at. Every crossing is one pair swapped, so the count printed
 * above is the number of crossings; the threads of the cards caught in a swap
 * are inked wrong, and a true order is all parallel threads.
 */
export const TimelineThreads: React.FC<TimelineThreadsProps> = ({
  'aria-label': ariaLabel,
  dated,
  sent
}) => {
  const { locale, translate } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  const [threads, setThreads] = useState<Thread[]>([])
  const swapped = swappedIdsOf({ dated, sent })

  useLayoutEffect(() => {
    const board = root.current

    if (board === null) {
      return
    }

    const caught = swappedIdsOf({ dated, sent })
    const measure = () => {
      const box = board.getBoundingClientRect()
      const cards = [...board.querySelectorAll('.yours > li')]
      const slots = [...board.querySelectorAll('.truth > li')]
      const firstSlot = slots[0]?.getBoundingClientRect()
      const firstCard = cards[0]?.getBoundingClientRect()
      // Narrow, the true years stand in a column to the cards' right; wide,
      // in a row under them.
      const isAcross =
        firstSlot !== undefined &&
        firstCard !== undefined &&
        firstSlot.left >= firstCard.right

      setThreads(
        sent.flatMap((event, index) => {
          const card = cards[index]?.getBoundingClientRect()
          const slot =
            slots[
              dated.findIndex(({ id }) => id === event.id)
            ]?.getBoundingClientRect()

          if (card === undefined || slot === undefined) {
            return []
          }

          return [
            {
              d: threadPath({
                from: isAcross
                  ? {
                      x: card.right - box.left,
                      y: card.top + card.height / 2 - box.top
                    }
                  : {
                      x: card.left + card.width / 2 - box.left,
                      y: card.bottom - box.top
                    },
                isAcross,
                to: isAcross
                  ? {
                      x: slot.left - box.left,
                      y: slot.top + slot.height / 2 - box.top
                    }
                  : {
                      x: slot.left + slot.width / 2 - box.left,
                      y: slot.top - box.top
                    }
              }),
              isSwapped: caught.has(event.id)
            }
          ]
        })
      )
    }

    const observer = new ResizeObserver(measure)

    observer.observe(board)

    return () => observer.disconnect()
  }, [dated, sent])

  return (
    // The outer box is what the container query reads: a list never queries itself.
    <div className='timeline-threads'>
      <div className='board' ref={root}>
        <ol aria-label={ariaLabel} className='yours'>
          {sent.map((event, index) => (
            <li
              data-swapped={swapped.has(event.id) || undefined}
              key={event.id}
              style={{ '--order': index }}
            >
              <TimelineCard event={event} year={event.year} />
            </li>
          ))}
        </ol>
        <svg aria-hidden='true' className='threads'>
          {threads.map(({ d, isSwapped }, index) => (
            <path
              d={d}
              data-swapped={isSwapped || undefined}
              // The index is the card's place in the seat's order, which never
              // moves under a reveal.
              key={index}
              pathLength={1}
              style={{ '--order': index }}
            />
          ))}
        </svg>
        <ol aria-label={translate('timeline.reveal.unsent')} className='truth'>
          {dated.map((event, index) => (
            <li key={event.id} style={{ '--order': index }}>
              <span className='slot'>{event.year}</span>
              <VisuallyHidden elementType='span'>
                {` ${event.labels[locale]}`}
              </VisuallyHidden>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
