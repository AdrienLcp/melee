import type React from 'react'
import { useEffect, useEffectEvent, useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'
import type { TrailsRoundContent, TrailsSide } from '@melee/protocol/trails'

import { type ClockEstimate, serverNow } from '@melee/core/time/clock-sync'
import {
  trailsNextStepAt,
  trailsStepForPress
} from '@melee/core/trails/trails-play'

import { trailsContent } from '@/helpers/round-content'
import { projectedTrails, trailsLastedMs } from '@/helpers/trails-frame'
import { buzzFeedback, onPhysicalKeyDown } from '@/infrastructure/browser'
import { nowMs } from '@/infrastructure/clock'
import { Countdown } from '@/presentation/components/countdown'
import { TurnLeftIcon, TurnRightIcon } from '@/presentation/components/icons'
import { Pawn } from '@/presentation/components/pawn'
import { TrailsBoard } from '@/presentation/components/trails-board'
import { durationFigure } from '@/presentation/i18n/duration-figure'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useTrailsWholeStep } from '@/presentation/theme/use-trails-step'

import './trails-seat.sass'

/**
 * How long a press the server has not carried back is still drawn: past it,
 * the server dropped it — the line was out, or two were waiting — and the
 * board goes back to the server's.
 */
const UNCONFIRMED_PRESS_MS = 1_500

const KEY_SIDES: Readonly<Record<string, TrailsSide>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  KeyA: -1,
  KeyD: 1
}

type Press = {
  at: number
  /** How many of this seat's turns the server will have filed once it files this one. */
  ordinal: number
  roundId: string
  side: TrailsSide
  step: number
}

type TrailsSeatProps = {
  clock: ClockEstimate | null
  /**
   * Server time of move nought while the round counts in, `null` once it
   * runs: the board stands still under the countdown and the buttons wait.
   */
  countsInTo: number | null
  /** `false` from the socket means the frame was never written. */
  onTurn: (turn: { roundId: string; side: TrailsSide }) => boolean
  players: readonly PublicPlayer[]
  round: RoundView
  youId: PlayerId
}

/**
 * A seat's screen through a board: the rule on its card, the whole board —
 * a wall is not always there — how many lines are still on it, and two big
 * buttons at the foot, one under each thumb. A press turns the line on the
 * move after the next one, the server's rule: the seat's own board turns it
 * there at once, and fills the cell it will turn into, so the press is seen
 * before the server's snapshot comes back. Out, the buttons give way to the
 * card saying what stopped it and how long it lasted; the board stays, so the
 * end is watched. Counting in, the same screen stands still under the
 * countdown, so a seat finds its line and its buttons before anything moves. A seat whose wave plays another round watches the board.
 */
export const TrailsSeat: React.FC<TrailsSeatProps> = (props) => {
  const content = trailsContent(props.round)

  return content === null ? null : <SeatBoard {...props} content={content} />
}

const SeatBoard: React.FC<
  TrailsSeatProps & { content: TrailsRoundContent }
