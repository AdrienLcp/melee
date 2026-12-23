import type React from 'react'

import { PETIT_BAC_STOP_GRACE_MS } from '@melee/protocol/petit-bac'
import type {
  HostRoomView,
  PublicPlayer,
  RoundView
} from '@melee/protocol/room'

import { PetitBacAuthors } from '@/features/player/petit-bac-authors'
import {
  isSameStopCall,
  LetterPiece,
  petitBacCategoryId,
  stopCallOf
} from '@/features/player/petit-bac-sheet'
import { petitBacContent } from '@/helpers/round-content'
import { Pawn } from '@/presentation/components/pawn'
import { RoundProgress } from '@/presentation/components/round-progress'
import { typedName } from '@/presentation/components/typed-name'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { petitBacCategoryName } from '@/presentation/i18n/petit-bac-category-name'
import { RichText } from '@/presentation/i18n/rich-text'

import { ScoreTrack, type SeatProgress } from './score-track'

import './petit-bac-stage.sass'

type PetitBacStageProps = {
  round: RoundView
  view: HostRoomView
}

/**
 * Petit Bac on the screen the room shares, which never holds a word before
 * the vote: the letter over the sheet's empty lines and each seat's count of
 * filled ones, the stop and its grace once a full sheet calls it, then the
 * category the room is voting with every answer on it.
 */
export const PetitBacStage: React.FC<PetitBacStageProps> = ({
  round,
  view
}) => {
  const content = petitBacContent(round)

  if (content === null) {
    return null
  }

  const votingIndex = content.categoryStates.indexOf('voting')

  return votingIndex === -1 ? (
    <PetitBacWriting round={round} view={view} />
  ) : (
    <PetitBacVoting categoryIndex={votingIndex} round={round} view={view} />
  )
}

const seatOf = (players: readonly PublicPlayer[], playerId: string): number =>
  players.findIndex((player) => player.id === playerId)

