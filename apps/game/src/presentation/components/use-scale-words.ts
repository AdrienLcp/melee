import { sizeMissOf, spokenSizeOf } from '@/helpers/scale-size'
import { useI18n } from '@/presentation/i18n/i18n-provider'

/**
 * A to-scale round in the reader's language: a real size as a table says it
 * — *5,5 m*, *42 cm*, *4,8 mm* — and a miss as a share too big or too
 * small, or close enough to be spot on.
 */
export const useScaleWords = (): {
  miss: (ratio: number) => string
  size: (metres: number) => string
} => {
  const { locale, translate } = useI18n()
  const figures = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })

  return {
    miss: (ratio) => {
      const { kind, percent } = sizeMissOf(ratio)

      return translate(`scale.${kind}`, { percent })
    },
    size: (metres) => {
      const { unit, value } = spokenSizeOf(metres)

      return translate(`scale.${unit}`, { size: figures.format(value) })
    }
  }
}
