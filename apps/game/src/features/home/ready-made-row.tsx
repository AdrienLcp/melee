import type React from 'react'

import type {
  ReadyMadeLineUp,
  ReadyMadeLineUpId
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
  lineUp.id === 'grandMix' ? <PawnCrowd /> : <PartyMotif id={lineUp.id} />

/**
 * Where each lid stands in the rack, first to last: the order it is read and
 * walked by Tab, which every width's mosaic follows. The line-up nobody has to
 * explain leads.
 */
const RACK_PLACES: Record<ReadyMadeLineUpId, number> = {
  bestOf: 4,
  calm: 8,
  family: 6,
  firstGame: 0,
  generalKnowledge: 7,
  grandMix: 1,
  international: 3,
  music: 5,
  quick: 2,
  trial: 9
}

/** The lids given a square two cells wide, their name set as large as it holds. */
const FEATURED: ReadonlySet<ReadyMadeLineUpId> = new Set(['firstGame', 'music'])

/**
 * The line-ups the app ships, each a lid in its own colour, laid as a mosaic
 * where a lid's shape is the one its drawing asks for: the crowd wide, the
 * globe and the bolt tall, the die and the record square. One press opens a
 * table that plays them in a row, already set. The empty box a host composes
 * their own in closes the rack, at every width: it is the path of someone who
 * knows the shelf.
 */
export const ReadyMadeRow: React.FC = () => {
  const translate = useTranslate()
  const lineUps = useOfferedReadyMadeLineUps().toSorted(
    (left, right) => RACK_PLACES[left.id] - RACK_PLACES[right.id]
  )

  return (
    <section aria-labelledby='ready-made-title' className='ready-made-row'>
      <h2 className='shelf-title' id='ready-made-title'>
        {translate('readyMade.heading')}
      </h2>
      <ul aria-labelledby='ready-made-title' className='rack'>
        {lineUps.map((lineUp) => (
          <li data-place={lineUp.id} key={lineUp.id}>
            <PartyLid
              caption={translate(`readyMade.lineUps.${lineUp.id}.caption`)}
              href={newTablePathFor({
                door: 'readyMade',
                readyMade: lineUp.id
              })}
              id={lineUp.id}
              isFeatured={FEATURED.has(lineUp.id)}
              name={translate(`readyMade.lineUps.${lineUp.id}.name`)}
              picture={pictureOf(lineUp)}
            />
          </li>
        ))}
        <li data-place='compose'>
          <ComposeLid />
        </li>
      </ul>
    </section>
  )
}
