import { describe, expect, it } from 'vite-plus/test'

import { LOCALE_FREE_PAGES } from '@melee/protocol/routes'

import { adminPaths, pairingPaths, roomPaths } from './navigation'

describe('the pages that name no language', () => {
  it('[shell-locale] are the ones the Worker serves in the language the request asks for', () => {
    const routed = [
      ...Object.values(roomPaths),
      ...Object.values(pairingPaths),
      ...Object.values(adminPaths)
    ].map((path) => path.split('/')[1])

    expect([...new Set(routed)].toSorted()).toEqual(
      LOCALE_FREE_PAGES.toSorted()
    )
  })
})
