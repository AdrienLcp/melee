import type React from 'react'
import { useLayoutEffect } from 'react'

import { JoinWithCode } from '@/features/join/join-with-code'
import { markReturningVisit } from '@/infrastructure/storage/stored-shelf-marks'
import { JoinCard } from '@/presentation/components/join-card'
import { Main } from '@/presentation/components/main'
import { PAGE_HEADS } from '@/presentation/head/document-head'
import { DocumentTitle } from '@/presentation/head/document-title'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'

import { GameShelf } from './game-shelf'
import { HostDoor } from './host-door'
import { OpenTableDoor } from './open-table-door'
import { OwnLineUps } from './own-line-ups'
import { ReadyMadeRow } from './ready-made-row'
import { ResumeTable } from './resume-table'
import { useShelfTicks } from './use-shelf-ticks'

import './home-page.sass'

/**
 * The product's front door, and the one screen that belongs to no game. Its
 * first screen is the fork and nothing else: the wordmark, then two doors —
 * the host's, which opens a table ready to play, and the player's, the code
 * box for whoever was told four characters. A first visit reads one line
 * saying what the product is and finds the doors as two panels filling the
 * screen; a device that has been at a table is shown neither the line nor the
 * panels, only the two presses (`data-returning`, `stored-shelf-marks.ts`).
 * Under them, rows of line-ups a press opens a table on — the host's own, then
 * the ones the app ships — and the shelf, where a spine ticks a game for the
 * door at its foot and its end links to the game's own page, its rules. The
 * screens a room may add are in the menu.
 *
 * Two doors open a table, and each says what it opens: the one at the top a
 * line-up already set, the one under the shelf the games ticked above it,
 * counted on its press.
 */
export const HomePage: React.FC = () => {
  const { locale } = useI18n()
  const translate = useTranslate()
  const ticks = useShelfTicks()

  // A device that sat down since the document loaded comes back to this page
  // without a new document, so without the script that marks it.
  useLayoutEffect(markReturningVisit, [])

  return (
    <Main className='home-page'>
      <DocumentTitle>{PAGE_HEADS[locale].home.title}</DocumentTitle>

      <div className='first-screen'>
        <header className='masthead'>
          <h1 className='wordmark'>
            {translate('home.title')}
            <span aria-hidden='true' className='dot'>
              .
            </span>
          </h1>
          <div className='first-words'>
            <p className='statement'>{translate('home.statement')}</p>
            <p className='promise'>{translate('home.promise')}</p>
          </div>
          <ResumeTable />
        </header>
        <div className='doors'>
          <OpenTableDoor />
          <JoinCard>
            <div className='join-box'>
              <JoinWithCode />
            </div>
          </JoinCard>
        </div>
      </div>

      <div className='line-up-rows'>
        <OwnLineUps />
        <ReadyMadeRow />
      </div>

      <GameShelf door={<HostDoor ticked={ticks.ticked} />} ticks={ticks} />
    </Main>
  )
}
