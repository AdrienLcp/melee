import { sameInEveryLocale } from '@melee/protocol/locale'
import type { QuestionLanguage } from '@melee/protocol/question'

import { normalizeAnswer } from '@melee/core/round/answer-matching'

import { photoOf } from './picture-bank'
import type { BankedQuestion } from './question-bank'

/**
 * The picture bank's key for a star's face, read off the answer of a
 * Celebrities row: `scripts/build-picture-bank.ts` files the portrait under it
 * and this module looks it up, so a star named the same way in two languages
 * is photographed once.
 */
export const celebrityPictureEntity = (answer: string): string =>
  `celebrity-${normalizeAnswer(answer)}`

const WHO_IS_THIS = {
  en: 'Who is this?',
  fr: 'Qui est-ce ?',
  pt: 'Quem é?'
} as const satisfies Record<QuestionLanguage, string>

/**
 * A face to name, beside the Celebrities rows it is drawn from: every row whose
 * answer is a star the picture bank holds a free portrait of gives one, its
 * decoys the row's own — three stars of the same kind, which is what makes a
 * face hard to tell apart. A star answering several rows is asked once per
 * language, with the decoys of the first. Its note stays behind: it spoke of a
 * song or a role the face does not ask about.
 */
export const celebrityPhotoQuestionsOf = (
  rows: readonly BankedQuestion[]
): BankedQuestion[] => {
  const asked = new Set<string>()

  return rows.flatMap((row) => {
    if (row.category !== 'celebrities' || row.language === null) {
      return []
    }

    const entity = celebrityPictureEntity(row.answer.en)
    const photo = photoOf(entity)
    const id = `celebrities-photo-${row.language}-${entity.replace('celebrity-', '')}`

    if (photo === null || asked.has(id)) {
      return []
    }

    asked.add(id)

    return [
      {
        ...row,
        id,
        note: null,
        photo,
        prompt: sameInEveryLocale(WHO_IS_THIS[row.language]),
        theme: 'celebrities/photo'
      }
    ]
  })
}
