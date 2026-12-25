import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { MAX_LIGHTS_SEED } from '@melee/protocol/lights'
import type { RoundView } from '@melee/protocol/room'

import { randomIntBetween } from '@melee/core/helpers/random'
import {
  LATE_TAP_GRACE_MS,
  LIGHTS_PUBLISH_TICK_MS,
  lightsRunLengthOf,
  tapOutcomeOf
} from '@melee/core/lights/counted-tap'
import { lightsRunOf } from '@melee/core/lights/lights-run'
import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { LightsBoard } from '@/features/player/lights-board'
import { nowMs } from '@/infrastructure/clock'
import { Button } from '@/presentation/components/button'
import { Main } from '@/presentation/components/main'
import { SegmentedControl } from '@/presentation/components/segmented-control'
import { DocumentTitle } from '@/presentation/head/document-title'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import '@/features/player/player-page.sass'
import '@/features/player/player-round.sass'
import './lights-trial-page.sass'

const YOU = 'you'
const WINDOW_MS = 20_000
const LEAD_IN_MS = 1_500
/** Two frames of a 60Hz screen: past it, one was missed. */
const LATE_FRAME_MS = 34

const OWN_CLOCK: ClockEstimate = { offsetMs: 0, roundTripMs: 0 }

const RINGS = ['stamped', 'swept', 'still', 'none'] as const

/**
 * The ring a hit leaves:
 * - `stamped` — the one players get;
 * - `swept` — the masked one it replaced;
 * - `still` — drawn with no animation, until the next hit;
 * - `none` — no ring at all.
 */
type Ring = (typeof RINGS)[number]

type Tally = {
  hits: number
  lateFrames: number
  longestFrameMs: number
  /** Fingers that landed on a lit square and sent nothing. */
  lostPresses: number
}

const roundOpeningAt = (opensAt: number): RoundView => ({
  activeBuzz: null,
  advancesAt: null,
  answerMode: 'tap',
  answers: [],
  awards: [],
  content: {
    closesAt: opensAt + WINDOW_MS,
    hasTraps: true,
    kind: 'lights',
    opensAt,
    seats: [{ hits: 0, playerId: YOU, traps: 0 }],
    seed: randomIntBetween(0, MAX_LIGHTS_SEED)
  },
  duel: null,
  durationMs: WINDOW_MS,
  id: `trial-${opensAt}`,
  index: 1,
  isFinal: false,
  isFlaggedForReview: false,
  isReadyHold: false,
  joinedAfterStart: false,
  lineUpAt: 0,
  lockedOutPlayerIds: [],
  openedWithPlayerIds: [YOU],
  revealedAnswers: [],
  stakes: [],
  startsAt: opensAt
})

type TrialRoundProps = {
  onDone: (tally: Tally) => void
  round: RoundView
}

