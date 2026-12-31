import { describe, expect, it } from 'vite-plus/test'

import { previewExpiresAt } from './preview-expiry'

describe('previewExpiresAt', () => {
  it('[preview] reads the second a signed address stops answering', () => {
    expect(
      previewExpiresAt(
        'https://cdnt-preview.dzcdn.net/api/1/1/3/6/e/0/a.mp3?hdnea=exp=1798752274~acl=/api/1/1/3/6/e/0/a.mp3*~data=user_id=0,application_id=42~hmac=96dd'
      )
    ).toBe(1_798_752_274_000)
  })

  it('[preview] says nothing of an address that carries no expiry', () => {
    expect(previewExpiresAt('https://cdnt-preview.dzcdn.net/a.mp3')).toBeNull()
    expect(previewExpiresAt('data:audio/wav;base64,UklGRg==')).toBeNull()
  })
})
