import { z } from 'zod'

import { localizedSchema } from './locale'

/** What an event is about, which a host may narrow an evening to. */
export const timelineThemes = [
  'history',
  'film',
  'culture',
  'science',
  'tech',
  'music',
  'sport'
] as const

export const timelineThemeSchema = z.enum(timelineThemes)

export type TimelineTheme = z.infer<typeof timelineThemeSchema>

/**
 * The stretches of time a host may narrow an evening to, cut where the bank
 * thickens: thirty-seven events before 1800, eighty-five to 1949, a hundred
 * and twenty-two to the turn of the century and sixty-two since.
 */
export const timelineEras = [
  'before1800',
  'from1800',
  'from1950',
  'since2000'
] as const

export const timelineEraSchema = z.enum(timelineEras)

export type TimelineEra = z.infer<typeof timelineEraSchema>

export const timelineEraOf = (year: number): TimelineEra => {
  if (year < 1800) {
    return 'before1800'
  }

  if (year < 1950) {
    return 'from1800'
  }

  return year < 2000 ? 'from1950' : 'since2000'
}

/** A choice of themes or eras: never empty, never twice the same. */
const pickSetOf = <TPick extends string>(pick: z.ZodType<TPick>) =>
  z
    .array(pick)
    .min(1)
    .refine((picks) => new Set(picks).size === picks.length)

export const timelineThemeSetSchema = pickSetOf(timelineThemeSchema)
export const timelineEraSetSchema = pickSetOf(timelineEraSchema)

/**
 * The eras each theme holds enough events of to deal more than one round —
 * eight, five a round at least five years apart. A theme's other eras are
 * struck through in the picker rather than offered and dealt from the whole
 * bank. Held to the bank by a test, so an event added that fills a cell says
 * so.
 */
export const TIMELINE_THEME_ERAS = {
  culture: ['from1800', 'from1950'],
  film: ['from1800', 'from1950', 'since2000'],
  history: ['before1800', 'from1800', 'from1950', 'since2000'],
  music: ['from1950'],
  science: ['from1800', 'from1950'],
  sport: ['since2000'],
  tech: ['from1950', 'since2000']
} as const satisfies Record<TimelineTheme, readonly TimelineEra[]>

/** Each event a theme needs in an era before the era is offered beside it. */
export const TIMELINE_EVENTS_FOR_AN_ERA = 8

/** The eras at least one of the themes holds enough events of. */
export const erasOfThemes = (
  themes: readonly TimelineTheme[]
): readonly TimelineEra[] =>
  timelineEras.filter((era) => themes.some((theme) => holds({ era, theme })))

const holds = ({
  era,
  theme
}: {
  era: TimelineEra
  theme: TimelineTheme
}): boolean => {
  const eras: readonly TimelineEra[] = TIMELINE_THEME_ERAS[theme]

  return eras.includes(era)
}

/**
 * How many events a round deals. Five is ten pairs to get right, which is
 * enough for a near miss to read as one and few enough to order on a phone
 * without scrolling.
 */
export const TIMELINE_EVENTS_PER_ROUND = 5

export const timelineEventIdSchema = z.string().regex(/^[a-z0-9-]{1,64}$/)

export const TIMELINE_LABEL_MAX_LENGTH = 120

/** What an event is called in one language. */
export const timelineLabelSchema = z
  .string()
  .trim()
  .min(1)
  .max(TIMELINE_LABEL_MAX_LENGTH)

/**
 * What an event is called, in every language the app ships. Every label rides
 * the wire rather than the room's language, so a phone set to English at a
 * French table reads its own. A record keyed on an enum is exhaustive, so a
 * locale added to the app is a label missing from every event until written.
 */
export const timelineLabelsSchema = localizedSchema(
  z.string().min(1).max(TIMELINE_LABEL_MAX_LENGTH)
)

/** An event as every screen holds it while the round is open: a name and no date. */
export const timelineEventSchema = z.object({
  id: timelineEventIdSchema,
  labels: timelineLabelsSchema
})

/** The same event with its year, which is the answer: held back until the reveal. */
export const datedTimelineEventSchema = timelineEventSchema.extend({
  /** Negative before the common era, which the bank does not deal yet. */
  year: z.number().int()
})

/**
 * One seat's answer: every event of the round, earliest first. Sent once, like
 * a pick — reordering is what the screen is for before it is sent.
 */
export const timelineOrderSchema = z
  .array(timelineEventIdSchema)
  .min(2)
  .max(TIMELINE_EVENTS_PER_ROUND)

/**
 * What joins the ids of an order in the line a revealed answer says, which is
 * how a player's screen reads back the order it sent after a reload. An id
 * never holds a space, so it never holds this.
 */
export const TIMELINE_ORDER_SEPARATOR = ' < '

export type TimelineEventId = z.infer<typeof timelineEventIdSchema>
export type TimelineLabels = z.infer<typeof timelineLabelsSchema>
export type TimelineEvent = z.infer<typeof timelineEventSchema>
export type DatedTimelineEvent = z.infer<typeof datedTimelineEventSchema>
export type TimelineOrder = z.infer<typeof timelineOrderSchema>
