import { createSafeContext } from '@adrienlcp/react'
import type React from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { ChatContent } from '@melee/protocol/chat'
import type { ClientMessage } from '@melee/protocol/client-message'
import type { PlayerId } from '@melee/protocol/identifiers'
import type {
  PublicPlayer,
  RoomPhase,
  RoomSettings
} from '@melee/protocol/room'
import type { RoomChatMessage } from '@melee/protocol/server-message'
import type { PawnPiece, Team } from '@melee/protocol/team'

import { pawnPieceOf } from '@melee/core/board/pawn-piece'
import { isChatOpen } from '@melee/core/room/chat'

/** What this screen's seat may send to the table now. */
export type TableChat = {
  /** The last message came too soon after the one before. */
  isTooFast: boolean
  send: (content: ChatContent) => void
  /** Whether it may write, or send emojis alone. */
  takesText: boolean
}

/** One message as the bubble that says it is drawn, named as it landed. */
export type SpokenMessage = {
  content: ChatContent
  key: number
  nickname: string
  piece: PawnPiece
  playerId: PlayerId
}

type Table = {
  players: readonly PublicPlayer[]
  teams: readonly Team[]
  youId: PlayerId | null
}

/** Stable, so a page that only feeds the chat is not drawn again by a message. */
type ChatVoice = {
  forget: (key: number) => void
  offer: (chat: TableChat | null) => void
  say: (message: RoomChatMessage) => void
  sitAt: (table: Table) => void
}

type ChatState = {
  chat: TableChat | null
  /** What is being written, kept when the chat closes and never sent by itself. */
  draft: string
  /** How many messages of this seat the table has shown. */
  sentCount: number
  setDraft: (draft: string) => void
  spoken: readonly SpokenMessage[]
}

const [ChatVoiceContext, useVoice] =
  createSafeContext<ChatVoice>('TableChatProvider')
const [ChatStateContext, useChatState] =
  createSafeContext<ChatState>('TableChatProvider')

const NOBODY_SEATED: Table = { players: [], teams: [], youId: null }

export const useChatVoice = useVoice
export const useTableChat = useChatState

/**
 * The table's chat, held by the shell: the page of a room feeds it what is
 * said and what its seat may send, the corner writes, and the bubbles are
 * drawn above whatever page is up. Nothing said is kept past its bubble.
 */
export const TableChatProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [chat, setChat] = useState<TableChat | null>(null)
  const [draft, setDraft] = useState('')
  const [sentCount, setSentCount] = useState(0)
  const [spoken, setSpoken] = useState<readonly SpokenMessage[]>([])
  const table = useRef<Table>(NOBODY_SEATED)
  const nextKey = useRef(0)

  const [voice] = useState<ChatVoice>(() => ({
    forget: (key) => {
      setSpoken((current) => current.filter((message) => message.key !== key))
    },
    offer: setChat,
    say: ({ content, playerId }) => {
      const { players, teams, youId } = table.current
      const player = players.find((seated) => seated.id === playerId)

      if (player === undefined) {
        return
      }

      nextKey.current += 1
      const message = {
        content,
        key: nextKey.current,
        nickname: player.nickname,
        piece: pawnPieceOf({ player, teams }),
        playerId
      }
      setSpoken((current) => [...current, message])

      if (playerId === youId) {
        setSentCount((count) => count + 1)

        if (content.kind === 'text') {
          setDraft('')
        }
      }
    },
    sitAt: (next) => {
      table.current = next

      if (next === NOBODY_SEATED) {
        setChat(null)
        setDraft('')
        setSpoken([])
      }
    }
  }))

  return (
    <ChatVoiceContext value={voice}>
      <ChatStateContext value={{ chat, draft, sentCount, setDraft, spoken }}>
        {children}
      </ChatStateContext>
    </ChatVoiceContext>
  )
}

/**
 * Tells the shell who sits at this page's table, and offers its seat the chat
 * while the host's settings and the phase let it speak.
 */
export const useOfferChat = ({
  connection,
  view,
  youId
}: {
  /** `null` on a screen that never sends anything: the wall. */
  connection: {
    clearError: () => void
    isChattingTooFast: boolean
    send: (message: ClientMessage) => boolean
  } | null
  view: {
    phase: RoomPhase
    players: readonly PublicPlayer[]
    settings: RoomSettings
    teams: readonly Team[]
  } | null
  /** The seat this screen holds. */
  youId: PlayerId | null
}): void => {
  const { offer, sitAt } = useVoice()
  const players = view?.players
  const teams = view?.teams
  const isOpen =
    connection !== null &&
    youId !== null &&
    view !== null &&
    isChatOpen({ chat: view.settings.chat, phase: view.phase })
  const takesText = view?.settings.chat.allows === 'everything'
  const isTooFast = connection?.isChattingTooFast ?? false
  const clearError = connection?.clearError
  const write = connection?.send

  useEffect(() => {
    if (players !== undefined && teams !== undefined) {
      sitAt({ players, teams, youId })
    }
  }, [players, sitAt, teams, youId])

  const send = useCallback(
    (content: ChatContent) => {
      clearError?.()
      write?.({ content, type: 'player.chat' })
    },
    [clearError, write]
  )

  useEffect(() => {
    offer(isOpen ? { isTooFast, send, takesText } : null)
  }, [isOpen, isTooFast, offer, send, takesText])

  useEffect(
    () => () => {
      sitAt(NOBODY_SEATED)
    },
    [sitAt]
  )
}
