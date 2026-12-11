import { describe, expect, it } from 'vite-plus/test'

import { bankedQuestions } from './question-bank'

const photoQuestions = () =>
  bankedQuestions().filter(({ theme }) => theme === 'celebrities/photo')

describe('the faces to name', () => {
  it('[celebrities] asks every pictured star once a language, with the row it came from', () => {
    const questions = photoQuestions()
    const ids = questions.map(({ id }) => id)

    expect(questions.length).toBeGreaterThan(150)
    expect(new Set(ids).size).toBe(ids.length)
    expect(
      questions.filter(
        ({ category, note, photo }) =>
          category !== 'celebrities' || note !== null || photo === null
      )
    ).toEqual([])
  })

  it('[celebrities] never names the star among the decoys', () => {
    const named = photoQuestions().filter(({ answer, decoys }) =>
      decoys.some((decoy) => decoy.en === answer.en)
    )

    expect(named.map(({ id }) => id)).toEqual([])
  })

  it('[celebrities] pictures nothing outside its own rubric', () => {
    const pictured = bankedQuestions().filter(
      ({ photo, theme }) => photo !== null && theme !== 'celebrities/photo'
    )

    expect(pictured.map(({ id }) => id)).toEqual([])
  })
})
