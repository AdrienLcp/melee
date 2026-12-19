import type React from 'react'
import { Link } from 'react-aria-components'

import type { ReadyMadeLineUpId } from '@melee/core/room/ready-made-line-ups'

import { ArrowIcon } from '@/presentation/components/icons'
import { PendingGlyph } from '@/presentation/components/pending-glyph'
import { TableOpener } from '@/presentation/components/table-ticket'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './party-lid.sass'

type PartyLidProps = {
  caption: string
  /** Which ready-made line-up it opens, which also picks its fill. */
  id: ReadyMadeLineUpId
  /** The lid set apart over the others: its name set large, its picture beside its words. */
  isFeatured: boolean
  name: string
  /** The new-table page that opens a table on it. */
  href: string
  /** What the lid shows past its words, drawn in the lid's own colours. */
  picture: React.ReactNode
}

/**
 * One ready-made line-up as a lid printed in its own colour: its name, a
 * caption, an _Open →_ pill in the lid's ink and a picture of what it plays.
 * A link to a table opened on it, so it opens in a new tab as well.
 */
export const PartyLid: React.FC<PartyLidProps> = ({
  caption,
  href,
  id,
  isFeatured,
  name,
  picture
}) => {
  const translate = useTranslate()

  return (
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
            <span className='go'>
              {translate('readyMade.open')}
              <PendingGlyph>
                <ArrowIcon />
              </PendingGlyph>
            </span>
          </span>
          {picture}
        </Link>
      )}
    </TableOpener>
  )
}
