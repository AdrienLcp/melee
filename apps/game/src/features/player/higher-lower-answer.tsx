import type React from 'react'
import { useState } from 'react'

import {
  HIGHER_LOWER_PAIR_COUNT,
  type HigherLowerSide
} from '@melee/protocol/higher-lower'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { RoundView } from '@melee/protocol/room'

import { fadeOffACopyOfTheForm } from '@/features/player/form-leaving-copy'
import { higherLowerContent } from '@/helpers/round-content'
import { AnswerTile } from '@/presentation/components/answer-tile'
import { HigherLowerPairs } from '@/presentation/components/higher-lower-pairs'
import { PairPicture } from '@/presentation/components/pair-picture'
import { usePairAsks } from '@/presentation/components/use-pair-asks'
import { useI18n } from '@/presentation/i18n/i18n-provider'

import type { PlayerAnswer } from './answer-forms'
import { useSentAnswer } from './use-sent-answer'

import './higher-lower-answer.sass'

const SIDES = ['left', 'right'] as const satisfies readonly HigherLowerSide[]

type HigherLowerAnswerProps = {
  /** Lays the pair's question on the caller's own card, which is the round's, sand and all. */
  card: (prompt: React.ReactNode) => React.ReactNode
  /** `false` from the socket means the frame was never written. */
  onAnswer: (answer: PlayerAnswer) => boolean
  round: RoundView
  /** The seat answering: a player's or a seated console's. */
  youId: PlayerId | null
}

/**
 * One pair at a time, its two names on two tiles: a press picks one and deals
 * the next, and the fifth sends the sheet whole. There is no way back — a pick
 * is final once the next pair shows, which is the whole game.
 *
 * Mounted under `key={round.id}`, so every round opens on its first pair.
 */
export const HigherLowerAnswer: React.FC<HigherLowerAnswerProps> = ({
  card,
  onAnswer,
  round,
  youId
}) => {
  const { locale, translate } = useI18n()
  const asksOf = usePairAsks()
  const [picks, setPicks] = useState<HigherLowerSide[]>([])
  const isCounted = round.answers.some((answer) => answer.playerId === youId)
  const [sentPicks, setSentPicks] = useSentAnswer<HigherLowerSide[]>({
    isCounted,
    round
  })
  const content = higherLowerContent(round)

  if (content === null) {
    return null
  }

  // The server's record is what survives a reload, and it carries the sheet
  // back with it.
  const sent = sentPicks ?? content.yourPicks
  const hasAnswered = sent !== null || isCounted

  if (hasAnswered) {
    return (
      <>
        {card(
          <p className='higher-lower-sent' role='status'>
            {translate('higherlower.answer.sent')}
          </p>
        )}
        {sent !== null && (
          <section className='answer-form higher-lower-answer' data-sent>
            <HigherLowerPairs
              pairs={content.pairs}
              players={[]}
              sheets={[]}
              youId={youId}
              yourPicks={sent}
            />
          </section>
        )}
      </>
    )
  }

  const pair = content.pairs[picks.length]

  if (pair === undefined) {
    return null
  }

  const pick = ({
    from,
    side
  }: {
    from: Element
    side: HigherLowerSide
  }): void => {
    const next = [...picks, side]

    if (next.length < HIGHER_LOWER_PAIR_COUNT) {
      setPicks(next)
      return
    }

    if (onAnswer({ kind: 'pairs', picks: next })) {
      fadeOffACopyOfTheForm(from)
      setSentPicks(next)
    }
  }

  return (
    <>
      {card(
        <hgroup className='higher-lower-prompt'>
          {HIGHER_LOWER_PAIR_COUNT > 1 && (
            <p className='counter'>
              {translate('higherlower.answer.counter', {
                count: HIGHER_LOWER_PAIR_COUNT,
                index: picks.length + 1
              })}
            </p>
          )}
          <h2 className='asks'>{asksOf(pair.ask)}</h2>
        </hgroup>
      )}
      <section
        aria-label={asksOf(pair.ask)}
        className='answer-form higher-lower-answer'
      >
        <ul className='pair' key={picks.length}>
          {SIDES.map((side, index) => (
            <li key={side}>
              <AnswerTile
                index={index}
                onPress={(event) => {
                  pick({ from: event.target, side })
                }}
                picture={
                  pair.pictures === null ? null : (
                    <PairPicture picture={pair.pictures[side]} />
                  )
                }
                subtitle={null}
                title={pair[side][locale]}
              />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