> = ({ clock, content, countsInTo, onTurn, players, round, youId }) => {
  const translate = useTranslate()
  const [presses, setPresses] = useState<readonly Press[]>([])

  const filedOwn = content.turns.filter(
    (turn) => turn.playerId === youId
  ).length
  const waiting = presses.filter(
    (press) => press.roundId === round.id && press.ordinal >= filedOwn
  )

  useEffect(() => {
    if (presses.length === 0) {
      return
    }

    const timer = setTimeout(() => {
      setPresses((current) =>
        current.filter((press) => nowMs() - press.at < UNCONFIRMED_PRESS_MS)
      )
    }, UNCONFIRMED_PRESS_MS)

    return () => {
      clearTimeout(timer)
    }
  }, [presses])

  const play = projectedTrails({
    content: content,
    ownTurns: waiting.map(({ side, step }) => ({
      playerId: youId,
      side,
      step
    }))
  })
  const whole = useTrailsWholeStep({
    clock,
    content: content,
    play
  })

  const own = play.lines.find((line) => line.playerId === youId) ?? null
  const isOut = own?.crash != null && whole >= own.crash.step
  const isOver =
    content.stoppedAt !== null ||
    (play.endStep !== null && whole >= play.endStep)
  const canSteer = own !== null && !isOut && !isOver && countsInTo === null
  const pendingSide =
    waiting.findLast((press) => press.step > whole)?.side ?? null

  const press = (side: TrailsSide): void => {
    if (!canSteer) {
      return
    }

    const nextStep = trailsNextStepAt({
      elapsedMs: serverNow(clock, nowMs()) - content.opensAt,
      stepMs: content.stepMs
    })
    const step = trailsStepForPress({
      nextStep,
      waitingSteps: [
        ...content.turns
          .filter((turn) => turn.playerId === youId)
          .map((turn) => turn.step),
        ...waiting.map((pressed) => pressed.step)
      ].filter((filed) => filed >= nextStep)
    })

    if (step === null) {
      return
    }

    buzzFeedback('press')
    setPresses((current) => [
      ...current.filter((pressed) => pressed.roundId === round.id),
      {
        at: nowMs(),
        ordinal: filedOwn + waiting.length,
        roundId: round.id,
        side,
        step
      }
    ])
    onTurn({ roundId: round.id, side })
  }

  const pressKey = useEffectEvent((code: string) => {
    const side = KEY_SIDES[code]

    if (side !== undefined) {
      press(side)
    }
  })

  useEffect(() => onPhysicalKeyDown(({ code }) => pressKey(code)), [])

  const seatOf = (playerId: PlayerId): number =>
    players.findIndex((player) => player.id === playerId)
  const lines = play.lines.map((line) => ({
    isOut: line.crash !== null && whole >= line.crash.step,
    playerId: line.playerId
  }))
  const onTrack = lines.filter((line) => !line.isOut).length
  const footState = own === null ? 'watching' : isOut ? 'out' : 'in'

  return (
    <section
      aria-label={translate('trails.name')}
      className='player-round trails-seat'
      data-state={footState}
    >
      <p className='rule'>{translate('trails.rule')}</p>
      <div className='board-room'>
        <TrailsBoard
          clock={clock}
          content={content}
          pendingSide={pendingSide}
          play={play}
          seatOf={seatOf}
          youId={youId}
        />
        <div className='lead-in' data-open={countsInTo !== null || undefined}>
          {countsInTo !== null && (
            <Countdown clock={clock} target={countsInTo} />
          )}
        </div>
      </div>
      <div className='on-track'>
        <p className='count' role='status'>
          {translate('trails.onTrackCount', { count: onTrack })}
        </p>
        <ol className='pawns'>
          {lines.map((line) => (
            <li
              data-out={line.isOut || undefined}
              data-you={line.playerId === youId || undefined}
              key={line.playerId}
            >
              <Pawn seat={seatOf(line.playerId)} />
            </li>
          ))}
        </ol>
      </div>
      <div className='foot'>
        <div className='panel' data-panel='in' inert={footState !== 'in'}>
          <div className='pads'>
            <ReactAriaButton
              aria-label={translate('trails.turnLeft')}
              className='pad'
              data-pending={pendingSide === -1 || undefined}
              isDisabled={!canSteer}
              onPressStart={() => press(-1)}
            >
              <TurnLeftIcon />
              <span className='word'>{translate('trails.left')}</span>
            </ReactAriaButton>
            <ReactAriaButton
              aria-label={translate('trails.turnRight')}
              className='pad'
              data-pending={pendingSide === 1 || undefined}
              isDisabled={!canSteer}
              onPressStart={() => press(1)}
            >
              <TurnRightIcon />
              <span className='word'>{translate('trails.right')}</span>
            </ReactAriaButton>
          </div>
          <p className='hint'>{translate('trails.hint')}</p>
        </div>
        <div
          className='panel card'
          data-panel='out'
          inert={footState !== 'out'}
        >
          {own?.crash != null && (
            <>
              <span className='cause'>
                {translate(`trails.cause.${own.crash.cause}`)}
              </span>
              <b className='lasted'>
                {translate('trails.youLasted', {
                  duration: durationFigure({
                    milliseconds: trailsLastedMs({
                      moves: own.crash.step - 1,
                      stepMs: content.stepMs
                    }),
                    translate
                  })
                })}
              </b>
              <span className='detail'>{translate('trails.outTitle')}</span>
            </>
          )}
        </div>
        <div
          className='panel card'
          data-panel='watching'
          inert={footState !== 'watching'}
        >
          <span className='detail'>{translate('trails.watching')}</span>
        </div>
      </div>
    </section>
  )
}
