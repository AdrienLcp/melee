import { z } from 'zod'

/**
 * What a seat may send: words and emojis, emojis alone, or nothing at all,
 * which is what turns the chat off.
 */
export const chatAllowances = ['everything', 'emotes', 'nothing'] as const

/** When it may: outside a round, or through one too, answers whispered included. */
export const chatMoments = ['betweenRounds', 'always'] as const

export const chatSettingsSchema = z.object({
  allows: z.enum(chatAllowances),
  opens: z.enum(chatMoments)
})

export const DEFAULT_CHAT_SETTINGS: ChatSettings = {
  allows: 'everything',
  opens: 'betweenRounds'
}

/** Short enough for a bubble over a pawn to be read before it goes. */
export const CHAT_TEXT_MAX_LENGTH = 60

/**
 * The emojis a seat may send, by name: a room held to them has no text to
 * read, so nothing has to decide what counts as an emoji.
 */
export const chatEmotes = [
  'laugh',
  'clap',
  'fire',
  'scream',
  'cry',
  'think',
  'cool',
  'heart'
] as const

export const chatEmoteSchema = z.enum(chatEmotes)

export const chatContentSchema = z.discriminatedUnion('kind', [
  z.object({ emote: chatEmoteSchema, kind: z.literal('emote') }),
  z.object({
    kind: z.literal('text'),
    text: z
      .string()
      .transform((text) => text.replaceAll(/\s+/g, ' ').trim())
      .pipe(z.string().min(1).max(CHAT_TEXT_MAX_LENGTH))
  })
])

/** How long a seat waits between two messages. */
export const CHAT_COOLDOWN_MS = 2_000

export type ChatAllowance = (typeof chatAllowances)[number]
export type ChatMoment = (typeof chatMoments)[number]
export type ChatSettings = z.infer<typeof chatSettingsSchema>
export type ChatEmote = z.infer<typeof chatEmoteSchema>
export type ChatContent = z.infer<typeof chatContentSchema>
