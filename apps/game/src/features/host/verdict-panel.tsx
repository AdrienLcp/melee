import { classNames } from '@adrienlcp/react'
import type React from 'react'
import { useState } from 'react'

import type { ActiveBuzz, HostRoundContent } from '@melee/protocol/room'
import type { Verdict } from '@melee/protocol/scoring'

import { cueOf, whatTheRoomNames } from '@melee/core/blindtest/typed-answer'
import { verdictKindFor } from '@melee/core/scoring/verdict'
import type { ClockEstimate } from '@melee/core/time/clock-sync'

import { Button } from '@/presentation/components/button'
import { FiveCluesSummit } from '@/presentation/components/five-clues-reveal'
import { FloorClock } from '@/presentation/components/floor-clock'
import { CrossIcon } from '@/presentation/components/icons'
import { MatchstickRow } from '@/presentation/components/matchstick-row'
import { Pawn } from '@/presentation/components/pawn'
import { typedName } from '@/presentation/components/typed-name'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'

import './verdict-panel.sass'

type VerdictChoice = {
  /**
   * What this outcome is called where the halves are a film and its composer,
   * and `null` for the two that name neither half.
   */
  filmKey: PlainTranslationKey | null
  key: PlainTranslationKey
  tone: 'win' | 'half' | 'miss'
  verdict: Verdict
}

/**
 * One press per outcome rather than two toggles and a confirm. The host is
 * reading a name off a screen while someone shouts an answer across the room,
 * and every extra press is time the other players spend watching them fiddle.
 */
const HALVES_CHOICES: readonly VerdictChoice[] = [
  {
    filmKey: 'blindtest.verdict.bothFilm',
    key: 'blindtest.verdict.both',
    tone: 'win',
    verdict: { artistCorrect: true, kind: 'halves', titleCorrect: true }
  },
  {
    filmKey: 'blindtest.verdict.filmOnly',
    key: 'blindtest.verdict.titleOnly',
    tone: 'half',
    verdict: { artistCorrect: false, kind: 'halves', titleCorrect: true }
  },
  {
    filmKey: 'blindtest.verdict.composerOnly',
    key: 'blindtest.verdict.artistOnly',
    tone: 'half',
    verdict: { artistCorrect: true, kind: 'halves', titleCorrect: false }
  },
  {
    filmKey: null,
    key: 'blindtest.verdict.miss',
    tone: 'miss',
    verdict: { artistCorrect: false, kind: 'halves', titleCorrect: false }
  }
]

const SINGLE_CHOICES: readonly VerdictChoice[] = [
  {
    filmKey: null,
    key: 'host.verdict.right',
    tone: 'win',
    verdict: { isCorrect: true, kind: 'single' }
  },
  {
    filmKey: null,
    key: 'host.verdict.wrong',
    tone: 'miss',
    verdict: { isCorrect: false, kind: 'single' }
  }
]

type VerdictPanelProps = {
  /** Who holds the floor, and how long they have left of it. */
  buzz: ActiveBuzz
  clock: ClockEstimate | null
  /**
   * The round in the vocabulary of the game asking it, which decides both what
   * is printed here and whether the verdict has halves. `null` on the wall,
   * which is never sent the answer.
   */
  content: HostRoundContent | null
  /**
   * The answer behind a press rather than printed: this console is the room's
   * own screen, taken over while the host was away, and everyone can read it.
   */
  isAnswerFolded: boolean
  /** The matchsticks puzzle as dealt, which every solution is drawn on; `null` in any other game. */
  matchsticksGlyphs?: string | null
  /** Who is holding the buzzer. The host needs the name to look up at the room. */
  nickname: string
  /** `null` on the wall, which draws who has the floor and judges nothing. */
  onJudge: ((verdict: Verdict) => void) | null
  /** The buzzer's place in the roster, which picks their pawn's colour. */
  seat: number
  /** What the room is answering, kept up while the floor is taken where the answer is pointed at or climbed to — the matchsticks, five clues' ladder. */
  stimulus?: React.ReactNode
}

