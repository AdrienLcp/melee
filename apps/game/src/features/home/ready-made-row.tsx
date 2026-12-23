import type React from 'react'

import type { ReadyMadeLineUp } from '@melee/core/room/ready-made-line-ups'

import { newTablePathFor } from '@/infrastructure/router/navigation'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useOfferedReadyMadeLineUps } from '@/presentation/use-offered-ready-made-line-ups'

import { ComposeLid } from './compose-lid'
import { PartyLid } from './party-lid'
import { PartyMotif } from './party-motif'
import { PawnCrowd } from './pawn-crowd'

import './ready-made-row.sass'

const pictureOf = (lineUp: ReadyMadeLineUp): React.ReactNode =>
  lineUp.id === 'grandMix' ? <PawnCrowd /> : <PartyMotif id={lineUp.id} />

/**
 * The rack's order: the line-up nobody has to explain takes the large lid, the
 * one a first visit reads first, and the best-of its place among the others.
 */
const firstGameFirst = (
  lineUps: readonly ReadyMadeLineUp[]
): readonly ReadyMadeLineUp[] => {
  const [lead, ...rest] = lineUps
  const firstGame = rest.find(({ id }) => id === 'firstGame')

  return lead === undefined || firstGame === undefined
    ? lineUps
    : [
        firstGame,
        ...rest.map((lineUp) => (lineUp === firstGame ? lead : lineUp))
      ]
}

/**
 * The line-ups the app ships, each a lid in its own colour, laid as a bento:
 * the first a large square, the second a wide band beside it, the others small
 * under them. One press opens a table that plays them in a row, already set.
 * The empty box a host composes their own in closes the rack, at every width
 * and in the order it is read: it is the path of someone who knows the shelf.
 */
export const ReadyMadeRow: React.FC = () => {
  const translate = useTranslate()
  const [featured, ...others] = firstGameFirst(useOfferedReadyMadeLineUps())

  const lidOf = (lineUp: ReadyMadeLineUp, isFeatured: boolean) => (
    <PartyLid
      caption={translate(`readyMade.lineUps.${lineUp.id}.caption`)}
      href={newTablePathFor({ door: 'readyMade', readyMade: lineUp.id })}
      id={lineUp.id}
      isFeatured={isFeatured}
      name={translate(`readyMade.lineUps.${lineUp.id}.name`)}
      picture={pictureOf(lineUp)}
    />
  )

  return (
    <section aria-labelledby='ready-made-title' className='ready-made-row'>
      <h2 className='shelf-title' id='ready-made-title'>
        {translate('readyMade.heading')}
      </h2>
      <ul aria-labelledby='ready-made-title' className='rack'>
        {featured !== undefined && <li>{lidOf(featured, true)}</li>}
        {others.map((lineUp) => (
          <li
            className={lineUp.id === 'trial' ? 'trial' : undefined}
            key={lineUp.id}
          >
            {lidOf(lineUp, false)}
          </li>
        ))}
        <li className='compose'>
          <ComposeLid />
        </li>
      </ul>
    </section>
  )
}
