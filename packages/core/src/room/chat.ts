import type { ChatContent, ChatSettings } from '@melee/protocol/chat'
import type { RoomPhase } from '@melee/protocol/room'

import { isRoundInPlay } from './room-phase'

/**
 * Whether a seat may send anything now. Between two rounds is the lobby, a
 * reveal and the final board: the countdown already belongs to the round.
 */
export const isChatOpen = ({
  chat,
  phase
}: {
  chat: ChatSettings
  phase: RoomPhase
}): boolean =>
  chat.allows !== 'nothing' &&
  (chat.opens === 'always' || !isRoundInPlay(phase))

/** Whether this message may be sent now, on the host's two settings. */
export const isChatAccepted = ({
  chat,
  content,
  phase
}: {
  chat: ChatSettings
  content: ChatContent
  phase: RoomPhase
}): boolean =>
  isChatOpen({ chat, phase }) &&
  (chat.allows === 'everything' || content.kind === 'emote')
