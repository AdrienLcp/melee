import { questionCategorySchema } from '@melee/protocol/question'
import { answerModeSchema } from '@melee/protocol/room'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import {
  answerModeLabelKey,
  questionCategoryKey
} from '@/presentation/i18n/translation'

/** A rubric as the page names it: the quiz's own categories translated, any other as stored. */
export const useRubricName = () => {
  const translate = useTranslate()

  return ({
    game,
    rubric
  }: {
    game: string
    rubric: string | null
  }): string => {
    const category = questionCategorySchema.safeParse(rubric)

    if (game === 'quiz' && category.success) {
      return translate(questionCategoryKey(category.data))
    }

    return rubric ?? '—'
  }
}

export const useTierName = () => {
  const translate = useTranslate()

  return (tier: string | null): string =>
    tier === 'easy' || tier === 'medium' || tier === 'hard'
      ? translate(`admin.tier.${tier}`)
      : translate('admin.tier.none')
}

/** An answer mode as the host's setup names it, or as stored when the page no longer knows it. */
export const useModeName = () => {
  const translate = useTranslate()

  return (mode: string): string => {
    const known = answerModeSchema.safeParse(mode)

    return known.success ? translate(answerModeLabelKey(known.data)) : mode
  }
}
