import { describe, expect, it } from 'vite-plus/test'

import { limitedAddress } from '@/infrastructure/http/rate-limit'

describe('limitedAddress', () => {
  it('[rate-limit] keeps an IPv4 address whole', () => {
    expect(limitedAddress('203.0.113.7')).toBe('203.0.113.7')
  })

  it('[rate-limit] counts two IPv6 addresses of one /64 as one', () => {
    expect(limitedAddress('2001:db8:aa:bb:1:2:3:4')).toBe(
      limitedAddress('2001:DB8:aa:bb::9')
    )
    expect(limitedAddress('2001:db8:aa:bb::9')).toBe('2001:db8:aa:bb::/64')
  })

  it('[rate-limit] fills a compressed prefix with zeros', () => {
    expect(limitedAddress('2001:db8::1')).toBe('2001:db8:0:0::/64')
    expect(limitedAddress('::1')).toBe('0:0:0:0::/64')
  })

  it('[rate-limit] counts a request with no address under one shared key', () => {
    expect(limitedAddress(undefined)).toBe('unknown')
  })
})
