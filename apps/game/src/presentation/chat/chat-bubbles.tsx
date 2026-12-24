import type React from 'react'
import { useRef } from 'react'

import { Pawn } from '@/presentation/components/pawn'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { EMOTE_GLYPHS } from './emote-glyph'
import { useTableChat } from './table-chat'
import { useBubbleFlight } from './use-bubble-flight'

import './chat-bubbles.sass'

/**
 * What the table is saying, each message in a bubble over the seat that said
 * it wherever this screen draws that seat. The bubble names its seat all the
 * same: a crowd shares one case of the board, and a screen may show nobody.
 * No bubble takes a press from what it lies over.
 */
export const ChatBubbles: React.FC = () => {
  const translate = useTranslate()
  const { spoken } = useTableChat()
  const bubbles = useRef(new Map<number, HTMLElement>())

  useBubbleFlight({ bubbles, spoken })

  return (
    <div
      aria-label={translate('chat.label')}
      className='chat-bubbles'
      role='log'
    >
      {spoken.map(({ content, key, nickname, piece }) => (
        <div
          className='chat-bubble'
          key={key}
          ref={(element) => {
            if (element !== null) {
              bubbles.current.set(key, element)
            }

            return () => {
              bubbles.current.delete(key)
            }
          }}
        >
          <div className='chat-bubble-card' data-kind={content.kind}>
            <span className='who'>
              <Pawn colour={piece.colour} head={piece.head} />
              <span className='name'>{nickname}</span>
            </span>
            {content.kind === 'emote' ? (
              <span
                aria-label={translate(`chat.emote.${content.emote}`)}
                className='emote'
                role='img'
              >
                {EMOTE_GLYPHS[content.emote]}
              </span>
            ) : (
              <span className='words'>{content.text}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
