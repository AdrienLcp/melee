import type React from 'react'
import { useRef } from 'react'

import type { BoardPosition } from '@melee/protocol/board'
import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'
import type { Award } from '@melee/protocol/scoring'

import { reactionMsOf } from '@melee/core/reflex/reaction'
import { isFoundOrMissed } from '@melee/core/scoring/verdict'

import {
  matchsticksContent,
  reflexContent,
  revealedInOrder
} from '@/helpers/round-content'
import { roundPlaceOf, roundScorers } from '@/helpers/round-scorers'
import { shownPoints } from '@/helpers/shown-points'
import { typedName } from '@/presentation/components/typed-name'
import { durationFigure } from '@/presentation/i18n/duration-figure'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { RichText } from '@/presentation/i18n/rich-text'

import { usePlaysOnTrack } from './board-kind'
import { MatchstickRow } from './matchstick-row'
import { Pawn } from './pawn'
import { StakeMark } from './stake-mark'
import { useAnswerWords } from './use-distance-words'
import { usePodiumRows } from './use-podium-rows'
import { VisuallyHidden } from './visually-hidden'
import { useWalkedLabel } from './walked-label'

import './round-podium.sass'

/** What a seat did in a race, which takes no answer to print. */
export type RacePlay = {
  playerId: PlayerId
  /** `null` where the time beside it already says it all. */
  words: React.ReactNode
}

type RoundPodiumProps = {
  /**
   * Lists every seat the round opened on rather than those the height holds — the ones
   * it paid first, then the rest at nought, a wrong answer and a silence each
   * said as such: a seat's own screen, which scrolls, where everyone looks for
   * their own line. Each row runs on two lines there, the whole name over
   * what the seat said and how long it took.
   */
  isEverySeat?: boolean
  /** Needed to turn the awards' player ids into names and pawns. */
  players: readonly PublicPlayer[]
  /** Every seat that played a race, best first; omitted in a game that takes answers. */
  plays?: readonly RacePlay[]
  round: RoundView
  /** Draws a seat's own answer beside its name; omitted where nobody's words were the answer. */
  wordsOf?: (playerId: string, said: string) => React.ReactNode
  /** The seat this screen holds, in the keyline; omitted or `null` on a screen nobody sits at. */
  youId?: PlayerId | null
}

/**
 * What a seat said, drawn the way the round showed it: a moved stick on its
 * slip — `6+4=10` in type is not what anybody looked at for a minute — and the
 * words everywhere else.
 */
export const useWordsOf = (
  round: RoundView
): ((playerId: string, said: string) => React.ReactNode) => {
  const matchsticks = matchsticksContent(round)
  const moves = matchsticks?.revealedMoves ?? []

  return (playerId, said) => {
    const sent = moves.find((move) => move.playerId === playerId)

    return sent === undefined ? (
      said
    ) : (
      <MatchstickRow
        glyphs={matchsticks?.puzzle.glyphs ?? ''}
        isStill
        move={sent.move}
      />
    )
  }
}

/**
 * The round's podium: the seats it paid the most, each at its place in the
 * round with what it said and how long it took, over how many of those it
 * opened on scored. Every figure on it is the round's — the game so far is the
 * standings' — so a screen read across the room draws as many of the best as
 * its height holds whole (`usePodiumRows`), and a seat's own screen every seat.
 */
