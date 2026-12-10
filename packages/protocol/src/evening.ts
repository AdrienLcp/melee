import { z } from 'zod'

import { decksSchema } from './deck'
import { gameKindSchema, gameSettingsSchema } from './game'
import {
  LINE_UP_MAX_ENTRIES,
  LINE_UP_NAME_MAX_LENGTH,
  roomSettingsSchema
} from './room'

/** The longest name an evening is kept or shared under, in characters. */
export const EVENING_NAME_MAX_LENGTH = LINE_UP_NAME_MAX_LENGTH

/**
 * The longest fragment `prepare_evening` hands back. An assistant re-types the
 * link out of the tool's text, and one wrong character makes the whole evening
 * unreadable: about a thousand characters for a full line-up, and about a
 * hundred more per quiz question.
 */
export const EVENING_LINK_MAX_CHARS = 8000

/**
 * How an evening runs from one round to the next, the console's _Flow_ tab:
 * who opens the next round, how long a reveal holds and the countdown. The
 * same games are run by their host at a party and by a whole table's ready at
 * home, so the evening a host names for the occasion carries it.
 */
export const eveningFlowSchema = roomSettingsSchema.pick({
  autoAdvanceMs: true,
  countdownMs: true,
  hostOpensNextRound: true
})

export type EveningFlow = z.infer<typeof eveningFlowSchema>

/**
 * An evening as it travels between machines — in a link, or handed over by an
 * assistant: each entry a game's whole settings, or only its kind to open on
 * that game's defaults. Strict, because whoever writes one is told what is
 * wrong; reading one back is the app's lenient `savedEveningSchema`.
 */
export const eveningSchema = z.object({
  /** The content the evening brings, by line-up entry — see `decksSchema`. */
  decks: decksSchema,
  /** How it runs, or `null` to run on whatever the host last left the room at. */
  flow: eveningFlowSchema.nullable().default(null),
  lineUp: z
    .array(z.union([gameSettingsSchema, gameKindSchema]))
    .min(1)
    .max(LINE_UP_MAX_ENTRIES),
  lineUpDeals: roomSettingsSchema.shape.lineUpDeals,
  lineUpModes: roomSettingsSchema.shape.lineUpModes,
  lineUpTours: roomSettingsSchema.shape.lineUpTours,
  name: z.string().trim().min(1).max(EVENING_NAME_MAX_LENGTH),
  roundCount: roomSettingsSchema.shape.roundCount,
  runningOrder: roomSettingsSchema.shape.runningOrder.default([])
})

export type Evening = z.infer<typeof eveningSchema>
