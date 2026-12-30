import type React from 'react'
import { Link } from 'react-aria-components'

import { COMPOSE_PATH } from '@/infrastructure/router/navigation'
import { ArrowIcon, PlusIcon } from '@/presentation/components/icons'
import { PendingGlyph } from '@/presentation/components/pending-glyph'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './compose-lid.sass'

/**
 * The empty box among the ready-made lids: a host's own evening, composed on
 * a page of its own before any table opens. A press grows it into the ticket.
 */
export const ComposeLid: React.FC = () => {
  const translate = useTranslate()

  return (
    <Link className='compose-lid' href={COMPOSE_PATH}>
      <span className='name'>{translate('compose.lid.name')}</span>
      <span className='caption'>{translate('compose.lid.caption')}</span>
      <span aria-hidden='true' className='go'>
        <PendingGlyph>
          <ArrowIcon />
        </PendingGlyph>
      </span>
      <span aria-hidden='true' className='plus'>
        <PlusIcon />
      </span>
    </Link>
  )
}
