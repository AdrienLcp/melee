import type React from 'react'
import { useEffect, useRef, useState } from 'react'

import type { LeanAnswer } from '@melee/protocol/client-message'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { RoundView } from '@melee/protocol/room'
import { MAX_SCALE_ANSWER_RATIO } from '@melee/protocol/scale'

import { scaleContent } from '@/helpers/round-content'
import { Button } from '@/presentation/components/button'
import { CheckIcon } from '@/presentation/components/icons'
import { useSeatPawnPiece } from '@/presentation/components/pawn-pieces'
import { ScaleFigures } from '@/presentation/components/scale-figures'
import { ScaleHandle } from '@/presentation/components/scale-handle'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'

import type { PlayerAnswer } from './answer-forms'
import { useLean } from './use-lean'
import { useSentAnswer } from './use-sent-answer'

import './scale-seat.sass'

/** Every round opens with both figures the same height, which no pair is dealt near. */
const OPENING_RATIO = 1

const withinScale = (ratio: number): number =>
  Math.min(Math.max(ratio, 1 / MAX_SCALE_ANSWER_RATIO), MAX_SCALE_ANSWER_RATIO)

/** One notch of a mouse wheel resizes by about a sixth, as it zooms the map. */
const WHEEL_SCALE_RATE = 0.0015

type Finger = readonly [x: number, y: number]

/**
 * Two fingers on the stage resize the figure by how far apart they move: the
 * pinch a touch screen already knows, measured from where they landed and the
 * size they landed on, so no step's rounding piles up. One finger does
 * nothing here, so a stray touch never moves the size; the handle is for one,
 * and a wheel for a laptop.
 */
const usePinch = ({
  isOff,
  onScale,
  ratio
}: {
  isOff: boolean
  onScale: (ratio: number) => void
  ratio: number
}) => {
  const stage = useRef<HTMLDivElement>(null)
  const fingers = useRef(new Map<number, Finger>())
  const landed = useRef<{ ratio: number; span: number } | null>(null)
  const spanOf = (): number | null => {
    const [a, b] = [...fingers.current.values()]

    return a === undefined || b === undefined
      ? null
      : Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]))
  }

  const land = () => {
    const span = spanOf()

    landed.current = span === null ? null : { ratio, span }
  }

  const release = (event: React.PointerEvent) => {
    fingers.current.delete(event.pointerId)
    land()
  }

  useEffect(() => {
    const element = stage.current

    if (element === null || isOff) {
      return
    }

    // By hand: React's wheel listener is passive, and could not keep the page still.
    const scaleOnWheel = (event: WheelEvent) => {
      event.preventDefault()
      onScale(ratio * Math.exp(-event.deltaY * WHEEL_SCALE_RATE))
    }

    element.addEventListener('wheel', scaleOnWheel, { passive: false })

    return () => {
      element.removeEventListener('wheel', scaleOnWheel)
    }
  }, [isOff, onScale, ratio])

  return {
    ref: stage,
    ...(isOff
      ? {}
      : {
          onPointerCancel: release,
          onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            fingers.current.set(event.pointerId, [event.clientX, event.clientY])
            land()
          },
          onPointerMove: (event: React.PointerEvent) => {
            if (!fingers.current.has(event.pointerId)) {
              return
            }

            fingers.current.set(event.pointerId, [event.clientX, event.clientY])

            const span = spanOf()
            const from = landed.current

            if (span !== null && from !== null) {
              onScale((from.ratio * span) / from.span)
            }
          },
          onPointerUp: release
        })
  }
}

type ScaleSeatProps = {
  /** What is left of the round's clock on the last snapshot, `null` while nothing counts down. */
  closesInMs: number | null
  /** `false` from the socket means the frame was never written. */
  onAnswer: (answer: PlayerAnswer) => boolean
  /** Saves where the handle stands, which the round takes if it runs out before the press. */
  onLean: ((answer: LeanAnswer | null) => boolean) | null
  round: RoundView
  /** The seat's place in the roster, for its pawn's ink. */
  seat: number
  youId: PlayerId | null
}

/**
 * A seat resizing the figure: the reference standing still, the target in
 * the seat's own ink, the handle beside them and two fingers on the stage,
 * then one press that sends the size. Mounted under `key={round.id}`, so
 * every round opens with both figures the same height.
 */
export const ScaleSeat: React.FC<ScaleSeatProps> = ({
  closesInMs,
  onAnswer,
  onLean,
  round,
  seat,
  youId
}) => {
  const translate = useTranslate()
  const { locale } = useI18n()
  const content = scaleContent(round)
  const piece = useSeatPawnPiece(seat)
  const leaning = useLean({ closesInMs, onLean })
  const [ratio, setRatio] = useState(OPENING_RATIO)
  const isCounted = round.answers.some((answer) => answer.playerId === youId)
  const [sentRatio, setSentRatio] = useSentAnswer<number>({
    isCounted,
    round
  })
  const resize = (next: number) => {
    const held = withinScale(next)

    setRatio(held)
    leaning.lean({ kind: 'size', ratio: held })
  }

  // The server's record is what survives a reload, and it carries the size back.
  const sent = sentRatio ?? content?.yourRatio ?? null
  const hasSent = sent !== null || isCounted
  const pinch = usePinch({ isOff: hasSent, onScale: resize, ratio })

  if (content === null) {
    return null
  }

  const sentCount = round.answers.length
  const total = round.openedWithPlayerIds?.length ?? 0

  return (
    <section
      className='answer-form scale-seat'
      data-sent={hasSent || undefined}
      style={{ '--own': `var(--pawn-${piece.colour})` }}
    >
      <header className='ask'>
        <h2 className='target'>{content.target.names[locale]}</h2>
        <p className='prompt'>
          {translate('scale.prompt', {
            reference: content.reference.names[locale]
          })}
        </p>
      </header>
      <div className='bench'>
        <div className='stage' {...pinch}>
          <ScaleFigures
            ratio={sent ?? ratio}
            reference={content.reference}
            target={content.target}
          />
        </div>
        <ScaleHandle
          isDisabled={hasSent}
          label={translate('scale.sizeLabel', {
            name: content.target.names[locale]
          })}
          onChange={resize}
          ratio={sent ?? ratio}
        />
      </div>
      <div className='foot'>
        <div className='panel' data-shown={!hasSent || undefined}>
          <p className='hint'>{translate('scale.hint')}</p>
          <Button
            isDisabled={hasSent}
            onPress={() => {
              leaning.cancel()

              if (onAnswer({ kind: 'size', ratio })) {
                setSentRatio(ratio)
              }
            }}
            size='large'
          >
            {translate('scale.send')}
          </Button>
        </div>
        <div
          className='panel sent'
          data-shown={hasSent || undefined}
          role='status'
        >
          <b className='sent-head'>
            <CheckIcon />
            {translate('scale.sent')}
          </b>
          <span className='sent-wait'>{translate('scale.sentWait')}</span>
          <span className='sent-count'>
            {translate('scale.sentCount', { count: sentCount, total })}
          </span>
        </div>
      </div>
    </section>
  )
}
