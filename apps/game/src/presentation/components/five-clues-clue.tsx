import type React from 'react'

import type { FiveCluesClue as Clue } from '@melee/protocol/five-clues'

import { CountrySilhouette } from '@/presentation/components/country-silhouette'
import { EstimatePhoto } from '@/presentation/components/estimate-photo'
import { FlagPicture } from '@/presentation/components/flag-picture'
import { useI18n } from '@/presentation/i18n/i18n-provider'

import './five-clues-clue.sass'

type FiveCluesClueProps = {
  clue: Clue
  /** The country is printed beside it, as on the reveal: the pictures are then repeats a screen reader skips. */
  isNamedBeside?: boolean
}

/** Under this many times, a ratio keeps its first decimal: ×1,8 says more than ×2. */
const RATIO_DECIMALS_BELOW = 10

/**
 * A ratio said the way a table weighs it, in the reader's locale: ×1,8 for
 * bigger, ÷3 for smaller, since nobody reads ×0,33 as a third.
 */
const useRatio = (): ((value: number) => string) => {
  const { locale } = useI18n()
  const precise = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 })

  return (value) => {
    const factor = value >= 1 ? value : 1 / value
    const figures = factor < RATIO_DECIMALS_BELOW ? precise : whole

    return `${value >= 1 ? '×' : '÷'}${figures.format(factor)}`
  }
}

/**
 * One rung's clue, the same pieces at every size so a rung shrinking under
 * the next one carries its clue down with it rather than swapping it: the
 * ladder sizes it through `--clue-size`.
 */
export const FiveCluesClue: React.FC<FiveCluesClueProps> = ({
  clue,
  isNamedBeside = false
}) => {
  const { locale, translate } = useI18n()
  const ratio = useRatio()

  switch (clue.kind) {
    case 'comparison':
      return (
        <div className='five-clues-clue' data-kind='comparison'>
          <p className='reference'>
            <small>{translate('fiveclues.clue.reference')}</small>
            {clue.reference[locale]}
          </p>
          <p className='figures'>
            <span className='figure'>
              {ratio(clue.areaRatio)}
              <small>{translate('fiveclues.clue.area')}</small>
            </span>
            <span className='figure'>
              {ratio(clue.populationRatio)}
              <small>{translate('fiveclues.clue.inhabitants')}</small>
            </span>
          </p>
        </div>
      )

    case 'outline':
      return (
        <div className='five-clues-clue' data-kind='outline'>
          <CountrySilhouette
            file={clue.silhouette}
            isNamedBeside={isNamedBeside}
          />
        </div>
      )

    case 'cities':
      return (
        <ul className='five-clues-clue' data-kind='cities'>
          {clue.cities.map((city) => (
            <li key={city.en}>{city[locale]}</li>
          ))}
        </ul>
      )

    case 'flag':
      return (
        <div className='five-clues-clue' data-kind='flag'>
          <FlagPicture file={clue.flag} isNamedBeside={isNamedBeside} />
          <p className='capital'>
            <small>{translate('fiveclues.clue.capital')}</small>
            {clue.capital[locale]}
          </p>
        </div>
      )

    case 'text':
      return (
        <p className='five-clues-clue' data-kind='text'>
          {clue.text[locale]}
        </p>
      )

    case 'image':
      return (
        <div
          aria-label={clue.alt[locale]}
          className='five-clues-clue'
          data-kind='image'
          role='img'
        >
          <EstimatePhoto photo={clue.photo} />
        </div>
      )
  }
}
