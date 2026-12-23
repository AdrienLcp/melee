import type React from 'react'
import { useId } from 'react'

import type { HostRoomView } from '@melee/protocol/room'

import { rememberedSetupFor } from '@melee/core/room/host-preferences'
import { offersSkip, withEntrySkipped } from '@melee/core/room/skipped-entry'
import { canPlayDuel } from '@melee/core/team/duel'

import { AskedTwice } from '@/presentation/components/asked-twice'
import { Button } from '@/presentation/components/button'
import { ReviewFlag } from '@/presentation/components/review-flag'
import { useI18n } from '@/presentation/i18n/i18n-provider'
import { useEntryName } from '@/presentation/i18n/line-up-entry-names'

import { BoardMoves } from './board-moves'
import { challengePickFor } from './challenge-line'
import { ChallengeLinePicker } from './challenge-line-picker'
import { ClipControls } from './clip-controls'
import { ConsoleReady } from './console-ready'
import type { HostActionsProps } from './host-actions'
import { InnerclockTargetField, targetToSend } from './innerclock-target-field'
import { isLastRound } from './is-last-round'
import { NextRoundPress } from './next-round-press'

import './reveal-actions.sass'

/**
 * Whether the next round may be a duel, read off the room as it stands: two
 * teams holding a seat each, in a game and a mode a duel can be played in.
 */
const bringsADeckAt = ({
  at,
  view
}: {
  at: number | null
  view: HostRoomView
}): boolean => {
  const deck = at === null ? null : (view.deckSummaries[at] ?? null)

  return deck !== null && deck.played < deck.size
}

const offersDuel = (view: HostRoomView): boolean =>
  view.settings.teams.kind !== 'aloud' &&
  canPlayDuel({
    game: view.settings.game?.kind ?? null,
    mode: view.settings.mode.kind,
    teamCount: view.teams.filter((team) => team.seatIds.length > 0).length
  })

export const RevealActions: React.FC<HostActionsProps> = ({
  challengeLine,
  innerclockTarget,
  isLive,
  isNextRoundNamedAbove = false,
  onOpenRound,
  onSettingsChange,
  preferences,
  send,
  slateKeys,
  view
}) => {
  const { locale, translate } = useI18n()
  const { settings } = view
  const nextName = useEntryName(settings)
  const nextNameId = useId()
  // One game all evening has nothing to announce: the round it opens is the
  // one just played.
  const announced =
    isNextRoundNamedAbove ||
    settings.lineUp.length < 2 ||
    settings.game === null ||
    nextName === null
      ? null
      : { game: settings.game.kind, name: nextName }
  const describedBy = announced === null ? undefined : nextNameId

  const openNextRound = ({ isDuel }: { isDuel: boolean }) => {
    onOpenRound()
    send({
      ...challengePickFor(challengeLine),
      innerclockTargetSeconds: targetToSend(innerclockTarget),
      isDuel,
      type: 'host.nextRound'
    })
  }

  // The server ends the game rather than opening a round past the last one —
  // the count reached, or nothing left to deal — so on that reveal "next
  // round" is a button that does something else than it
  // says — and the way out beside it reads as abandoning a game that is already
  // over. One control, named after what it opens.
  if (isLastRound(view)) {
    return (
      <div className='reveal-actions'>
        <ClipControls isLive={isLive} send={send} view={view} />
        <Button
          isDisabled={!isLive}
          onPress={() => {
            send({ type: 'host.nextRound' })
          }}
          size='large'
        >
          {translate('host.seeResults')}
        </Button>
        <BoardMoves isLive={isLive} send={send} view={view} />
      </div>
    )
  }

  return (
    <div className='reveal-actions'>
      <ClipControls isLive={isLive} send={send} view={view} />
      {offersSkip({
        bringsADeck: bringsADeckAt({ at: settings.lineUpAt, view }),
        challengeText: challengePickFor(challengeLine).challengeText,
        lineUp: settings.lineUp,
        lineUpAt: settings.lineUpAt,
        played: view.lineUpPlayed,
        slateKeys: slateKeys ?? []
      }) && (
        <Button
          className='skip-round'
          isDisabled={!isLive}
          onPress={() => {
            onSettingsChange(
              withEntrySkipped({
                lastAt: view.round?.lineUpAt ?? null,
                locale,
                played: view.lineUpPlayed,
                random: Math.random,
                rememberedFor: (game) =>
                  rememberedSetupFor({ game, preferences }),
                roundAt: view.round?.index ?? 0,
                roundsLeft:
                  settings.roundCount === null
                    ? null
                    : settings.roundCount - (view.round?.index ?? 0),
                settings
              })
            )
          }}
          variant='underlined'
        >
          {translate('host.skipRound')}
        </Button>
      )}
      {innerclockTarget !== null && (
        <InnerclockTargetField
          isDisabled={!isLive}
          onChange={innerclockTarget.onChange}
          seconds={innerclockTarget.seconds}
        />
      )}
      {challengeLine !== null && (
        <ChallengeLinePicker isDisabled={!isLive} line={challengeLine} />
      )}
      <div className='next-round-group'>
        <ConsoleReady isDisabled={!isLive} send={send} view={view} />
        <NextRoundPress
          announced={announced}
          announcementId={nextNameId}
          isDisabled={!isLive}
          onPress={() => openNextRound({ isDuel: false })}
        />
      </div>
      {/* Beside the press it varies. */}
      {offersDuel(view) && (
        <Button
          aria-describedby={describedBy}
          isDisabled={!isLive}
          onPress={() => openNextRound({ isDuel: true })}
          size='large'
          variant='outlined'
        >
          {translate('host.nextDuel')}
        </Button>
      )}
      <div className='quiet-actions'>
        {/* A question of the round rather than a press of the table: among
          the quiet ones, where a full table's row of presses has no room. */}
        <ReviewFlag
          isDisabled={!isLive}
          phase={view.phase}
          round={view.round}
          send={send}
        />
        {/* Only while something counts the reveal down: once held, the next
          round waits on the press above, as it did before any hold. */}
        {view.round != null && view.round.advancesAt !== null && (
          <Button
            isDisabled={!isLive}
            onPress={() => {
              if (view.round != null) {
                send({ roundId: view.round.id, type: 'host.holdReveal' })
              }
            }}
            variant='underlined'
          >
            {translate('host.holdReveal')}
          </Button>
        )}
        <AskedTwice
          exit='endGame'
          isLive={isLive}
          isQuiet
          onConfirm={() => {
            send({ type: 'host.endGame' })
          }}
        />
      </div>
      <BoardMoves isLive={isLive} send={send} view={view} />
    </div>
  )
}
