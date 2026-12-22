import { describe, expect, it } from 'vite-plus/test'

import { i18n } from './i18n'

const counts = { before: 0, rounds: 346, tables: 1 }

describe('The tip of a column of /admin', () => {
  it('[i18n] agrees every count in French, 0 and 1 in the singular', async () => {
    const translate = await i18n.load('fr')

    expect(
      translate('admin.days.tip', {
        ...counts,
        beforeDay: '14 déc.',
        day: '21 déc.'
      })
    ).toBe('21 déc. · 346 manches · 1 table · 0 manche le 14 déc.')
    expect(
      translate('admin.days.tipByMonth', { ...counts, month: 'déc.' })
    ).toBe('déc. · 346 manches · 1 table · 0 manche un an plus tôt')
  })
})
