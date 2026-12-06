import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import type { Locale } from '@melee/protocol/locale'

import {
  gamesOfLineUp,
  readyMadeLineUpsFor
} from '@melee/core/room/ready-made-line-ups'
import { gamesOfPlayedLineUp } from '@melee/core/room/recent-tables'

import {
  type CarriedEvening,
  useCarriedEvening
} from '@/features/evening-link/use-carried-evening'
import {
  homePathFor,
  hostArrivalState,
  type NewTable,
  paths,
  useNewTableParam,
  usePageNavigation
} from '@/infrastructure/router/navigation'
import { preloadPage } from '@/infrastructure/router/routes'
import { Button } from '@/presentation/components/button'
import { Loader } from '@/presentation/components/loader'
import { Main } from '@/presentation/components/main'
import { RefusalNote } from '@/presentation/components/refusal-note'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'

import { type TableOpening, useCreateRoom } from './use-create-room'

import './new-table-page.sass'

type ReadTable =
  | { status: 'read'; table: TableOpening }
  | { status: 'reading' }
  | { status: 'unreadable' }

const openingOf = ({
  carried,
  locale,
  table
}: {
  carried: CarriedEvening
  locale: Locale
  table: NewTable | null
}): ReadTable => {
  if (table === null) {
    return { status: 'unreadable' }
  }

  switch (table.door) {
    case 'game':
      return { status: 'read', table: { door: 'game', games: [table.game] } }
    case 'lobby':
      return { status: 'read', table: { door: 'lobby', games: table.games } }
    case 'readyMade': {
      const lineUp = readyMadeLineUpsFor(locale).find(
        (readyMade) => readyMade.id === table.readyMade
      )

      return lineUp === undefined
        ? { status: 'unreadable' }
        : {
            status: 'read',
            table: {
              arrival: hostArrivalState({ readyMade: lineUp.id }),
              door: 'readyMade',
              games: gamesOfLineUp(lineUp)
            }
          }
    }
    case 'lineUp':
      return carried.status === 'read'
        ? {
            status: 'read',
            table: {
              arrival: hostArrivalState({ evening: carried.evening }),
              door: 'lineUp',
              games: gamesOfPlayedLineUp(carried.evening)
            }
          }
        : carried
    default:
      return table satisfies never
  }
}

/**
 * Where every front door links to: it opens the table it was linked to as it
 * arrives, then gives its address to the console's, so a reload or a step back
 * reaches that table rather than opening another. A link no door writes goes
 * back to the home page.
 */
export const NewTablePage: React.FC = () => {
  const { locale } = useI18n()
  const translate = useTranslate()
  const navigate = usePageNavigation()
  const carried = useCarriedEvening()
  const read = openingOf({ carried, locale, table: useNewTableParam() })
  const { open, refusal } = useCreateRoom()
  const [attempt, setAttempt] = useState(0)
  const openedAttempt = useRef<number | null>(null)
  const isRefused = refusal !== null

  const onRead = useEffectEvent(() => {
    if (read.status === 'read') {
      void open(read.table)
    } else {
      void navigate(homePathFor(locale), { replace: true })
    }
  })

  useEffect(() => {
    preloadPage(paths.host)
  }, [])

  // Once per attempt, which StrictMode's second mount must not repeat: each
  // run is a table opened on the server.
  useEffect(() => {
    if (read.status === 'reading' || openedAttempt.current === attempt) {
      return
    }

    openedAttempt.current = attempt
    onRead()
  }, [attempt, read.status])

  return (
    <Main className='new-table-page'>
      <div className='loading fold' data-open={!isRefused || undefined}>
        <div>
          <Loader label={translate('home.opening')} />
        </div>
      </div>
      <RefusalNote message={refusal === null ? null : translate(refusal)} />
      <div
        className='retry fold'
        data-open={isRefused || undefined}
        inert={!isRefused}
      >
        <div>
          <Button
            onPress={() => {
              setAttempt((last) => last + 1)
            }}
          >
            {translate('home.retryOpening')}
          </Button>
        </div>
      </div>
    </Main>
  )
}
