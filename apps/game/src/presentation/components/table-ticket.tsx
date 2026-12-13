import type React from 'react'
import { useEffect, useSyncExternalStore, ViewTransition } from 'react'

import { paths } from '@/infrastructure/router/navigation'
import { preloadPage } from '@/infrastructure/router/routes'

/**
 * Whatever opens a table — a ready-made lid, one of the host's line-ups, the
 * door under the shelf, a game's own — becomes the table's code ticket on the
 * console the page change lands on: the one pressed alone carries the name,
 * so a screen of thirty openers still names one piece.
 */
const TABLE_TICKET = 'table-ticket'

let pressedOpener: string | null = null

const listeners = new Set<() => void>()

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

const readPressedOpener = (): string | null => pressedOpener

/**
 * Named on the press's start, not its end: the link navigates on its end, and
 * the page being left must hold the name by then. A press started and never
 * finished — a phone's scroll — only names that opener until the next.
 */
const pressOpener = (opener: string): void => {
  pressedOpener = opener

  for (const listener of listeners) {
    listener()
  }
}

type TableOpenerProps = {
  children: (onPressStart: () => void) => React.ReactNode
  /** Tells this opener from every other one the page shows. */
  opener: string
}

/** Names its child the table's ticket once a press on it has started. */
export const TableOpener: React.FC<TableOpenerProps> = ({
  children,
  opener
}) => {
  const pressed = useSyncExternalStore(
    subscribe,
    readPressedOpener,
    readPressedOpener
  )

  // The router holds the page being left until the page opened has loaded,
  // and a press then answers nothing for as long as the console's chunk takes.
  useEffect(() => {
    preloadPage(paths.newTable)
  }, [])

  return (
    <ViewTransition
      default='none'
      name={pressed === opener ? TABLE_TICKET : undefined}
      share='travelling'
    >
      {children(() => {
        pressOpener(opener)
      })}
    </ViewTransition>
  )
}

/** The console's code ticket, where the opener pressed lands. */
export const TableTicket: React.FC<{ children: React.ReactNode }> = ({
  children
}) => (
  <ViewTransition default='none' name={TABLE_TICKET} share='travelling'>
    {children}
  </ViewTransition>
)