export const RoundPodium: React.FC<RoundPodiumProps> = ({
  isEverySeat = false,
  players,
  plays = [],
  round,
  wordsOf,
  youId
}) => {
  const translate = useTranslate()
  const answerWords = useAnswerWords(round)
  const isOnTrack = usePlaysOnTrack()
  const podium = useRef<HTMLOListElement>(null)

  usePodiumRows({ isFitted: !isEverySeat, list: podium })

  const boardOf = (playerId: string): BoardPosition | null =>
    players.find((player) => player.id === playerId)?.board ?? null
  const scorers = roundScorers({ awards: round.awards, isOnTrack })
  const answers = revealedInOrder(round)
  const reflex = reflexContent(round)
  // A reflex race's answer is a press, timed from the flip rather than from
  // the round opening, and the last to press still pressed.
  const reactionOf = (playerId: string): number | null => {
    const flipsAt = reflex?.flipsAt ?? null
    const press = reflex?.presses.find((sent) => sent.playerId === playerId)

    return press === undefined || flipsAt === null
      ? null
      : reactionMsOf({ flipsAt, pressedAt: press.atServerTime })
  }
  const stamped =
    round.openedWithPlayerIds ?? players.map((player) => player.id)
  const playOf = (playerId: string): RacePlay | undefined =>
    plays.find((play) => play.playerId === playerId)
  const hasPlayed = (playerId: string): boolean =>
    playOf(playerId) !== undefined ||
    answers.some((said) => said.playerId === playerId)
  // Who answered before who said nothing, a race's in the order it was won.
  const unpaidRank = (playerId: string): number =>
    hasPlayed(playerId)
      ? plays.findIndex((play) => play.playerId === playerId)
      : Number.MAX_SAFE_INTEGER
  const unpaid = isEverySeat
    ? stamped
        .filter((id) => !scorers.some((award) => award.playerId === id))
        .toSorted((left, right) => unpaidRank(left) - unpaidRank(right))
    : []

  const nameOf = (playerId: string): string =>
    players.find((player) => player.id === playerId)?.nickname ?? '—'

  const seatOf = (playerId: string): number =>
    players.findIndex((player) => player.id === playerId)

  const stakeCell = (playerId: string): React.ReactNode => {
    const stake = round.stakes.find((taken) => taken.playerId === playerId)

    return stake !== undefined && <StakeMark stake={stake.stake} />
  }

  // A table answering aloud holds no seat, and its scores are the teams'.
  if (players.length === 0) {
    return null
  }

  if (scorers.length === 0 && unpaid.length === 0) {
    return <p className='round-nobody'>{translate('round.nobody')}</p>
  }

  const wordsCell = (playerId: string): React.ReactNode => {
    const play = playOf(playerId)

    if (play !== undefined) {
      return play.words !== null && <span className='words'>{play.words}</span>
    }

    const answer = answers.find((said) => said.playerId === playerId)
    const words = answer === undefined ? null : answerWords(answer)

    return (
      wordsOf !== undefined &&
      words !== null && (
        <span className='words' data-figure={words.isFigure || undefined}>
          {wordsOf(playerId, words.text)}
        </span>
      )
    )
  }

  // A seat's own screen scrolls, so what it said and how long it took go on a
  // line of their own under a whole name rather than sharing one cut short.
  const saidLine = (
    words: React.ReactNode,
    took: React.ReactNode
  ): React.ReactNode => {
    if (!isEverySeat) {
      return (
        <>
          {words}
          {took}
        </>
      )
    }

    return (
      (Boolean(words) || Boolean(took)) && (
        <span className='said'>
          {words}
          {took}
        </span>
      )
    )
  }

  // A reaction is read in milliseconds, the way the race's own board prints it.
  const tookCell = (milliseconds: number | null): React.ReactNode =>
    milliseconds !== null && (
      <span className='took'>
        {reflex === null
          ? durationFigure({ milliseconds, translate })
          : translate('reflex.reaction', { milliseconds })}
      </span>
    )

  const youCell = (playerId: string): React.ReactNode =>
    playerId === youId && (
      <VisuallyHidden elementType='span'>
        {` (${translate('player.you')})`}
      </VisuallyHidden>
    )

  return (
    <div className='round-podium' data-every-seat={isEverySeat || undefined}>
      {scorers.length === 0 && (
        <p className='round-nobody'>{translate('round.nobody')}</p>
      )}
      <ol className='podium' ref={podium}>
        {scorers.map((award) => (
          <li
            className={award.playerId === youId ? 'you' : undefined}
            key={award.playerId}
          >
            <span className='place'>
              {roundPlaceOf({
                awards: round.awards,
                isOnTrack,
                playerId: award.playerId
              })}
            </span>
            <Pawn seat={seatOf(award.playerId)} />
            <span className='nickname'>{nameOf(award.playerId)}</span>
            {youCell(award.playerId)}
            {saidLine(
              wordsCell(award.playerId),
              <>
                <LiftNote board={boardOf(award.playerId)} />
                {tookCell(reactionOf(award.playerId) ?? award.scoredAfterMs)}
              </>
            )}
            {stakeCell(award.playerId)}
            <AwardFigure award={award} board={boardOf(award.playerId)} />
          </li>
        ))}
        {unpaid.map((playerId) => {
          const award = round.awards.find((paid) => paid.playerId === playerId)
          const board = boardOf(playerId)

          return (
            <li
              className={playerId === youId ? 'you' : undefined}
              data-unpaid
              key={playerId}
            >
              <span aria-hidden='true' className='place' />
              <Pawn seat={seatOf(playerId)} />
              <span className='nickname'>{nameOf(playerId)}</span>
              {youCell(playerId)}
              {saidLine(
                hasPlayed(playerId) ? (
                  wordsCell(playerId)
                ) : (
                  <span className='words' data-silent>
                    {translate('round.silent')}
                  </span>
                ),
                tookCell(reactionOf(playerId))
              )}
              {stakeCell(playerId)}
              {award === undefined ? (
                <UnpaidFigure board={board} />
              ) : (
                <AwardFigure award={award} board={board} />
              )}
            </li>
          )
        })}
      </ol>
      <p className='found'>
        {scorers.length > 1 && !isEverySeat && (
          <span className='others'>
            {translate('round.othersScored', { count: scorers.length - 1 })}
          </span>
        )}
        {scorers.some((award) => isFoundOrMissed(award.verdict)) && (
          <span>
            {translate('round.found', {
              found: scorers.length,
              total: stamped.length
            })}
          </span>
        )}
        <UnsentSeats awards={scorers} players={players} />
      </p>
    </div>
  )
}