const PetitBacWriting: React.FC<PetitBacStageProps> = ({ round, view }) => {
  const translate = useTranslate()
  const content = petitBacContent(round)
  const stopCall = useLastShown(
    stopCallOf({ content, players: view.players }),
    isSameStopCall
  )

  if (content === null) {
    return null
  }

  const { categories, letter, stopClosesAtElapsedMs, stoppedBy } = content
  // Sent to the room's own screens alone: a seat looking on has no count of
  // the sheets, and none is drawn rather than every seat at nought.
  const progress =
    view.currentContent?.kind === 'petitbac'
      ? view.currentContent.progress
      : null
  const sheetProgressOf = (player: PublicPlayer): SeatProgress => {
    const filled =
      progress?.find((seat) => seat.playerId === player.id)?.filled ?? 0

    return {
      figure: translate('petitbac.wall.progress', {
        count: categories.length,
        filled
      }),
      filled: filled / categories.length
    }
  }
  const sheets = view.players.map((player, seat) => ({
    player,
    seat,
    ...sheetProgressOf(player)
  }))

  return (
    <>
      {progress !== null && (
        <ScoreTrack
          players={view.players}
          progressOf={sheetProgressOf}
          youId={null}
        />
      )}
      <div
        className='stage petit-bac-stage'
        data-step='writing'
        style={{ '--categories': categories.length }}
      >
        <section className='answer-sheet'>
          <div className='head'>
            <LetterPiece letter={letter} />
            {content.sheetsClosed ? null : stopClosesAtElapsedMs === null ? (
              round.durationMs !== null && (
                <div className='clock'>
                  <RoundProgress
                    durationMs={round.durationMs}
                    elapsedMs={view.roundElapsedMs}
                  />
                </div>
              )
            ) : (
              <div className='clock grace'>
                <RoundProgress
                  durationMs={PETIT_BAC_STOP_GRACE_MS}
                  elapsedMs={
                    PETIT_BAC_STOP_GRACE_MS -
                    (stopClosesAtElapsedMs - view.roundElapsedMs)
                  }
                />
              </div>
            )}
          </div>
          <ol aria-label={translate('petitbac.wall.lines')} className='lines'>
            {categories.map((category) => (
              <li key={petitBacCategoryId(category)}>
                {petitBacCategoryName({ category, translate })}
              </li>
            ))}
          </ol>
        </section>

        <div
          className='stop-fold'
          data-open={stopClosesAtElapsedMs !== null || undefined}
          inert={stopClosesAtElapsedMs === null}
        >
          <div>
            <p className='stop-banner' role='status'>
              {stopCall?.kind === 'seat' && <Pawn seat={stopCall.seat} />}
              <span>
                {stopCall?.kind === 'seat' ? (
                  <RichText
                    parts={translate.rich('petitbac.stop.called', {
                      name: typedName,
                      nickname: view.players[stopCall.seat]?.nickname ?? ''
                    })}
                  />
                ) : (
                  translate('petitbac.stop.calledByHost')
                )}
              </span>
            </p>
          </div>
        </div>

        {progress !== null && (
          <ol
            aria-label={translate('petitbac.wall.sheets')}
            className='progress'
          >
            {sheets.map(({ figure, filled, player, seat }) => (
              <li
                data-stopper={player.id === stoppedBy || undefined}
                key={player.id}
                style={{ '--filled': filled }}
              >
                <Pawn seat={seat} />
                <span className='nickname'>{player.nickname}</span>
                <span className='tally'>{figure}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  )
}

type PetitBacVotingProps = PetitBacStageProps & {
  categoryIndex: number
}

const PetitBacVoting: React.FC<PetitBacVotingProps> = ({
  categoryIndex,
  round,
  view
}) => {
  const translate = useTranslate()
  const content = petitBacContent(round)
  const category = content?.categories[categoryIndex]

  if (content === null || category === undefined) {
    return null
  }

  const done = content.votesDone

  return (
    <div
      className='stage petit-bac-stage'
      data-step='voting'
      style={{ '--rows': Math.max(content.rows?.length ?? 0, 1) }}
    >
      <header className='head'>
        <LetterPiece letter={content.letter} />
        <h2>{petitBacCategoryName({ category, translate })}</h2>
        <p className='of'>
          {translate('petitbac.vote.of', {
            count: content.categories.length,
            index: categoryIndex + 1
          })}
        </p>
      </header>

      <ol className='rows'>
        {(content.rows ?? []).map((row) => (
          <li
            className='row'
            data-refused={row.refused || undefined}
            key={row.key}
          >
            <div className='stamp-fold'>
              <div>
                <span className='stamp'>
                  {translate('petitbac.vote.refuse')}
                </span>
              </div>
            </div>
            <span className='text'>{row.text}</span>
            <span className='foot'>
              <PetitBacAuthors authorIds={row.authors} players={view.players} />
              <RefusalCount refusals={row.refusals} />
            </span>
          </li>
        ))}
      </ol>

      <p className='done-line'>
        {done.map((playerId) => (
          <Pawn key={playerId} seat={seatOf(view.players, playerId)} />
        ))}
        <span>
          {done.length === 0
            ? translate('petitbac.vote.moveOn')
            : translate('petitbac.vote.doneCount', { done: done.length })}
        </span>
      </p>
    </div>
  )
}

/** How many seats refused a row, kept saying the last count while it folds away at none. */
const RefusalCount: React.FC<{
  /** Seats refusing the row; at none the count folds away. */
  refusals: number
}> = ({ refusals }) => {
  const translate = useTranslate()
  const shown = useLastShown(refusals > 0 ? refusals : null)

  return (
    <span className='against' data-open={refusals > 0 || undefined}>
      <span>
        {translate('petitbac.wall.against', { refusals: shown ?? refusals })}
      </span>
    </span>
  )
}