/** One race alone, counted here by the server's own rule and published on its tick. */
const TrialRound: React.FC<TrialRoundProps> = ({ onDone, round }) => {
  const [publishedHits, setPublishedHits] = useState(0)
  const counts = useRef({ hits: 0, pressed: 0, sent: 0 })
  const frames = useRef({ late: 0, longestMs: 0 })
  const content = round.content.kind === 'lights' ? round.content : null
  const opensAt = content?.opensAt ?? 0
  const closesAt = content?.closesAt ?? 0

  const finish = useEffectEvent(() => {
    const { hits, pressed, sent } = counts.current

    onDone({
      hits,
      lateFrames: frames.current.late,
      longestFrameMs: Math.round(frames.current.longestMs),
      lostPresses: Math.max(0, pressed - sent)
    })
  })

  useEffect(() => {
    let frame = 0
    let previous: number | null = null

    const measure = (at: number): void => {
      const now = nowMs()

      if (now >= opensAt && now < closesAt) {
        if (previous !== null) {
          const lasted = at - previous

          frames.current.late += lasted > LATE_FRAME_MS ? 1 : 0
          frames.current.longestMs = Math.max(frames.current.longestMs, lasted)
        }

        previous = at
      }

      frame = requestAnimationFrame(measure)
    }

    frame = requestAnimationFrame(measure)
    const publishing = setInterval(
      () => setPublishedHits(counts.current.hits),
      LIGHTS_PUBLISH_TICK_MS
    )
    const ending = setTimeout(finish, closesAt + LATE_TAP_GRACE_MS - nowMs())

    return () => {
      cancelAnimationFrame(frame)
      clearInterval(publishing)
      clearTimeout(ending)
    }
  }, [closesAt, opensAt])

  if (content === null) {
    return null
  }

  return (
    <div
      className='race'
      onPointerDownCapture={({ target }) => {
        if (
          target instanceof Element &&
          target.closest('.lights-cell[data-state="lit"]') !== null
        ) {
          counts.current.pressed += 1
        }
      }}
    >
      <LightsBoard
        clock={OWN_CLOCK}
        onTap={({ cell, step }) => {
          const outcome = tapOutcomeOf({
            hits: counts.current.hits,
            run: lightsRunOf({
              hasTraps: content.hasTraps,
              length: lightsRunLengthOf(WINDOW_MS),
              seed: content.seed
            }),
            tap: { arrivedAt: nowMs(), cell, step },
            window: { closesAt, opensAt }
          })

          counts.current.hits += outcome === 'hit' ? 1 : 0
          counts.current.sent += outcome === 'trap' ? 0 : 1

          return true
        }}
        round={{
          ...round,
          content: {
            ...content,
            seats: [{ hits: publishedHits, playerId: YOU, traps: 0 }]
          }
        }}
        youId={YOU}
      />
    </div>
  )
}

/**
 * Lumières played alone, with no table, to compare on a real phone the rings a
 * hit may leave, and read what each cost: Safari on an iPhone shows a square
 * again for an instant after it went. It holds nothing private and asks no key.
 */
export const LightsTrialPage: React.FC = () => {
  const translate = useTranslate()
  const [ring, setRing] = useState<Ring>('stamped')
  const [round, setRound] = useState<RoundView | null>(null)
  const [tallies, setTallies] = useState<Partial<Record<Ring, Tally>>>({})

  const ringNames: Record<Ring, string> = {
    none: translate('lights.trial.none'),
    stamped: translate('lights.trial.stamped'),
    still: translate('lights.trial.still'),
    swept: translate('lights.trial.swept')
  }

  return (
    <Main
      className={`player-page playing lights-trial-page ${round === null ? '' : 'framed'}`}
      data-ring={ring}
    >
      <DocumentTitle>{translate('lights.name')}</DocumentTitle>
      {round === null ? (
        <div className='bench'>
          <SegmentedControl
            label={translate('lights.trial.ring')}
            onChange={(value) =>
              setRing(RINGS.find((known) => known === value) ?? 'stamped')
            }
            options={RINGS.map((value) => ({ label: ringNames[value], value }))}
            value={ring}
          />
          <Button
            onPress={() => setRound(roundOpeningAt(nowMs() + LEAD_IN_MS))}
            size='large'
          >
            {translate('lights.trial.start')}
          </Button>
          <table>
            <thead>
              <tr>
                <td />
                {RINGS.map((value) => (
                  <th key={value} scope='col'>
                    {ringNames[value]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                ['hits', 'lostPresses', 'lateFrames', 'longestFrameMs'] as const
              ).map((figure) => (
                <tr key={figure}>
                  <th scope='row'>{translate(`lights.trial.${figure}`)}</th>
                  {RINGS.map((value) => (
                    <td key={value}>{tallies[value]?.[figure] ?? '–'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <TrialRound
          key={round.id}
          onDone={(tally) => {
            setTallies((current) => ({ ...current, [ring]: tally }))
            setRound(null)
          }}
          round={round}
        />
      )}
    </Main>
  )
}
