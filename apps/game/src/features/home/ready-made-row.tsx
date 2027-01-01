import type React from 'react'

import { newTablePathFor } from '@/infrastructure/router/navigation'
import { PartyRack } from '@/presentation/components/party-rack'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { ComposeLid } from './compose-lid'

import './ready-made-row.sass'

/**
 * The line-ups the app ships: one press opens a table that plays them in a
 * row, already set. The empty box a host composes their own in closes the
 * rack, at every width: it is the path of someone who knows the shelf.
 */
export const ReadyMadeRow: React.FC = () => {
  const translate = useTranslate()

  return (
    <section aria-labelledby='ready-made-title' className='ready-made-row'>
      <h2 className='shelf-title' id='ready-made-title'>
        {translate('readyMade.heading')}
      </h2>
      <PartyRack
        aria-labelledby='ready-made-title'
        compose={<ComposeLid />}
        pressOf={({ id }) => ({
          href: newTablePathFor({ door: 'readyMade', readyMade: id })
        })}
      />
    </section>
  )
}
