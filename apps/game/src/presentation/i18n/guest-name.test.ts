import { describe, expect, it } from 'vite-plus/test'

import { LOCALES } from '@melee/protocol/locale'

import { guestNumberRead } from '@melee/core/room/guest-name'

import { i18n } from './i18n'
import { nicknameRefusalKey } from './translation'

describe('A guest’s seat as each language writes it', () => {
  // The server refuses a typed name that reads as a guest's seat, and reads
  // it by the words listed in `guest-name.ts`: a locale writing a guest with
  // a word that list lacks would let a seat type itself another's name.
  it.each(LOCALES)(
    '[guest] is a name the server reads as that seat, in %s',
    async (locale) => {
      const translate = await i18n.load(locale)

      expect(
        guestNumberRead(translate('player.guest.name', { number: 7 }))
      ).toBe(7)
    }
  )

  it.each([
    ['Guest 2', 'error.nickname_kept_for_guests'],
    ['Charlie', 'error.nickname_taken']
  ])('[guest] tells a refused %s why', (nickname, key) => {
    expect(nicknameRefusalKey({ code: 'nickname_taken', nickname })).toBe(key)
  })
})
