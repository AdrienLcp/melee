import { describe, expect, it } from 'vite-plus/test'

import { withDigestedSecrets } from './stored-secrets'

const digestOf = (secret: string) => `digest(${secret})`

const players = new Map([
  ['zoe', { nickname: 'Zoe', sessionId: 'zoe-session-in-clear' }]
])

describe('withDigestedSecrets', () => {
  it('[room] digests the secrets of a room stored before the digests, so none is written again', () => {
    expect(
      withDigestedSecrets({
        digestOf,
        hostSessionId: 'console-session-in-clear',
        hostToken: 'ABCDEFGH',
        players
      })
    ).toEqual({
      hostSessionId: 'digest(console-session-in-clear)',
      hostTokenDigest: 'digest(ABCDEFGH)',
      players: new Map([
        ['zoe', { nickname: 'Zoe', sessionId: 'digest(zoe-session-in-clear)' }]
      ]),
      wallKeyDigests: []
    })
  })

  it('[room] leaves a room stored with its digests as it was', () => {
    expect(
      withDigestedSecrets({
        digestOf,
        hostSessionId: 'digest(console)',
        hostTokenDigest: 'digest(ABCDEFGH)',
        players,
        wallKeyDigests: ['digest(wall)']
      })
    ).toEqual({
      hostSessionId: 'digest(console)',
      hostTokenDigest: 'digest(ABCDEFGH)',
      players,
      wallKeyDigests: ['digest(wall)']
    })
  })
})
