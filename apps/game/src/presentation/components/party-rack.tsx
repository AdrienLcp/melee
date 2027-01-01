import type React from 'react'

import type {
  ReadyMadeLineUp,
  ReadyMadeLineUpId
} from '@melee/core/room/ready-made-line-ups'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { useOfferedReadyMadeLineUps } from '@/presentation/use-offered-ready-made-line-ups'

import { PartyLid, type PartyLidPress } from './party-lid'
import { PartyMotif } from './party-motif'
import { PawnCrowd } from './pawn-crowd'

import './party-rack.sass'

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

type PartyRackProps = {
  /** The id of the heading that names the rack. */
  'aria-labelledby': string
  /** A last box after the ready-made lids. */
  compose?: React.ReactNode
  pressOf: (lineUp: ReadyMadeLineUp) => PartyLidPress
}

/**
 * The line-ups the app ships, each a lid in its own colour, laid as a mosaic
 * where a lid's shape is the one its drawing asks for: the crowd wide, the
 * globe and the bolt tall, the die and the record square. The home page opens
 * a table from one; the console's games tab puts its own table on it.
 */
export const PartyRack: React.FC<PartyRackProps> = ({
  'aria-labelledby': labelledBy,
  compose,
  pressOf
}) => {
  const translate = useTranslate()
  const lineUps = useOfferedReadyMadeLineUps().toSorted(
    (left, right) => RACK_PLACES[left.id] - RACK_PLACES[right.id]
  )

  return (
    <div className='party-rack'>
      <ul aria-labelledby={labelledBy} className='rack'>
        {lineUps.map((lineUp) => (
          <li data-place={lineUp.id} key={lineUp.id}>
            <PartyLid
              caption={translate(`readyMade.lineUps.${lineUp.id}.caption`)}
              id={lineUp.id}
              isFeatured={FEATURED.has(lineUp.id)}
              name={translate(`readyMade.lineUps.${lineUp.id}.name`)}
              picture={pictureOf(lineUp)}
              press={pressOf(lineUp)}
            />
          </li>
        ))}
        {compose !== undefined && <li data-place='compose'>{compose}</li>}
      </ul>
    </div>
  )
}
