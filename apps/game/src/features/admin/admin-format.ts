import { gameKindSchema } from '@melee/protocol/game'
import type { LocalizedText } from '@melee/protocol/locale'

import { useI18n } from '@/presentation/i18n/i18n-provider'
import { gameNameKey } from '@/presentation/i18n/translation'

/** How the back office writes a count, a share, a day and a game, in the page's language. */
export const useAdminFormat = () => {
  const { locale, translate } = useI18n()
  const count = new Intl.NumberFormat(locale)
  const share = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
    style: 'percent'
  })
  const seconds = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
    style: 'unit',
    unit: 'second'
  })
  // The ledger buckets days by UTC midnight; reading them in UTC keeps each label on its own column.
  const dateWith = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
  const day = dateWith({ day: 'numeric', month: 'short' })
  const weekday = dateWith({ weekday: 'short' })
  const month = dateWith({ month: 'short' })
  const moment = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    month: 'short'
  })

  return {
    count: (value: number) => count.format(value),
    day: (at: number) => day.format(at),
    duration: (ms: number | null) =>
      ms === null ? '—' : seconds.format(ms / 1000),
    game: (game: string) => {
      const kind = gameKindSchema.safeParse(game)

      return kind.success ? translate(gameNameKey(kind.data)) : game
    },
    moment: (at: number) => moment.format(at),
    month: (at: number) => month.format(at),
    share: (part: number, whole: number) =>
      whole === 0 ? '—' : share.format(part / whole),
    text: (text: LocalizedText) => text[locale],
    weekday: (at: number) => weekday.format(at)
  }
}

export type AdminFormat = ReturnType<typeof useAdminFormat>

/** The gap to the period before, in whole percent; `null` with nothing to set it against. */
export const deltaOf = (now: number, before: number): number | null =>
  before === 0 ? null : Math.round(((now - before) / before) * 100)
