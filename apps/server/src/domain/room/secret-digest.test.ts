import { describe, expect, it } from 'vite-plus/test'

import { isSameDigest } from './secret-digest'

describe('isSameDigest', () => {
  it('[secret] tells two digests apart however much of them matches', () => {
    expect(isSameDigest('a1b2c3', 'a1b2c3')).toBe(true)
    expect(isSameDigest('a1b2c3', 'a1b2c4')).toBe(false)
    expect(isSameDigest('a1b2c3', 'a1b2c')).toBe(false)
    expect(isSameDigest('a1b2c', 'a1b2c3')).toBe(false)
    expect(isSameDigest('', 'a')).toBe(false)
  })
})
