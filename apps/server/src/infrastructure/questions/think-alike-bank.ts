import { z } from 'zod'

import type { Difficulty } from '@melee/protocol/difficulty'
import type { QuestionLanguage } from '@melee/protocol/question'
import { questionLanguageSchema } from '@melee/protocol/question'
import { thinkAlikePromptSchema } from '@melee/protocol/think-alike'

import { drawByDifficulty } from '@melee/core/round/difficulty-draw'

import bank from './think-alike-bank.json' with { type: 'json' }

/**
 * Written by hand, in both languages at once: a prompt with an obvious answer
 * and a few runners-up, so a table of eight splits five, two and one. A prompt
 * every seat answers alike, or one nobody shares an answer to, is a dead round.
 */
const bankedThinkAlikePromptSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,64}$/),
  labels: z.record(questionLanguageSchema, thinkAlikePromptSchema),
  /**
   * `easy` is a prompt a child of eight answers beside the adults — a red
   * fruit, a pet; `medium` asks for what an adult knows or lives — a
   * cocktail, a famous painter, an excuse for being late. No prompt is
   * `hard`: a table that splits on obscurity is a quiz.
   */
  tier: z.enum(['easy', 'medium'])
})

export type BankedThinkAlikePrompt = z.infer<
  typeof bankedThinkAlikePromptSchema
>

/** Parsed on the first draw, like the other banks, rather than on every cold start. */
let parsed: readonly BankedThinkAlikePrompt[] | null = null

export const bankedThinkAlikePrompts =
  (): readonly BankedThinkAlikePrompt[] => {
    parsed ??= z.array(bankedThinkAlikePromptSchema).parse(bank)

    return parsed
  }

export const playedThinkAlikePromptId = (id: string): string =>
  `thinkalike:${id}`

/**
 * A prompt at the room's level the room has not been dealt, worded in the
 * room's language, or one at that level dealt before once the bank is spent:
 * a prompt heard again splits a table again, where a quiz question heard
 * again is its answer.
 */
export const drawThinkAlikePrompt = ({
  difficulty,
  language,
  playedIds
}: {
  difficulty: Difficulty
  language: QuestionLanguage
  playedIds: ReadonlySet<string>
}): { playedId: string; prompt: string } | null => {
  const prompts = bankedThinkAlikePrompts()
  const drawAmong = (pool: readonly BankedThinkAlikePrompt[]) =>
    drawByDifficulty({ difficulty, pool, tierOf: ({ tier }) => tier })
  const drawn =
    drawAmong(
      prompts.filter(({ id }) => !playedIds.has(playedThinkAlikePromptId(id)))
    ) ?? drawAmong(prompts)

  return drawn === null
    ? null
    : {
        playedId: playedThinkAlikePromptId(drawn.id),
        prompt: drawn.labels[language]
      }
}
