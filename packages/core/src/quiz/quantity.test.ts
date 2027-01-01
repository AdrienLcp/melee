// cspell:words heures jours mois Combien d’années Quel mètres décembre
import { describe, expect, it } from 'vite-plus/test'

import { precisionNeededFor } from './quantity'

const needed = (
  answer: string,
  decoys: readonly string[],
  prompt = ''
): string | null =>
  precisionNeededFor({ decoys, expected: [answer], prompts: [prompt] })

describe('precisionNeededFor', () => {
  it('[quiz] asks for the unit where the number alone is refused', () => {
    expect(needed('Deux heures', ['Deux minutes', 'Deux jours'])).toBe('unit')
    expect(needed('365 jours', ['6 mois', '24 heures'])).toBe('unit')
    expect(needed('1 MB', ['1 GB', '1 KB'])).toBe('unit')
  })

  it('[quiz] asks for the magnitude where the question leaves it out', () => {
    expect(needed('3 millions', ['2 millions'], 'Combien ?')).toBe('magnitude')
    expect(needed('Un million', ['Mille'], 'Combien ?')).toBe('magnitude')
    expect(
      needed('4,6 milliards d’années', ['45 millions d’années'], 'Quel âge ?')
    ).toBe('magnitude')
    expect(
      needed('3 millions', ['2 millions'], 'Combien de millions ?')
    ).toBeNull()
  })

  it('[quiz] asks for nothing where the number is enough, or is no count', () => {
    expect(needed('6 mètres', ['4 mètres', '8 mètres'])).toBeNull()
    expect(needed('3 000 000', ['2 000 000'])).toBeNull()
    expect(needed('8 Mile', ['Once', 'Crazy Heart'])).toBeNull()
    expect(needed('6 janvier', ['25 décembre', '1er janvier'])).toBeNull()
    expect(needed('Yoda', ['Chewbacca'])).toBeNull()
    expect(needed('235 d.C.', ['235 a.C.', '242 d.C.'])).toBeNull()
    expect(needed('100 mètres', ['200 mètres', 'Marathon'])).toBeNull()
  })
})
