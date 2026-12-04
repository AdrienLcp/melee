import type React from 'react'

import type { PlayerId } from '@melee/protocol/identifiers'
import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { scaleContent } from '@/helpers/round-content'
import { shownPoints } from '@/helpers/shown-points'
import { useSeatPawnPiece } from '@/presentation/components/pawn-pieces'
import { ScaleFigures } from '@/presentation/components/scale-figures'
import { useScaleWords } from '@/presentation/components/use-scale-words'
import { useI18n } from '@/presentation/i18n/i18n-provider'

import './scale-outcome.sass'

type ScaleOutcomeProps = {
  players: readonly PublicPlayer[]
  round: RoundView
  youId: PlayerId
}

/**
 * This seat's reveal: the pair to scale with its own size risen behind the
 * target in its pawn's ink, the true height ruled across, and a card saying
 * how far it missed, what it was paid and both sizes in metres.
 */
export const ScaleOutcome: React.FC<ScaleOutcomeProps> = ({
  players,
  round,
  youId
}) => {
  const { locale, translate } = useI18n()
  const words = useScaleWords()
  const content = scaleContent(round)
  const seat = players.findIndex((player) => player.id === youId)
  const piece = useSeatPawnPiece(seat)
  const award = round.awards.find((each) => each.playerId === youId)

  if (
    content === null ||
    content.revealedRatio === null ||
    content.revealedMetres === null
  ) {
    return null
  }

  const truth = content.revealedRatio
  const missed = award?.verdict.kind === 'size' ? award.verdict.ratio : null
  const targetMetres = content.revealedMetres.target

  return (
    <div className='scale-outcome' data-game='scale'>
      <div className='stage'>
        <ScaleFigures
          ghosts={
            missed === null
              ? []
              : [{ colour: piece.colour, id: youId, ratio: missed * truth }]
          }
          ratio={truth}
          reference={content.reference}
          target={content.target}
          truth={{
            label: translate('scale.truth', {
              name: content.target.names[locale],
              size: words.size(targetMetres)
            }),
            ratio: truth
          }}
        />
      </div>
      <div className='answer-card'>
        {award === undefined || missed === null ? (
          <b className='word'>{translate('scale.noSize')}</b>
        ) : (
          <>
            <span className='word'>{words.miss(missed)}</span>
            <b className='paid'>
              +{shownPoints(award.points - award.speedBonus)}
              {award.speedBonus > 0 && (
                <small> +{shownPoints(award.speedBonus)}</small>
              )}
            </b>
            <span className='sizes'>
              {translate('scale.yourSize', {
                truth: words.size(targetMetres),
                yours: words.size(targetMetres * missed)
              })}
            </span>
          </>
        )}
      </div>
    </div>
  )
}
