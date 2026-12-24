import type React from 'react'
import { Suspense, use, useEffect, useState } from 'react'
import { DialogTrigger, Button as ReactAriaButton } from 'react-aria-components'

import { lazyModule } from '@/infrastructure/lazy-module'
import { LabelTip } from '@/presentation/components/label-tip'
import { LeavesInPlace } from '@/presentation/components/leaves-in-place'
import { ChatIcon } from '@/presentation/components/shell-icons'
import { useLastShown } from '@/presentation/components/use-last-shown'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import type { ChatLeaflet } from './chat-leaflet'
import { useTableChat } from './table-chat'

const leafletModule = lazyModule(() => import('./chat-leaflet'))

const LoadedChatLeaflet: React.FC<React.ComponentProps<typeof ChatLeaflet>> = (
  props
) => {
  const leaflet = use(leafletModule.load())

  return <leaflet.ChatLeaflet {...props} />
}

/**
 * The corner's press to the table's chat, there while this screen's seat may
 * speak. What it opens lies over the screen, which an answer never leaves,
 * and closes itself once the table has the message.
 */
export const ChatDoor: React.FC = () => {
  const translate = useTranslate()
  const { chat, sentCount } = useTableChat()
  const shownChat = useLastShown(chat)
  // The count it was opened on: one message more and it is closed.
  const [openedAt, setOpenedAt] = useState<number | null>(null)
  const [hasOpened, setHasOpened] = useState(false)
  const isOffered = chat !== null
  const label = translate('chat.label')

  // A chat the round closed comes back shut, its draft kept.
  if (!isOffered && openedAt !== null) {
    setOpenedAt(null)
  }

  useEffect(() => {
    if (isOffered) {
      leafletModule.load().catch(() => undefined)
    }
  }, [isOffered])

  return (
    <DialogTrigger
      isOpen={isOffered && openedAt === sentCount}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          setOpenedAt(null)
          return
        }

        // Opened once its code is in hand, never on a suspended render.
        void leafletModule.load().then(
          () => {
            setHasOpened(true)
            setOpenedAt(sentCount)
          },
          () => undefined
        )
      }}
    >
      <LeavesInPlace value={isOffered ? label : null}>
        {(name) => (
          <LabelTip isShown label={name}>
            <ReactAriaButton aria-label={name} className='panel-door chat-door'>
              <ChatIcon />
            </ReactAriaButton>
          </LabelTip>
        )}
      </LeavesInPlace>

      {/* Mounted from the first open on, so a close still plays out. */}
      {shownChat !== null && hasOpened && (
        <Suspense fallback={null}>
          <LoadedChatLeaflet chat={shownChat} />
        </Suspense>
      )}
    </DialogTrigger>
  )
}
