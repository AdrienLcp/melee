import type React from 'react'

import type { PublicPlayer, RoundView } from '@melee/protocol/room'

import { scaleContent } from '@/helpers/round-content'
import { shownPoints } from '@/helpers/shown-points'
import { Pawn } from '@/presentation/components/pawn'
import { useSeatPawnPieces } from '@/presentation/components/pawn-pieces'
import { ScaleAnswer } from '@/presentation/components/scale-answer'
import { ScaleFigures } from '@/presentation/components/scale-figures'
import { useScaleWords } from '@/presentation/components/use-scale-words'

import './scale-reveal.sass'

/** Past this many seats the pay list takes two columns. */
const MOST_PAY_ROWS_IN_ONE_COLUMN = 8

type ScaleRevealProps = {
  players: readonly PublicPlayer[]
  round: RoundView
}

/**
 * The answer on top, the pair at last to scale beneath it, every seat's size rising behind the target in
 * its pawn's ink and the true height ruled across them; beside it, the seats
 * best first, each with how far it missed and what it was paid.
 */
export const ScaleReveal: React.FC<ScaleRevealProps> = ({ players, round }) => {
  const words = useScaleWords()
  const pieceOf = useSeatPawnPieces()
  const content = scaleContent(round)

  if (
    content === null ||
    content.revealedRatio === null ||
    content.revealedMetres === null
  ) {
    return null
  }

  const truth = content.revealedRatio
  const ranked = round.awards
    .flatMap((award) => {
      const seat = players.findIndex((player) => player.id === award.playerId)
      const player = players[seat]

      return award.verdict.kind !== 'size' || player === undefined
        ? []
        : [{ award, player, ratio: award.verdict.ratio, seat }]
    })
    .toSorted((one, other) => other.award.points - one.award.points)
  const columns = ranked.length > MOST_PAY_ROWS_IN_ONE_COLUMN ? 2 : 1

  return (
    <div className='scale-reveal'>
      <div className='stage'>
        <ScaleAnswer
          reference={content.reference}
          sizes={content.revealedMetres}
          target={content.target}
        />
        <ScaleFigures
          ghosts={ranked.map(({ player, ratio, seat }) => ({
            colour: pieceOf(seat).colour,
            id: player.id,
            ratio: ratio * truth
          }))}
          ratio={truth}
          reference={content.reference}
          target={content.target}
          truth={{ ratio: truth }}
        />
      </div>
      <ol
        className='pay'
        data-two-columns={columns === 2 || undefined}
        style={{
          '--columns': columns,
          '--rows': Math.ceil(ranked.length / columns)
        }}
      >
        {ranked.map(({ award, player, ratio, seat }, index) => (
          <li className='pay-row' key={player.id} style={{ '--order': index }}>
            <span className='rank'>{index + 1}</span>
            <Pawn seat={seat} />
            <span className='who'>
              <span className='name'>{player.nickname}</span>
              <span className='why'>{words.miss(ratio)}</span>
            </span>
            <b className='points'>
              +{shownPoints(award.points - award.speedBonus)}
              {award.speedBonus > 0 && (
                <small> +{shownPoints(award.speedBonus)}</small>
              )}
            </b>
          </li>
        ))}
      </ol>
    </div>
  )
}
