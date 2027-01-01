import type React from 'react'
import { Button, Link } from 'react-aria-components'

import type { ReadyMadeLineUpId } from '@melee/core/room/ready-made-line-ups'

import { ArrowIcon } from './icons'
import { PendingGlyph } from './pending-glyph'
import { TableOpener } from './table-ticket'

import './party-lid.sass'

/** What a press on a lid does: open a table on it, or put the table already open on it. */
export type PartyLidPress =
  | {
      /** The new-table page that opens a table on it. */
      href: string
    }
  | { isDisabled: boolean; onPress: () => void }

type PartyLidProps = {
  caption: string
  /** Which ready-made line-up it opens, which also picks its fill. */
  id: ReadyMadeLineUpId
  /** A lid two cells wide and tall: its name set as large as it holds. */
  isFeatured: boolean
  name: string
  /** What the lid shows past its words, in the corner the rack sizes it for. */
  picture: React.ReactNode
  press: PartyLidPress
}

/**
 * One ready-made line-up as a lid printed in its own colour: its name, a
 * caption, a square arrow in the lid's ink and a picture of what it plays.
 * From the home page a link to a table opened on it, so it opens in a new tab
 * as well; at a table, a button.
 */
export const PartyLid: React.FC<PartyLidProps> = ({
  caption,
  id,
  isFeatured,
  name,
  picture,
  press
}) => {
  const lid = {
    className: 'party-lid',
    'data-featured': isFeatured || undefined,
    'data-party': id
  }
  const face = (
    <>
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
    </>
  )

  if (!('href' in press)) {
    return (
      <Button {...lid} isDisabled={press.isDisabled} onPress={press.onPress}>
        {face}
      </Button>
    )
  }

  return (
    <TableOpener opener={`party-${id}`}>
      {(onPressStart) => (
        <Link {...lid} href={press.href} onPressStart={onPressStart}>
          {face}
        </Link>
      )}
    </TableOpener>
  )
}
