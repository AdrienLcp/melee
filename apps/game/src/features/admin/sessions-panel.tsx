import type React from 'react'
import { useEffect, useEffectEvent, useState } from 'react'
import { flushSync } from 'react-dom'

import type { AdminTableDetail } from '@melee/protocol/admin'

import type { PlayedTable } from '@melee/core/ledger/tables'

import { fetchAdminTable } from '@/infrastructure/api/melee-api'
import { replaceScreen } from '@/infrastructure/browser'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import type { consoleNumbersOf } from './admin-sessions'
import { LiveRoomsView } from './live-rooms-view'
import { RoundSheet } from './round-sheet'
import { SessionsView } from './sessions-view'
import { TableSheet } from './table-sheet'

/** The list, a table or one of its rounds, with what was read of the table. */
type Drawn = {
  /** `null` for the list, and when the server was out of reach. */
  detail: AdminTableDetail | null
  roundId: string | null
  tableId: string | null
}

/**
 * The sessions, a table they open, and a round that table opens, as the
 * address names them. A sheet waits for its detail behind the screen being
 * left rather than opening without it: the settings stand above the rounds,
 * and would push them down as they land.
 */
export const SessionsPanel: React.FC<{
  /** The key the server accepted. */
  adminKey: string
  consoleNumbers: ReturnType<typeof consoleNumbersOf>
  /** Opens the list, a table or a round, by its address. */
  onOpen: (to: { roundId: string | null; tableId: string | null }) => void
  /** Called once the server stops accepting the key. */
  onRefused: () => void
  roundId: string | null
  tableId: string | null
  /** The period's tables, `null` until they are first read. */
  tables: readonly PlayedTable[] | null
  /** What stands in for the sessions before that. */
  waiting: React.ReactNode
}> = ({
  adminKey,
  consoleNumbers,
  onOpen,
  onRefused,
  roundId,
  tableId,
  tables,
  waiting
}) => {
  const translate = useTranslate()
  const [drawn, setDrawn] = useState<Drawn | null>(
    tableId === null ? { detail: null, roundId: null, tableId: null } : null
  )
  const [attempt, setAttempt] = useState(0)
  const drawnNow = useEffectEvent(() => drawn)

  useEffect(() => {
    const controller = new AbortController()
    const before = drawnNow()
    const kept = before?.tableId === tableId ? before.detail : null

    if (
      before?.tableId === tableId &&
      before.roundId === roundId &&
      (tableId === null || kept !== null)
    ) {
      return
    }

    const read = async () => {
      if (tableId === null || kept !== null) return kept

      const detail = await fetchAdminTable({
        adminKey,
        id: tableId,
        signal: controller.signal
      })

      return detail.status === 'success' ? detail.data : null
    }

    void read().then((detail) => {
      if (controller.signal.aborted) return

      replaceScreen(() => {
        flushSync(() => {
          setDrawn({ detail, roundId, tableId })
        })
      })
    })

    return () => {
      controller.abort()
    }
  }, [adminKey, attempt, roundId, tableId])

  if (drawn === null || (drawn.tableId !== null && tables === null)) {
    return waiting
  }

  const table = tables?.find((each) => each.tableId === drawn.tableId)
  const backToSessions = () => {
    onOpen({ roundId: null, tableId: null })
  }
  const openRound = (next: string) => {
    onOpen({ roundId: next, tableId: drawn.tableId })
  }
  const retry = () => {
    setAttempt((count) => count + 1)
  }

  if (table === undefined) {
    return (
      <>
        <section className='admin-sheet'>
          <header className='sheet-head'>
            <h2>{translate('admin.live.title')}</h2>
          </header>
          <LiveRoomsView
            adminKey={adminKey}
            consoleNumbers={consoleNumbers}
            onRefused={onRefused}
          />
        </section>
        {tables === null ? (
          waiting
        ) : (
          <SessionsView
            onOpenTable={(next) => {
              onOpen({ roundId: null, tableId: next })
            }}
            tables={tables}
          />
        )}
      </>
    )
  }

  return drawn.roundId === null ? (
    <TableSheet
      consoleNumber={
        table.console === null
          ? undefined
          : consoleNumbers.get(table.console.id)
      }
      detail={drawn.detail}
      onBack={backToSessions}
      onOpenRound={openRound}
      onRetry={retry}
      table={table}
    />
  ) : (
    <RoundSheet
      detail={drawn.detail}
      onBack={() => {
        onOpen({ roundId: null, tableId: drawn.tableId })
      }}
      onBackToSessions={backToSessions}
      onOpenRound={openRound}
      onRetry={retry}
      roundId={drawn.roundId}
      table={table}
      tables={tables ?? []}
    />
  )
}
