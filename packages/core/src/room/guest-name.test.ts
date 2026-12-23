import { describe, expect, it } from 'vite-plus/test'

import { guestNumberRead } from './guest-name'

describe('guestNumberRead', () => {
  it.each([
    ['Invité 3', 3],
    ['Guest 3', 3],
    ['Convidado 3', 3]
  ])('[guest] reads %s as the seat each language writes', (typed, number) => {
    expect(guestNumberRead(typed)).toBe(number)
  })

  // Two seats that differ by a capital, a space or an accent read the same
  // from across a table.
  it.each([
    ['invité 12', 12],
    ['INVITE12', 12],
    ['  Guest   12 ', 12],
    ['guest-12', 12],
    ['Invité 012', 12],
    ['Ｇｕｅｓｔ １２', 12]
  ])(
    '[guest] reads %s whatever its case, spaces and accents',
    (typed, number) => {
      expect(guestNumberRead(typed)).toBe(number)
    }
  )

  it.each([
    'Invité',
    'Guest',
    'Invitée 2',
    'Gustave 2',
    'Guest 2b',
    'Convidado n 12',
    '2 Guest',
    '12'
  ])('[guest] leaves %s to whoever typed it', (typed) => {
    expect(guestNumberRead(typed)).toBeNull()
  })
})
