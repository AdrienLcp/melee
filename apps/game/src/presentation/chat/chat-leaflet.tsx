import { useMediaQuery } from '@adrienlcp/browser/react'
import type React from 'react'
import { Form, Button as ReactAriaButton } from 'react-aria-components'

import { CHAT_TEXT_MAX_LENGTH, chatEmotes } from '@melee/protocol/chat'

import { Button } from '@/presentation/components/button'
import { Leaflet } from '@/presentation/components/leaflet'
import { RefusalNote } from '@/presentation/components/refusal-note'
import { TextField } from '@/presentation/components/text-field'
import { useConnection } from '@/presentation/connection/connection-provider'
import { useTranslate } from '@/presentation/i18n/i18n-provider'
import { WIDE_SCREEN_QUERY } from '@/presentation/styles/wide-screen'

import { EMOTE_GLYPHS } from './emote-glyph'
import { type TableChat, useTableChat } from './table-chat'

import './chat-leaflet.sass'

type ChatLeafletProps = {
  /** What the seat may send, or could a moment ago while the leaflet closes. */
  chat: TableChat
}

/**
 * Eight emojis that go at a press, and a line to write where the host allows
 * words. On a phone the field waits to be touched: a keyboard rising by
 * itself would cover the emojis most come for.
 */
export const ChatLeaflet: React.FC<ChatLeafletProps> = ({ chat }) => {
  const translate = useTranslate()
  const connection = useConnection()
  const { draft, setDraft } = useTableChat()
  const isWide = useMediaQuery(WIDE_SCREEN_QUERY)
  const isLive = connection?.status === 'open'
  const text = draft.trim()

  return (
    <Leaflet
      aria-label={translate('chat.label')}
      className='chat-leaflet'
      placement='bottom end'
    >
      <div className='chat-composer'>
        <div className='chat-emotes'>
          {chatEmotes.map((emote) => (
            <ReactAriaButton
              aria-label={translate(`chat.emote.${emote}`)}
              className='chat-emote'
              isDisabled={!isLive}
              key={emote}
              onPress={() => {
                chat.send({ emote, kind: 'emote' })
              }}
            >
              <span aria-hidden='true'>{EMOTE_GLYPHS[emote]}</span>
            </ReactAriaButton>
          ))}
        </div>

        <div
          className='chat-words'
          data-open={chat.takesText || undefined}
          inert={!chat.takesText}
        >
          <Form
            onSubmit={(event) => {
              event.preventDefault()

              if (isLive && text.length > 0) {
                chat.send({ kind: 'text', text })
              }
            }}
          >
            <TextField
              autoComplete='off'
              autoFocus={isWide && chat.takesText}
              enterKeyHint='send'
              label={translate('chat.field')}
              maxLength={CHAT_TEXT_MAX_LENGTH}
              onChange={setDraft}
              value={draft}
            />
            <Button
              isDisabled={!isLive || text.length === 0}
              size='small'
              type='submit'
            >
              {translate('chat.send')}
            </Button>
          </Form>
        </div>

        <RefusalNote
          message={chat.isTooFast ? translate('error.chat_too_fast') : null}
        />
      </div>
    </Leaflet>
  )
}
