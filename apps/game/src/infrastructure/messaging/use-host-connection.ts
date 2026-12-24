import { decodeMessage } from '@melee/protocol/codec'
import type { RoomCode } from '@melee/protocol/identifiers'
import type { HostRoomView } from '@melee/protocol/room'
import {
  hostServerMessageSchema,
  type RoomChatMessage
} from '@melee/protocol/server-message'

import { consoleStageLanding } from '@/helpers/stage-replacement'
import { noteFrame, noteRoomView } from '@/infrastructure/diagnostics'
import { reloadOnUnreadableView } from '@/infrastructure/stale-build'

import { useForgetErrorOnPhaseChange } from './use-forget-error-on-phase-change'
import { type RoomSocket, useRoomSocket } from './use-room-socket'
import { useRoomView } from './use-room-view'

export type HostConnection = RoomSocket & {
  view: HostRoomView | null
}

/**
 * A nickname takes a seat as well as the room, and so does asking a guest's:
 * the same socket carries both, which is what lets the server withhold the
 * answer from a host who is playing. It is part of the connection rather than
 * a later message because the seat has to survive a reconnect the same way a
 * player's does.
 */
export const useHostConnection = ({
  fadeOffTheStage,
  isLeaving,
  nickname,
  onChat,
  roomCode,
  takesGuestSeat
}: {
  /** Lays a still copy of the stage as drawn over the one a snapshot brings, where swapping it would hold a seat's press. */
  fadeOffTheStage: (change: {
    from: HostRoomView | null
    to: HostRoomView
  }) => void
  /** The console is on its way home after closing its room. */
  isLeaving: boolean
  nickname: string | null
  /** A seat saying something to the table, this screen's own included. */
  onChat: (message: RoomChatMessage) => void
  roomCode: RoomCode
  /** The console asked a seat under no name. */
  takesGuestSeat: boolean
}): HostConnection => {
  const [view, receiveView] = useRoomView<HostRoomView>({
    fadeOffWhatIsDrawn: fadeOffTheStage,
    landingOf: consoleStageLanding
  })

  // No `useCallback`: `useRoomSocket` holds this in an Effect Event, so its
  // identity is nothing the socket reads.
  const onFrame = (raw: string): void => {
    const decoded = decodeMessage(hostServerMessageSchema, raw)

    if (decoded.status === 'failure') {
      reloadOnUnreadableView(raw)

      return
    }

    noteFrame({ direction: 'in', type: decoded.message.type })

    if (decoded.message.type === 'room.chat') {
      onChat(decoded.message)

      return
    }

    if ('view' in decoded.message) {
      const { view } = decoded.message

      noteRoomView({
        game: view.settings.game?.kind ?? null,
        isSeated: view.youId !== null,
        isSpeaker: !view.walls.some((wall) => wall.isSpeaker),
        phase: view.phase,
        role: 'host',
        roomCode,
        roundContentKind: view.round?.content.kind ?? null,
        roundIndex: view.round?.index ?? null,
        settings: view.settings,
        view
      })
      receiveView(view)
    }
  }

  const socket = useRoomSocket({
    enabled: true,
    isLeaving,
    nickname,
    onFrame,
    phase: view?.phase ?? null,
    role: 'host',
    roomCode,
    takesGuestSeat
  })

  useForgetErrorOnPhaseChange({ clearError: socket.clearError, view })

  return { ...socket, view }
}
