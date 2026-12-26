import type React from 'react'
import { useState } from 'react'

import type { GeoPoint } from '@melee/protocol/atlas'
import type { LeanAnswer } from '@melee/protocol/client-message'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { RoundView } from '@melee/protocol/room'

import { fadeOffACopyOfTheForm } from '@/features/player/form-leaving-copy'
import { atlasContent, mapRegionOf } from '@/helpers/round-content'
import { Button } from '@/presentation/components/button'
import { LazyWorldMap } from '@/presentation/components/lazy-world-map'
import { usePawnPiece } from '@/presentation/components/pawn'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import type { PlayerAnswer } from './answer-forms'
import { useLean } from './use-lean'
import { useSentAnswer } from './use-sent-answer'

import './map-answer.sass'

type MapAnswerProps = {
  /** What is left of the round's clock on the last snapshot, `null` while nothing counts down. */
  closesInMs: number | null
  /** `false` from the socket means the frame was never written. */
  onAnswer: (answer: PlayerAnswer) => boolean
  /** Saves what the screen holds before it is sent, which the round takes if it runs out first; `null` where nothing is saved. */
  onLean: ((answer: LeanAnswer | null) => boolean) | null
  round: RoundView
  /** The answering seat's place in the roster, which colours the pawn — its team's when there are teams. */
  seat: number
  /** The seat answering: a player's, a seated console's, or the wall's team. */
  youId: PlayerId | null
}

/**
 * The pawn goes down, moves as often as the player likes, and leaves only on
 * the press perched over it: a slipped finger is not an answer, and a map
 * round is one shot a seat. Where the pawn stands is saved as it moves, and
 * paid if the clock runs out before the press.
 *
 * Mounted under `key={round.id}`, so the pawn is about this round alone.
 */
export const MapAnswer: React.FC<MapAnswerProps> = ({
  closesInMs,
  onAnswer,
  onLean,
  round,
  seat,
  youId
}) => {
  const translate = useTranslate()
  const leaning = useLean({ closesInMs, onLean })
  const piece = usePawnPiece({ seat })
  const [point, setPoint] = useState<GeoPoint | null>(null)
  const isCounted = round.answers.some((answer) => answer.playerId === youId)
  const [sent, setSent] = useSentAnswer<true>({ isCounted, round })
  const isSent = sent !== null

  // The server's record is what survives a reload — the pawn itself does not,
  // since no screen is told where anyone put theirs before the reveal.
  const hasAnswered = isSent || isCounted
  const content = atlasContent(round)

  return (
    <section
      className='answer-form map-answer'
      data-sent={hasAnswered || undefined}
    >
      <LazyWorldMap
        marker={point === null ? null : { piece, point }}
        markerActions={
          hasAnswered || point === null ? undefined : (
            <>
              <Button
                onPress={(event) => {
                  leaning.cancel()

                  if (onAnswer({ kind: 'point', point })) {
                    fadeOffACopyOfTheForm(event.target)
                    setSent(true)
                  }
                }}
                size='large'
              >
                {translate('atlas.answer.confirm')}
              </Button>
              <Button
                onPress={() => {
                  setPoint(null)
                  leaning.lean(null)
                }}
                size='large'
                variant='outlined'
              >
                {translate('atlas.answer.cancel')}
              </Button>
            </>
          )
        }
        onPlace={
          hasAnswered
            ? undefined
            : (next) => {
                setPoint(next)
                leaning.lean({ kind: 'point', point: next })
              }
        }
        region={content === null ? 'world' : mapRegionOf(content)}
      />
      <p className='hint' role='status'>
        {translate(
          hasAnswered
            ? 'atlas.answer.sent'
            : point === null
              ? 'atlas.map.hint'
              : 'atlas.map.moveHint'
        )}
      </p>
    </section>
  )
}
