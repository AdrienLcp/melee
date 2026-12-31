import type { RoundView } from '@melee/protocol/room'

import { buildCountedBoard } from '@melee/core/innerclock/counted-board'
import { buildReactionBoard } from '@melee/core/reflex/reaction-board'

import { TallyMarks } from '@/features/host/tally-marks'
import {
  innerclockContent,
  lightsContent,
  reflexContent
} from '@/helpers/round-content'
import type { RacePlay } from '@/presentation/components/round-podium'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

const SECOND_MS = 1_000

/**
 * What every seat did in a game won on a press rather than an answer, best
 * first, for its row of the round's podium: a false start, a count and how far
 * off it stopped, the lights hit. Empty in every other game.
 */
export const useRacePlays = (round: RoundView): RacePlay[] => {
  const translate = useTranslate()
  const reflex = reflexContent(round)
  const innerclock = innerclockContent(round)
  const lights = lightsContent(round)

  if (reflex !== null) {
    return buildReactionBoard({
      flipsAt: reflex.flipsAt,
      jumpedPlayerIds: round.lockedOutPlayerIds,
      presses: reflex.presses
    }).map((row) => ({
      playerId: row.playerId,
      words: row.kind === 'jumped' ? translate('reflex.tooEarly') : null
    }))
  }

  if (innerclock !== null) {
    return buildCountedBoard({
      openedWithPlayerIds: round.openedWithPlayerIds ?? [],
      presses: innerclock.revealedPresses ?? [],
      startsAt: round.startsAt,
      targetSeconds: innerclock.targetSeconds
    }).map((row) => ({
      playerId: row.playerId,
      words:
        row.kind === 'silent' ? (
          translate('innerclock.silent')
        ) : (
          <span className='counted'>
            <span>
              {translate('innerclock.counted', {
                seconds: row.countedMs / SECOND_MS
              })}
            </span>
            <span className='gap'>
              {row.isDeadOn
                ? translate('innerclock.deadOn')
                : translate('innerclock.gap', {
                    seconds: row.gapMs / SECOND_MS
                  })}
            </span>
          </span>
        )
    }))
  }

  return (lights?.seats ?? [])
    .toSorted((left, right) => right.hits - left.hits)
    .map(({ hits, playerId, traps }) => ({
      playerId,
      words: (
        <span className='lights-hit'>
          <b>{hits}</b>
          <TallyMarks hits={hits} isRacing={false} />
          {traps > 0 && (
            <span>{translate('lights.traps', { count: traps })}</span>
          )}
        </span>
      )
    }))
}
