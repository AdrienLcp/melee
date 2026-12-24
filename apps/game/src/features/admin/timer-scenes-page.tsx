import type React from 'react'

import { MUSIC_SCENES, THINKING_SCENES } from '@/helpers/timer-scene'
import { Main } from '@/presentation/components/main'
import {
  SOLO_DANCES,
  SoloDrawing,
  TimerSceneDrawing
} from '@/presentation/components/timer-show'
import { DocumentTitle } from '@/presentation/head/document-title'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './timer-scenes-page.sass'

/**
 * Every scene a round's clock may run under, side by side under the name the
 * code gives it, to choose which stay. It holds nothing private and asks no key.
 */
export const TimerScenesPage: React.FC = () => {
  const translate = useTranslate()

  return (
    <Main className='timer-scenes-page'>
      <DocumentTitle>{translate('admin.title')}</DocumentTitle>
      <ul>
        {[...MUSIC_SCENES, ...THINKING_SCENES].map((scene) => (
          <li key={scene}>
            <TimerSceneDrawing
              castAs={(part) => ({ colour: part + 1 })}
              scene={scene}
            />
            <code>{scene}</code>
          </li>
        ))}
      </ul>
      <ul className='solos'>
        {SOLO_DANCES.map((dance, index) => (
          <li key={dance}>
            <SoloDrawing dance={dance} piece={{ colour: index + 1 }} />
            <code>{dance}</code>
          </li>
        ))}
      </ul>
    </Main>
  )
}
