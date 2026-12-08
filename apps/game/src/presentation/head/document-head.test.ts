import { describe, expect, it } from 'vite-plus/test'

import { PAGE_HEADS } from './document-head'

const heads = Object.entries(PAGE_HEADS).flatMap(([locale, pages]) =>
  Object.entries(pages).map(([page, head]) => ({
    head,
    page: `${locale}/${page}`
  }))
)

describe('PAGE_HEADS', () => {
  it('[head] keeps every description short enough for a search result to show whole', () => {
    const tooLong = heads
      .filter(({ head }) => head.description.length > 155)
      .map(({ head, page }) => `${page}: ${head.description.length}`)

    expect(tooLong).toEqual([])
  })

  it('[head] keeps every title short enough for a search result to show whole', () => {
    const tooLong = heads
      .filter(({ head }) => head.title.length > 60)
      .map(({ head, page }) => `${page}: ${head.title.length}`)

    expect(tooLong).toEqual([])
  })
})
