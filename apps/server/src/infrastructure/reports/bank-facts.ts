import { bankedQuestions } from '@/infrastructure/questions/question-bank'

import type { BankFacts } from './ledger-stats'

let quizFacts: BankFacts | undefined

/** The quiz bank as the statistics read it: a question's wording, and each rubric's size. Built on the first admin read. */
export const quizBankFacts = (): BankFacts => {
  if (quizFacts !== undefined) {
    return quizFacts
  }

  const questions = bankedQuestions()
  const byId = new Map(questions.map((question) => [question.id, question]))
  const sizes = Map.groupBy(questions, (question) => question.category)

  quizFacts = {
    labelOf: ({ contentId, game }) => {
      const question = game === 'quiz' ? byId.get(contentId) : undefined

      return question === undefined
        ? null
        : { answer: question.answer, prompt: question.prompt }
    },
    sizes: [...sizes].map(([rubric, rows]) => ({
      game: 'quiz',
      rubric,
      size: rows.length
    }))
  }

  return quizFacts
}