/**
 * Why catch-up walked a pawn a case past an answer like its own: two alike
 * answers that walked apart read as a wrong count without it.
 */
export const LiftNote: React.FC<{ board: BoardPosition | null }> = ({
  board
}) => {
  const translate = useTranslate()

  return (
    board?.isLifted === true && (
      <span className='lift'>{translate('board.lifted')}</span>
    )
  )
}

/** Who the round paid for an answer never sent, named once under its rows. */
export const UnsentSeats: React.FC<{
  /** The awards that paid (`roundScorers`), never a round's nought. */
  awards: readonly Award[]
  players: readonly PublicPlayer[]
}> = ({ awards, players }) => {
  const translate = useTranslate()
  const names = awards
    .filter((award) => award.isUnsent)
    .map(
      (award) =>
        players.find((player) => player.id === award.playerId)?.nickname ?? '—'
    )

  return (
    names.length > 0 && (
      <span className='unsent-seats'>
        <RichText
          parts={translate.rich('round.unsentSeats', {
            name: typedName,
            names: names.join(', ')
          })}
        />
      </span>
    )
  )
}

/**
 * Nought, on a row the round paid nothing: _0 pt_, or on a track an empty
 * cell where its pawn walked none — every row keeps its figure's column.
 */
export const UnpaidFigure: React.FC<{
  /** The seat's own pawn; `null` with no pawn of its own. */
  board: BoardPosition | null
}> = ({ board }) => {
  const translate = useTranslate()
  const isOnTrack = usePlaysOnTrack()
  const walkedLabel = useWalkedLabel()

  if (!isOnTrack) {
    return (
      <span className='points'>{translate('round.scored', { points: 0 })}</span>
    )
  }

  return board !== null && <span className='points'>{walkedLabel(board)}</span>
}

/**
 * What the round paid a seat, beside its name: points with the clock's share
 * apart, or on a track the squares its own pawn walked — an empty cell for
 * none, which keeps the row's line — and nothing for a seat whose team walks, since
 * the team's move is the standings' to print.
 */
export const AwardFigure: React.FC<{
  award: Award
  /** The seat's own pawn; `null` with no pawn of its own. */
  board: BoardPosition | null
}> = ({ award, board }) => {
  const translate = useTranslate()
  const isOnTrack = usePlaysOnTrack()
  const walkedLabel = useWalkedLabel()

  if (isOnTrack) {
    return board === null ? null : (
      <span className='points'>{walkedLabel(board)}</span>
    )
  }

  return (
    <span className='points'>
      {award.speedBonus > 0
        ? translate('round.awardWithSpeed', {
            answer: shownPoints(award.points) - shownPoints(award.speedBonus),
            speed: shownPoints(award.speedBonus)
          })
        : translate('round.scored', { points: shownPoints(award.points) })}
    </span>
  )
}
