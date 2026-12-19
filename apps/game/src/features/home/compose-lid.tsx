import type React from 'react'
import { Link } from 'react-aria-components'

import { COMPOSE_PATH } from '@/infrastructure/router/navigation'
import { ArrowIcon, PlusIcon } from '@/presentation/components/icons'
import { PendingGlyph } from '@/presentation/components/pending-glyph'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './compose-lid.sass'

/** The games a pointer resting on the lid slides into its sockets. */
const SOCKETED = ['quiz', 'blindtest', 'petitbac', 'reflex'] as const

/**
 * The empty box among the ready-made lids: a host's own evening, composed on
 * a page of its own before any table opens. Its sockets fill as a pointer
 * rests on it, and a press grows it into the ticket.
 */
export const ComposeLid: React.FC = () => {
  const translate = useTranslate()

  return (
    <Link className='compose-lid' href={COMPOSE_PATH}>
      <span aria-hidden='true' className='sockets'>
        {SOCKETED.map((game, index) => (
          <span
            key={game}
            style={{ '--at': index, '--spine': `var(--spine-${game})` }}
          />
        ))}
      </span>
      <span aria-hidden='true' className='plus'>
        <PlusIcon />
      </span>
      <span className='name'>{translate('compose.lid.name')}</span>
      <span className='go'>
        {translate('compose.lid.caption')}
        <PendingGlyph>
          <ArrowIcon />
        </PendingGlyph>
      </span>
    </Link>
  )
}
