/** The word each locale's screens write a guest's seat with, folded. */
const GUEST_WORDS = ['invite', 'guest', 'convidado']

const NEITHER_LETTER_NOR_DIGIT = /[^\p{L}\p{N}]/gu

const DIGITS_ONLY = /^\d+$/

/**
 * The guest seat a typed name reads as on some screen — *Invité 3*, *guest3*,
 * *CONVIDADO  3* — and `null` for any other name. A guest's seat is written
 * from its number in each screen's own language, so the three wordings of a
 * number are one name, whatever their case, spaces and accents.
 */
export const guestNumberRead = (nickname: string): number | null => {
  const folded = nickname
    .normalize('NFKD')
    .replace(NEITHER_LETTER_NOR_DIGIT, '')
    .toLowerCase()
  const word = GUEST_WORDS.find((each) => folded.startsWith(each))
  const digits = word === undefined ? '' : folded.slice(word.length)

  return DIGITS_ONLY.test(digits) ? Number(digits) : null
}
