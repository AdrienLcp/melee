import { describe, expect, it } from 'vite-plus/test'

import { i18n } from './i18n'

const counts = { before: 0, rounds: 346, tables: 1 }

describe('A count in a French sentence', () => {
  it('[i18n] agrees every count of a column of /admin, 0 and 1 in the singular', async () => {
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

  it('[i18n] agrees the verb with one seat as with several', async () => {
    const translate = await i18n.load('fr')

    expect(translate('round.found', { found: 1, total: 5 })).toBe(
      '1 sur 5 a trouvé'
    )
    expect(translate('round.found', { found: 3, total: 5 })).toBe(
      '3 sur 5 ont trouvé'
    )
  })

  it('[i18n] agrees both counts of a line that holds two', async () => {
    const translate = await i18n.load('fr')

    expect(
      translate('admin.games.droppedCell', { dropped: 1, started: 1 })
    ).toBe('1 manche lâchée sur 1 commencée')
    expect(
      translate('admin.games.droppedCell', { dropped: 2, started: 14 })
    ).toBe('2 manches lâchées sur 14 commencées')
  })
})
