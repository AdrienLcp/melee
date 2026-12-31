import type React from 'react'
import { Link } from 'react-aria-components'

import type { ReadyMadeLineUpId } from '@melee/core/room/ready-made-line-ups'

import { ArrowIcon } from '@/presentation/components/icons'
import { PendingGlyph } from '@/presentation/components/pending-glyph'
import { TableOpener } from '@/presentation/components/table-ticket'

import './party-lid.sass'

type PartyLidProps = {
  caption: string
  /** Which ready-made line-up it opens, which also picks its fill. */
  id: ReadyMadeLineUpId
  /** A lid two cells wide and tall: its name set as large as it holds. */
  isFeatured: boolean
  name: string
  /** The new-table page that opens a table on it. */
  href: string
  /** What the lid shows past its words, in the corner the rack sizes it for. */
  picture: React.ReactNode
}

/**
 * One ready-made line-up as a lid printed in its own colour: its name, a
 * caption, a square arrow in the lid's ink and a picture of what it plays.
 * A link to a table opened on it, so it opens in a new tab as well.
 */
export const PartyLid: React.FC<PartyLidProps> = ({
  caption,
  href,
  id,
  isFeatured,
  name,
  picture
}) => (
  <TableOpener opener={`party-${id}`}>
    {(onPressStart) => (
      <Link
        className='party-lid'
        data-featured={isFeatured || undefined}
        data-party={id}
        href={href}
        onPressStart={onPressStart}
      >
        <span className='words'>
          <span className='name'>{name}</span>
          <span className='caption'>{caption}</span>
        </span>
        <span aria-hidden='true' className='go'>
          <PendingGlyph>
            <ArrowIcon />
          </PendingGlyph>
        </span>
        <span className='crop'>
          <span className='picture'>{picture}</span>
        </span>
      </Link>
    )}
  </TableOpener>
)
