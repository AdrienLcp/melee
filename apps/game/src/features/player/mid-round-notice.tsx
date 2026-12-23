import type React from 'react'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './mid-round-notice.sass'

/** Why a seat that arrived mid-round has nothing to press, and when it will. */
export const MidRoundNotice: React.FC = () => {
  const translate = useTranslate()

  return (
    <p className='mid-round-notice' role='status'>
      {translate('player.midRound')}
    </p>
  )
}