export const VerdictPanel: React.FC<VerdictPanelProps> = ({
  buzz,
  clock,
  content,
  isAnswerFolded,
  matchsticksGlyphs = null,
  nickname,
  onJudge,
  seat,
  stimulus = null
}) => {
  const translate = useTranslate()
  const [isAnswerShown, setIsAnswerShown] = useState(!isAnswerFolded)

  return (
    <section className='verdict-panel'>
      <div className='holder'>
        <Pawn seat={seat} />
        <h2>
          <RichText
            parts={translate.rich('buzz.theyBuzzed', {
              name: typedName,
              nickname
            })}
          />
        </h2>
        <FloorClock buzz={buzz} clock={clock} />
      </div>

      {stimulus}

      {content !== null && (
        <div className='judging'>
          {isAnswerShown ? (
            <Answer content={content} matchsticksGlyphs={matchsticksGlyphs} />
          ) : (
            <Button
              className='show-answer'
              onPress={() => setIsAnswerShown(true)}
              size='small'
              variant='underlined'
            >
              {translate('host.verdict.showAnswer')}
            </Button>
          )}

          {onJudge !== null && <Choices content={content} onJudge={onJudge} />}
        </div>
      )}
    </section>
  )
}

const Choices: React.FC<{
  content: HostRoundContent
  onJudge: (verdict: Verdict) => void
}> = ({ content, onJudge }) => {
  const translate = useTranslate()
  const choices =
    verdictKindFor(content.kind) === 'halves' ? HALVES_CHOICES : SINGLE_CHOICES
  const asksForAFilm =
    content.kind === 'blindtest' && (content.track?.film ?? null) !== null

  return (
    <div className='choices'>
      {choices.map((choice) => (
        <Button
          className={classNames('choice', choice.tone)}
          key={choice.key}
          onPress={() => {
            onJudge(choice.verdict)
          }}
          size='large'
          variant={choice.tone === 'miss' ? 'outlined' : 'filled'}
        >
          {choice.tone === 'miss' && <CrossIcon />}
          {translate(
            asksForAFilm && choice.filmKey !== null
              ? choice.filmKey
              : choice.key
          )}
        </Button>
      ))}
    </div>
  )
}

/**
 * The answer, shown here and at the reveal and nowhere else — so the host screen
 * can face the room for the rest of the round. A game whose question the room
 * owns has nothing to print, and neither has a host who took a seat: the server
 * stops sending them what they are meant to be guessing.
 */
const Answer: React.FC<{
  content: HostRoundContent
  matchsticksGlyphs: string | null
}> = ({ content, matchsticksGlyphs }) => {
  const { locale } = useI18n()

  switch (content.kind) {
    case 'blindtest':
      return content.track === null ? null : (
        <div className='answer'>
          <p className='title'>{whatTheRoomNames(content.track)}</p>
          <p className='artist'>{content.track.artist}</p>
          {cueOf(content.track) !== null && (
            <p className='note'>{cueOf(content.track)}</p>
          )}
        </div>
      )
    case 'buzzer':
      return null
    case 'matchsticks':
      return content.solutions === null || matchsticksGlyphs === null ? null : (
        <ul className='answer solutions'>
          {content.solutions.map((solution) => (
            <li key={solution.glyphs}>
              <MatchstickRow glyphs={matchsticksGlyphs} move={solution.move} />
            </li>
          ))}
        </ul>
      )
    case 'fiveclues':
      return content.answer === null ? null : (
        <FiveCluesSummit flag={null} name={content.answer.name[locale]} />
      )
    case 'quiz':
      return content.question === null ? null : (
        <div className='answer'>
          <p className='title'>{content.question.answer[locale]}</p>
        </div>
      )
  }
}
