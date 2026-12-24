import type React from 'react'
import { Suspense, use } from 'react'

import { lazyModule } from '@/infrastructure/lazy-module'

import { useTableChat } from './table-chat'

const chatBubblesModule = lazyModule(() => import('./chat-bubbles'))

const LoadedChatBubbles: React.FC = () => {
  const { ChatBubbles } = use(chatBubblesModule.load())

  return <ChatBubbles />
}

/**
 * The bubbles behind their own chunk, fetched when somebody first speaks:
 * most pages of the shell belong to no table.
 */
export const LazyChatBubbles: React.FC = () => {
  const { spoken } = useTableChat()

  if (spoken.length === 0) {
    return null
  }

  return (
    <Suspense fallback={null}>
      <LoadedChatBubbles />
    </Suspense>
  )
}
