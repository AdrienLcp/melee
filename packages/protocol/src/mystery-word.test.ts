import { describe, expect, it } from 'vite-plus/test'

import { DEFAULT_MYSTERY_WORD_SETTINGS, gameSettingsSchema } from './game'

const { wordLengths: _lengths, ...withoutLengths } =
  DEFAULT_MYSTERY_WORD_SETTINGS

describe('the lengths a mystery word is drawn at', () => {
  it('[mysteryword] reads a setup holding one length as a set of one', () => {
    expect(
      gameSettingsSchema.parse({ ...withoutLengths, wordLength: 8 })
    ).toEqual({ ...withoutLengths, wordLengths: [8] })
  })

  it('[mysteryword] keeps every ticked length and drops the old field', () => {
    expect(
      gameSettingsSchema.parse({
        ...withoutLengths,
        wordLength: 8,
        wordLengths: [5, 7]
      })
    ).toEqual({ ...withoutLengths, wordLengths: [5, 7] })
  })

  it('[mysteryword] refuses no length, and one ticked twice', () => {
    for (const wordLengths of [[], [6, 6]]) {
      expect(
        gameSettingsSchema.safeParse({ ...withoutLengths, wordLengths }).success
      ).toBe(false)
    }
  })
})
