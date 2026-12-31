// cspell:words cinq deux dezassete dois huit mil neuf noventa novecentos quatre sept soixante trois vingt vingts vinte zéro douze onze nove
import { describe, expect, it } from 'vite-plus/test'

import { numbersAsDigits } from './number-words'

describe('numbers read as digits', () => {
  it.each([
    ['un', '1'],
    ['Une', '1'],
    ['one', '1'],
    ['um', '1'],
    ['zéro', '0'],
    ['neuf', '9'],
    ['dix-sept', '17'],
    ['vingt et un', '21'],
    ['vingt-et-un', '21'],
    ['soixante-douze', '72'],
    ['soixante et onze', '71'],
    ['quatre-vingts', '80'],
    ['quatre-vingt-dix-sept', '97'],
    ['deux cent six os', '206 os'],
    ['mille neuf cent quatre-vingt-dix-huit', '1998'],
    ['deux mille vingt-six', '2026'],
    ['twenty-two', '22'],
    ['one hundred and one', '101'],
    ['nineteen hundred', '1900'],
    ['dezassete', '17'],
    ['vinte e dois', '22'],
    ['mil novecentos e noventa e nove', '1999'],
    ['3 mille', '3000'],
    ['un million', '1 million'],
    ['un deux trois', '1 2 3']
  ])('[number] reads %s as %s', (text, digits) => {
    expect(numbersAsDigits(text)).toBe(digits)
  })

  it.each(['Un papillon', 'One Direction', '7 ans', '1914 1915', 'Michel'])(
    '[number] leaves %s as it is written',
    (text) => {
      expect(numbersAsDigits(text)).toBe(text)
    }
  )

  it('[number] never adds up two numbers that are not one', () => {
    expect(numbersAsDigits('trois ou quatre')).toBe('3 ou 4')
    expect(numbersAsDigits('trois, quatre')).toBe('3, 4')
    expect(numbersAsDigits('Fifty Cent')).toBe(numbersAsDigits('50 Cent'))
  })

  it('[number] reads an article as one when it is asked to', () => {
    expect(numbersAsDigits('une minute', { readsArticles: true })).toBe(
      '1 minute'
    )
  })
})
