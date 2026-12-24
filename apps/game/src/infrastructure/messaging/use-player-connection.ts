import { decodeMessage } from '@melee/protocol/codec'
import type { RoomCode } from '@melee/protocol/identifiers'
import type { PlayerRoomView } from '@melee/protocol/room'
import {
  playerServerMessageSchema,
  type RoomChatMessage
} from '@melee/protocol/server-message'

import { playerScreenLanding } from '@/helpers/player-screen-swap'
import { noteFrame, noteRoomView } from '@/infrastructure/diagnostics'
import { reloadOnUnreadableView } from '@/infrastructure/stale-build'

import { useForgetErrorOnPhaseChange } from './use-forget-error-on-phase-change'
import { type RoomSocket, useRoomSocket } from './use-room-socket'
import { useRoomView } from './use-room-view'

export type PlayerConnection = RoomSocket & {
  view: PlayerRoomView | null
}

/**
 * Opens on arrival, named or not: a `hello` under no name is seated as the
 * table's next guest, so a code that resolves nowhere is answered before
 * anything is asked of the screen.
 */
export const usePlayerConnection = ({
  fadeOffTheCountdown,
  isLeaving,
  nickname,
  onChat,
  roomCode,
  takesBackAwaySeat
}: {
  /** Lays a still copy of the countdown as drawn over the round it counts in, whose first press a swap would hold. */
  fadeOffTheCountdown: () => void
  /**
   * The seat was just given up and the page is on its way home: the room's
   * answer, a table without that seat, is not drawn under the page leaving.
   */
  isLeaving: boolean
  /** The name the hello asks a seat under, `null` for a guest's. */
  nickname: string | null
  /** A seat saying something to the table, this screen's own included. */
  onChat: (message: RoomChatMessage) => void
  roomCode: RoomCode
  /** The player said the away seat holding `nickname` is theirs. */
  takesBackAwaySeat: boolean
}): PlayerConnection => {
  const [view, receiveView] = useRoomView<PlayerRoomView>({
    fadeOffWhatIsDrawn: fadeOffTheCountdown,
    landingOf: playerScreenLanding
  })

  // No `useCallback`: `useRoomSocket` holds this in an Effect Event, so its
  // identity is nothing the socket reads.
  const onFrame = (raw: string): void => {
    if (isLeaving) {
      return
    }

    const decoded = decodeMessage(playerServerMessageSchema, raw)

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
        isSeated: false,
        isSpeaker: false,
        phase: view.phase,
        role: 'player',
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
    role: 'player',
    roomCode,
    takesBackAwaySeat
  })

  useForgetErrorOnPhaseChange({ clearError: socket.clearError, view })

  return { ...socket, view }
}
