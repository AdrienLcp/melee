// cspell:words celine dion Itália rubik Genosha nacionalidade nationalit preto

import { describe, expect, it } from 'vite-plus/test'

import { spellingsNamingADecoy } from '@melee/core/quiz/decoy-checks'
import {
  answerInEveryLanguage,
  gradeQuizGuess
} from '@melee/core/quiz/question-answer'

import { bankedQuestions } from './question-bank'
import { wordFormsOf } from './word-forms'

const bankedRow = (id: string) => {
  const row = bankedQuestions().find((question) => question.id === id)

  if (row === undefined) {
    throw new Error(`the bank holds no ${id}`)
  }

  return row
}

const isRight = ({ guess, id }: { guess: string; id: string }): boolean =>
  gradeQuizGuess({ guess, question: answerInEveryLanguage(bankedRow(id)) })
    .isCorrect

describe('the forms a nationality is said in', () => {
  it.each([
    ['oqdb-100-2', ['Italie', 'italien', 'italienne', 'Italian', 'Itália']],
    ['oqdb-4-3', ['anglais', 'Angleterre', 'britannique']],
    ['oqdb-52-1', ['écossais', 'Écosse']],
    ['oqdb-220-4', ['suédois', 'Suède']],
    ['oqdb-253-1', ['suisse', 'Swiss']],
    ['mmmlu-miscellaneous-449', ['espagnol', 'Espagne']],
    ['vikidia-celine-dion-3', ['canadien', 'Canada']],
    ['vikidia-rubik-s-cube-1', ['hongroise', 'Hongrie']],
    ['polyfact-Q232562-P27-Q30', ['américaine', 'américain']],
    ['polyfact-Q332494-P27-Q173065', ['napolitain', 'italien', 'Naples']],
    ['otdb-0c56f5dae649', ['Spain', 'espagnol']]
  ])('[bank] takes every one of them for %s', (id, guesses) => {
    expect(guesses.filter((guess) => !isRight({ guess, id }))).toEqual([])
  })

  it('[bank] refuses the country to a question asking a language', () => {
    expect(isRight({ guess: 'Portugal', id: 'otdb-b2a16b6e985b' })).toBe(false)
    expect(isRight({ guess: 'Allemagne', id: 'oqdb-359-2' })).toBe(false)
  })

  it('[bank] gives none to a language, its origin asked or not', () => {
    expect(
      wordFormsOf({
        answer: 'Italien',
        decoys: ['Latin', 'Grec', 'Espagnol'],
        prompt: "De quelle langue le mot « piano » est-il d'origine ?"
      })
    ).toEqual([])
  })

  it('[bank] refuses another nation, one the state belonged to included', () => {
    expect(
      isRight({ guess: 'Venise', id: 'polyfact-Q332494-P27-Q173065' })
    ).toBe(false)
    expect(isRight({ guess: 'Inde', id: 'oqdb-100-2' })).toBe(false)
  })

  it('[bank] gives none when a decoy is another form of the answer', () => {
    expect(
      wordFormsOf({
        answer: 'Italien',
        decoys: ['Italienne', 'Italie'],
        prompt: 'Quelle est la nationalité de Dante ?'
      })
    ).toEqual([])
  })

  it('[bank] knows every nationality the bank answers', () => {
    const unknown = bankedQuestions().filter(
      ({ answer, prompt }) =>
        /nationalit|nacionalidade|citoyen/iu.test(prompt.fr) &&
        wordFormsOf({ answer: answer.fr, decoys: [], prompt: prompt.fr })
          .length === 0
    )

    // A made-up island, answered as written.
    expect(unknown.map(({ answer }) => answer.fr)).toEqual(['Genosha'])
  })

  it('[bank] offers no form that names a decoy', () => {
    const wrong = bankedQuestions().flatMap((question) => {
      const forms = wordFormsOf({
        answer: question.answer.fr,
        decoys: question.decoys.map(({ fr }) => fr),
        prompt: question.prompt.fr
      })

      return forms.length === 0
        ? []
        : spellingsNamingADecoy({
            accepted: forms,
            answer: question.answer.fr,
            decoys: question.decoys.map(({ fr }) => fr)
          }).map(
            ({ decoy, spelling }) => `${question.id}: ${spelling}, ${decoy}`
          )
    })

    expect(wrong).toEqual([])
  })
})

describe('the gender a colour is said in', () => {
  it('[bank] takes a colour in either gender', () => {
    expect(isRight({ guess: 'blanc', id: 'oqdb-195-2' })).toBe(true)
    expect(isRight({ guess: 'noir', id: 'oqdb-470-2' })).toBe(true)
    expect(isRight({ guess: 'preto', id: 'pt-otdb-e8c2ccab12bc' })).toBe(true)
    expect(isRight({ guess: 'jaune', id: 'oqdb-195-2' })).toBe(false)
  })
})

describe('the leaning tower', () => {
  it('[bank] takes the tower for its city and the city said twice', () => {
    for (const id of ['oqdb-157-1', 'mintaka-9ced84ad']) {
      expect(isRight({ guess: 'La tour de Pise', id })).toBe(true)
    }
  })
})
