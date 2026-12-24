import { describe, expect, it } from 'vite-plus/test'

import {
  type ChatContent,
  chatAllowances,
  chatContentSchema,
  chatMoments
} from '@melee/protocol/chat'
import type { RoomPhase } from '@melee/protocol/room'

import { isChatAccepted } from './chat'

const TEXT: ChatContent = { kind: 'text', text: 'Well played' }
const EMOTE: ChatContent = { emote: 'clap', kind: 'emote' }
const OUTSIDE_A_ROUND: RoomPhase[] = ['lobby', 'revealed', 'finished']
const DURING_A_ROUND: RoomPhase[] = ['countdown', 'playing', 'buzzed']

describe('what the host lets the table send', () => {
  it.each(
    chatAllowances.flatMap((allows) =>
      chatMoments.map((opens) => ({ allows, opens }))
    )
  )('[chat] holds $allows, $opens in every phase', (chat) => {
    for (const phase of [...OUTSIDE_A_ROUND, ...DURING_A_ROUND]) {
      const isTheMoment =
        chat.opens === 'always' || OUTSIDE_A_ROUND.includes(phase)

      expect(isChatAccepted({ chat, content: TEXT, phase })).toBe(
        isTheMoment && chat.allows === 'everything'
      )
      expect(isChatAccepted({ chat, content: EMOTE, phase })).toBe(
        isTheMoment && chat.allows !== 'nothing'
      )
    }
  })

  it('[chat] keeps a message to one line and refuses an empty or a long one', () => {
    const read = (text: string) =>
      chatContentSchema.safeParse({ kind: 'text', text })

    expect(read('  well \n\n played ').data).toEqual({
      kind: 'text',
      text: 'well played'
    })
    expect(read(' \n ').success).toBe(false)
    expect(read('a'.repeat(61)).success).toBe(false)
  })
})
