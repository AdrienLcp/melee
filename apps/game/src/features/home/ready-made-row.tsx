import type React from 'react'

import {
  gamesOfLineUp,
  type ReadyMadeLineUp
} from '@melee/core/room/ready-made-line-ups'

import { newTablePathFor } from '@/infrastructure/router/navigation'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useOfferedReadyMadeLineUps } from '@/presentation/use-offered-ready-made-line-ups'

import { ComposeLid } from './compose-lid'
import { PartyLid } from './party-lid'
import { PartyMotif } from './party-motif'
import { PawnCrowd } from './pawn-crowd'

import './ready-made-row.sass'

const pictureOf = (lineUp: ReadyMadeLineUp): React.ReactNode =>
  lineUp.id === 'grandMix' ? (
    <PawnCrowd games={gamesOfLineUp(lineUp)} />
  ) : (
    <PartyMotif id={lineUp.id} />
  )

/**
 * The line-ups the app ships, each a lid in its own colour, laid as a bento:
 * the first a large square, the second a wide band beside it, the others small
 * under them. One press opens a table that plays them in a row, already set.
 */
export const ReadyMadeRow: React.FC = () => {
  const translate = useTranslate()
  const [featured, ...others] = useOfferedReadyMadeLineUps()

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
    <section
      aria-describedby='ready-made-hint'
      aria-labelledby='ready-made-title'
      className='ready-made-row'
    >
      <div className='shelf-heading'>
        <h2 className='shelf-title' id='ready-made-title'>
          {translate('readyMade.heading')}
        </h2>
        <p className='shelf-hint' id='ready-made-hint'>
          {translate('readyMade.hint')}
        </p>
      </div>
      <ul aria-labelledby='ready-made-title' className='rack'>
        {featured !== undefined && <li>{lidOf(featured, true)}</li>}
        <li className='compose'>
          <ComposeLid />
        </li>
        {others.map((lineUp) => (
          <li
            className={lineUp.id === 'trial' ? 'trial' : undefined}
            key={lineUp.id}
          >
            {lidOf(lineUp, false)}
          </li>
        ))}
      </ul>
    </section>
  )
}
