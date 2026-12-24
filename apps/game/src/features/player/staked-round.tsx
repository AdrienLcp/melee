import type React from 'react'
import { useState } from 'react'
import { Button as ReactAriaButton } from 'react-aria-components'

import type { LeanAnswer } from '@melee/protocol/client-message'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { RoundView, Stake } from '@melee/protocol/room'
import type { Verdict } from '@melee/protocol/scoring'
import { MOST_A_ROUND_PAYS, POINT } from '@melee/protocol/scoring'

import { STAKE_SHARES } from '@melee/core/scoring/stake-share'

import {
  ChoiceAnswer,
  candidatesIn,
  longestChoiceLength,
  type PlayerAnswer,
  TypedAnswer
} from '@/features/player/answer-forms'
import { RoundQuestion } from '@/features/player/round-question'
import { StakeMark } from '@/presentation/components/stake-mark'
import { TimerSolo } from '@/presentation/components/timer-show'
import { useI18n } from '@/presentation/i18n/i18n-provider'

import './choosing-round.sass'
import './staked-round.sass'

const STAKES_BY_HELP: readonly Stake[] = ['duo', 'square', 'cash']

type StakedRoundProps = {
  /** What is left of the round's clock on the last snapshot, for a cash line still in its field. */
  closesInMs: number | null
  /** Sends a pick or the one cash line, and says whether the socket took it. */
  onAnswer: (answer: PlayerAnswer) => boolean
  /** Holds a cash line still in its field, graded as the seat's answer if the clock runs out. */
  onLean: (answer: LeanAnswer | null) => boolean
  /** Sends the stake, and says whether the socket took it. */
  onStake: (stake: Stake) => boolean
  round: RoundView
  /** What the server has banked for the seat, which closes a cash line once it is sent. */
  verdict: Verdict | null
  /** The seat answering: a player's, or the console's once its host sat down. */
  youId: PlayerId | null
}

/**
 * A staked round on a seat: the question and three presses that each say
 * their worth, then, the press taken, what it bought in their place — the
 * duo's two tiles, the square's four or cash's field. Held to the box a
 * framed page gives it, as the four tiles are, because none of it scrolls.
 */
export const StakedRound: React.FC<StakedRoundProps> = ({
  closesInMs,
  onAnswer,
  onLean,
  onStake,
  round,
  verdict,
  youId
}) => {
  const { locale } = useI18n()
  const [pressed, setPressed] = useState<Stake | null>(null)
  const held =
    round.stakes.find(({ playerId }) => playerId === youId)?.stake ?? null
  const stake = held ?? pressed
  const candidates = candidatesIn({ locale, round })

  // The answer waits for the server's word: a stake is what earns the
  // candidates, so they arrive with the frame that says it was taken.
  const answer =
    held === 'cash' ? (
      <TypedAnswer
        asksForAFilm={
          round.content.kind === 'blindtest' && round.content.asksForAFilm
        }
        closesInMs={closesInMs}
        isOneTry
        onAnswer={onAnswer}
        onLean={onLean}
        round={round}
        verdict={verdict}
      />
    ) : held !== null && candidates.length > 0 ? (
      <ChoiceAnswer onAnswer={onAnswer} round={round} youId={youId} />
    ) : null

  return (
    <section
      className='choosing-round staked-round'
      data-staked={stake ?? undefined}
      style={{
        '--choice-count': Math.max(candidates.length, 1),
        '--choice-length': longestChoiceLength(candidates)
      }}
    >
      <RoundQuestion round={round} />
      <div className='stake-area'>
        <StakePresses
          isSpent={stake !== null}
          onStake={(taken) => {
            if (onStake(taken)) {
              setPressed(taken)
            }
          }}
        />
        {answer !== null && (
          <div className='staked-answer'>
            {answer}
            {held === 'cash' && <TimerSolo round={round} youId={youId} />}
          </div>
        )}
      </div>
    </section>
  )
}

/** The three stakes, least help first, each named as the mode it plays and with what a right answer pays. */
const StakePresses: React.FC<{
  /** A stake is taken once: the presses go dead the moment one lands and leave. */
  isSpent: boolean
  onStake: (stake: Stake) => void
}> = ({ isSpent, onStake }) => {
  const { translate } = useI18n()

  return (
    <section
      aria-label={translate('round.stake.label')}
      className='stake-presses'
      inert={isSpent}
    >
      <p aria-hidden='true' className='label'>
        {translate('round.stake.label')}
      </p>
      <ul>
        {STAKES_BY_HELP.map((stake) => (
          <li key={stake}>
            <ReactAriaButton
              className='stake-press'
              data-stake={stake}
              isDisabled={isSpent}
              onPress={() => onStake(stake)}
            >
              <StakeMark isNamed={false} stake={stake} />
              <span className='name'>{translate(`round.stake.${stake}`)}</span>
              <span className='worth'>
                {translate('round.stake.worth', {
                  points: (MOST_A_ROUND_PAYS * STAKE_SHARES[stake]) / POINT
                })}
              </span>
            </ReactAriaButton>
          </li>
        ))}
      </ul>
    </section>
  )
}
