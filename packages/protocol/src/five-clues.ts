import { z } from 'zod'

import { estimatePhotoSchema } from './estimate'
import { playerIdSchema } from './identifiers'
import { localizedTextSchema } from './locale'
import { flagFileSchema, silhouetteFileSchema } from './question'

/** Every round climbs five rungs, the hardest first: each names the answer to whoever knows its fact. */
export const FIVE_CLUES_CLUE_COUNT = 5

/**
 * What a round hides, which the screens name in their prompt: a country
 * climbs a written fact, then rungs composed from the other games' banks —
 * its size beside a known country, its outline, its cities, its flag — and
 * every other subject climbs `text` and `image` ones, written by hand.
 */
export const fiveCluesSubjects = [
  'country',
  'person',
  'character',
  'film',
  'animal',
  'landmark'
] as const

export const fiveCluesSubjectSchema = z.enum(fiveCluesSubjects)

/** The subjects a room deals from, each round drawing one of them: never empty, never twice the same. */
export const fiveCluesSubjectSetSchema = z
  .array(fiveCluesSubjectSchema)
  .min(1)
  .refine((subjects) => new Set(subjects).size === subjects.length)

export type FiveCluesSubject = z.infer<typeof fiveCluesSubjectSchema>

/**
 * How long a clue stays open before the next one goes up, unless every seat
 * still in the race has answered on it first.
 */
export const MIN_CLUE_DURATION_MS = 5_000
export const MAX_CLUE_DURATION_MS = 30_000
export const DEFAULT_CLUE_DURATION_MS = 10_000

/**
 * Rung 2: its land and its people beside a country every table knows, the
 * nearest in land among a few — each the hidden one's over the reference's,
 * so 0.5 is half of it and 2 twice. A ratio reads in any language where a
 * phrase _twice the size of_ would need each one's grammar.
 */
export const comparisonClueSchema = z.object({
  areaRatio: z.number().positive(),
  kind: z.literal('comparison'),
  populationRatio: z.number().positive(),
  reference: localizedTextSchema
})

/** Rung 3: the outline the silhouettes rubric draws, never named after the country. */
export const outlineClueSchema = z.object({
  kind: z.literal('outline'),
  silhouette: silhouetteFileSchema
})

/** The most a cities clue names. */
export const MOST_CLUE_CITIES = 3

/**
 * Rung 4: its largest cities, never its capital, in every language a screen
 * reads — none whose name carries the country's own in any of them.
 */
export const citiesClueSchema = z.object({
  cities: z.array(localizedTextSchema).min(1).max(MOST_CLUE_CITIES),
  kind: z.literal('cities')
})

/** Rung 5: the flag and the capital together, the clue nobody should need. */
export const flagClueSchema = z.object({
  capital: localizedTextSchema,
  flag: flagFileSchema,
  kind: z.literal('flag')
})

/** A rung of any subject: one line, worded in every language a screen reads. */
export const textClueSchema = z.object({
  kind: z.literal('text'),
  text: localizedTextSchema
})

/** A rung of any subject: a photograph the app serves, and what it shows for a screen reader. */
export const imageClueSchema = z.object({
  alt: localizedTextSchema,
  kind: z.literal('image'),
  photo: estimatePhotoSchema
})

export const fiveCluesClueSchema = z.discriminatedUnion('kind', [
  comparisonClueSchema,
  outlineClueSchema,
  citiesClueSchema,
  flagClueSchema,
  textClueSchema,
  imageClueSchema
])

export type FiveCluesClue = z.infer<typeof fiveCluesClueSchema>

/** The five clues in the order they open; a screen is sent only the ones already open. */
export const fiveCluesLadderSchema = z
  .array(fiveCluesClueSchema)
  .length(FIVE_CLUES_CLUE_COUNT)

export type FiveCluesLadder = readonly FiveCluesClue[]

/** Which rung, the first clue 0 and the last 4. */
export const clueIndexSchema = z
  .number()
  .int()
  .min(0)
  .max(FIVE_CLUES_CLUE_COUNT - 1)

/**
 * Where one seat stands, as every screen reads it during the climb: who found
 * and on which clue, who is out — never what anyone guessed, which waits for
 * the reveal.
 */
export const cluesStandingSchema = z.discriminatedUnion('status', [
  z.object({ playerId: playerIdSchema, status: z.literal('racing') }),
  z.object({
    clueIndex: clueIndexSchema,
    playerId: playerIdSchema,
    status: z.literal('found')
  }),
  z.object({ playerId: playerIdSchema, status: z.literal('out') })
])

/**
 * The reader's own standing, which says one thing more than the public one:
 * the last clue a racing seat guessed on. A typed seat whose `guessedOnClue`
 * is the open clue is held until the next one opens.
 */
export const yourCluesStandingSchema = z.discriminatedUnion('status', [
  z.object({
    guessedOnClue: clueIndexSchema.nullable(),
    status: z.literal('racing')
  }),
  z.object({ clueIndex: clueIndexSchema, status: z.literal('found') }),
  z.object({ status: z.literal('out') })
])

/** What the round hid, sent at the reveal: its name in every language, as the four choices print it. */
export const fiveCluesAnswerSchema = z.object({
  name: localizedTextSchema,
  subject: fiveCluesSubjectSchema
})

export type CluesStanding = z.infer<typeof cluesStandingSchema>
export type YourCluesStanding = z.infer<typeof yourCluesStandingSchema>
export type FiveCluesAnswer = z.infer<typeof fiveCluesAnswerSchema>
