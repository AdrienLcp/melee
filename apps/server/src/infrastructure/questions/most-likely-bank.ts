import { z } from 'zod'

import { mostLikelyLabelsSchema } from '@melee/protocol/most-likely'

import { pickRandom } from '@melee/core/helpers/random'

import bank from './most-likely-bank.json' with { type: 'json' }

/**
 * Written by hand, in both languages at once: about a person, never a moment —
 * no meal, no evening, no relationship between the seats — and kind, so a
 * grandmother and a twelve-year-old laugh at the same line. French lines say
 * *qui a le plus de chances de*, with nothing agreeing with the seat voted for.
 */
const bankedMostLikelyLineSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,64}$/),
  /**
   * Kept from a room that is `isFamilyFriendly`, as the quiz keeps its adult
   * rows: read at a table with an eight-year-old, a line about money, a
   * wedding, a phone, a car, a house of one's own or a trip booked alone has a
   * seat nobody can vote for, a line about Father Christmas tells a child the
   * secret, and a line a table would aim at its youngest is not kind.
   */
  isAdult: z.boolean(),
  labels: mostLikelyLabelsSchema
})

export type BankedMostLikelyLine = z.infer<typeof bankedMostLikelyLineSchema>

/** Parsed on the first draw, like the other banks, rather than on every cold start. */
let parsed: readonly BankedMostLikelyLine[] | null = null

export const bankedMostLikelyLines = (): readonly BankedMostLikelyLine[] => {
  parsed ??= z.array(bankedMostLikelyLineSchema).parse(bank)

  return parsed
}

export const playedMostLikelyLineId = (id: string): string => `mostlikely:${id}`

/**
 * A line the room has not been dealt, or any line once the bank is spent — the
 * family-friendly bank for a family-friendly room, spent or not: a
 * line heard again is still a line about the people at the table, where a
 * quiz question heard again is its answer.
 */
export const drawMostLikelyLine = ({
  isFamilyFriendly,
  playedIds
}: {
  /** The room's own setting: no adult-rated line is drawn while it holds. */
  isFamilyFriendly: boolean
  playedIds: ReadonlySet<string>
}): BankedMostLikelyLine | null => {
  const lines = bankedMostLikelyLines().filter(
    ({ isAdult }) => !(isFamilyFriendly && isAdult)
  )

  return (
    pickRandom(
      lines.filter(({ id }) => !playedIds.has(playedMostLikelyLineId(id)))
    ) ?? pickRandom(lines)
  )
}
