import { createSafeContext } from '@adrienlcp/react'
import type React from 'react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import type { ProtocolErrorMessage } from '@melee/protocol/server-message'

import type { ClockEstimate } from '@melee/core/time/clock-sync'

import type { SocketStatus } from '@/infrastructure/messaging/use-room-socket'

export type ScreenConnection = {
  clock: ClockEstimate | null
  /** How many times this screen's socket has opened, counting every reconnection a blink hides from `status`. */
  openings: number
  /** The server's last refusal to this screen, `null` before any and once a socket opens again. */
  refusal: ProtocolErrorMessage | null
  status: SocketStatus
}

type ConnectionChannel = {
  connection: ScreenConnection | null
  report: (connection: ScreenConnection | null) => void
}

const [ConnectionContext, useChannel, useOptionalChannel] =
  createSafeContext<ConnectionChannel>('ConnectionProvider')

/**
 * The socket belongs to a screen, and the chrome that displays its state
 * belongs to the shell above it — so the state travels up rather than the menu
 * travelling down into three pages that would each mount their own.
 */
export const ConnectionProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [connection, setConnection] = useState<ScreenConnection | null>(null)

  return (
    <ConnectionContext value={{ connection, report: setConnection }}>
      {children}
    </ConnectionContext>
  )
}

/** `null` on a screen that holds no socket — the home page, a bad room code. */
export const useConnection = (): ScreenConnection | null =>
  useChannel().connection

export const useReportConnection = ({
  clock,
  openings,
  refusal,
  status
}: ScreenConnection) => {
  const { report } = useChannel()

  useEffect(() => {
    report({ clock, openings, refusal, status })

    return () => {
      report(null)
    }
  }, [clock, openings, refusal, report, status])
}

/** `0` on a screen that holds no socket. A change means a socket opened again, and what it was sent into the last one may never have arrived. */
export const useSocketOpenings = (): number =>
  useOptionalChannel()?.connection?.openings ?? 0

/** Runs `onReopened` each time this screen's socket opens again, never on the opening it mounted under. */
export const useOnSocketReopened = (onReopened: () => void): void => {
  const openings = useSocketOpenings()
  const seenOpenings = useRef(openings)
  const run = useEffectEvent(onReopened)

  useEffect(() => {
    if (openings !== seenOpenings.current) {
      seenOpenings.current = openings
      run()
    }
  }, [openings])
}

/** The server's last refusal to this screen: a new one is a new object, even under the same code. */
export const useLastRefusal = (): ProtocolErrorMessage | null =>
  useOptionalChannel()?.connection?.refusal ?? null

/**
 * Whether this screen's socket is down and on its way back. A press then goes
 * nowhere — `send` drops it with no queue — so the page's controls stand down
 * rather than look broken. A refusal is not reconnecting: it is final, and
 * the screen it draws carries its own way out.
 */
export const useIsReconnecting = (): boolean => {
  const status = useOptionalChannel()?.connection?.status

  return status === 'connecting' || status === 'closed'
}
