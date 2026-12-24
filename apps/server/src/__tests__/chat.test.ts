import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  type ChatContent,
  type ChatSettings,
  chatAllowances,
  chatMoments
} from '@melee/protocol/chat'
import { wallServerMessageSchema } from '@melee/protocol/server-message'
import { PROTOCOL_VERSION } from '@melee/protocol/version'

import { startRoomHarness } from './node-room-harness'
import {
  errorsIn,
  FAST_GAME,
  hostView,
  type Peer,
  playerView,
  type RoomHarness,
  sleep,
  waitFor
} from './room-harness'

/** Short enough to wait out, long enough that a burst lands inside it. */
const { SHORT_COOLDOWN_MS } = vi.hoisted(() => ({ SHORT_COOLDOWN_MS: 300 }))

vi.mock('@melee/protocol/chat', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@melee/protocol/chat')>()),
  CHAT_COOLDOWN_MS: SHORT_COOLDOWN_MS
}))

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

const TEXT: ChatContent = { kind: 'text', text: 'Well played' }
const EMOTE: ChatContent = { emote: 'clap', kind: 'emote' }
const ALWAYS: ChatSettings = { allows: 'everything', opens: 'always' }

const chatsIn = <TMessage extends { type: string }>(peer: Peer<TMessage>) =>
  peer.frames
    .map(({ message }) => message)
    .filter((message) => message.type === 'room.chat')

describe('a seat talking to the table', () => {
  let harness: RoomHarness

  beforeEach(async () => {
    harness = await startRoomHarness()
  })

  afterEach(async () => {
    await harness.stop()
  })

  const tableOn = async (chat: ChatSettings) => {
    const { code, host, hostToken } = await harness.openRoom({
      ...FAST_GAME,
      chat
    })
    const zoe = await harness.seat({ code, nickname: 'Zoe' })
    const max = await harness.seat({ code, nickname: 'Max' })

    return { code, host, hostToken, max, zoe }
  }

  /** Sends and answers whether the table heard it, waiting for whichever came. */
  const isHeard = async (
    { max, zoe }: Pick<Awaited<ReturnType<typeof tableOn>>, 'max' | 'zoe'>,
    content: ChatContent
  ): Promise<boolean> => {
    const heard = chatsIn(max).length
    const refused = errorsIn(zoe).length

    zoe.send({ content, type: 'player.chat' })
    await waitFor(
      () => chatsIn(max).length > heard || errorsIn(zoe).length > refused,
      'an answer to the message'
    )

    return chatsIn(max).length > heard
  }

  it('[chat] reaches every screen under the seat that sent it, the wall and its own included', async () => {
    const { code, host, hostToken, max, zoe } = await tableOn(ALWAYS)
    const wall = await harness.connect(code, wallServerMessageSchema)

    wall.send({
      hostToken,
      protocolVersion: PROTOCOL_VERSION,
      role: 'wall',
      type: 'hello'
    })
    await waitFor(
      () => hostView(host)?.walls.length === 1,
      'the wall to be in the room'
    )
    zoe.send({ content: TEXT, type: 'player.chat' })

    const said = [
      {
        content: TEXT,
        playerId: playerView(zoe)?.youId,
        type: 'room.chat'
      }
    ]

    await waitFor(() => chatsIn(wall).length === 1, 'the wall to hear it')
    await waitFor(() => chatsIn(host).length === 1, 'the console to hear it')
    await waitFor(() => chatsIn(max).length === 1, 'the table to hear it')
    await waitFor(() => chatsIn(zoe).length === 1, 'the seat to hear itself')
    expect([chatsIn(wall), chatsIn(host), chatsIn(max), chatsIn(zoe)]).toEqual([
      said,
      said,
      said,
      said
    ])
  })

  it.each(
    chatAllowances.flatMap((allows) =>
      chatMoments.map((opens) => ({ allows, opens }))
    )
  )(
    '[chat] holds $allows, $opens in the lobby and in a round',
    async (chat) => {
      const table = await tableOn(chat)

      expect(await isHeard(table, TEXT)).toBe(chat.allows === 'everything')
      await sleep(SHORT_COOLDOWN_MS)
      expect(await isHeard(table, EMOTE)).toBe(chat.allows !== 'nothing')

      table.host.send({ type: 'host.startRound' })
      await waitFor(
        () => playerView(table.max)?.phase === 'playing',
        'the round'
      )
      await sleep(SHORT_COOLDOWN_MS)

      const isAlways = chat.opens === 'always'

      expect(await isHeard(table, TEXT)).toBe(
        isAlways && chat.allows === 'everything'
      )
      await sleep(SHORT_COOLDOWN_MS)
      expect(await isHeard(table, EMOTE)).toBe(
        isAlways && chat.allows !== 'nothing'
      )
    }
  )

  it('[chat] follows the host changing their mind in the middle of a round', async () => {
    const table = await tableOn({ allows: 'everything', opens: 'always' })

    table.host.send({ type: 'host.startRound' })
    await waitFor(() => playerView(table.max)?.phase === 'playing', 'the round')
    expect(await isHeard(table, TEXT)).toBe(true)

    table.host.send({
      settings: {
        ...FAST_GAME,
        chat: { allows: 'everything', opens: 'betweenRounds' }
      },
      type: 'host.updateSettings'
    })
    await waitFor(
      () => playerView(table.zoe)?.settings.chat.opens === 'betweenRounds',
      'the setting'
    )
    await sleep(SHORT_COOLDOWN_MS)

    expect(await isHeard(table, TEXT)).toBe(false)
  })

  it('[chat] refuses a burst, and only to the seat sending it', async () => {
    const table = await tableOn(ALWAYS)

    expect(await isHeard(table, TEXT)).toBe(true)
    expect(await isHeard(table, EMOTE)).toBe(false)
    expect(errorsIn(table.zoe).map(({ code }) => code)).toEqual([
      'chat_too_fast'
    ])

    table.max.send({ content: EMOTE, type: 'player.chat' })
    await waitFor(() => chatsIn(table.zoe).length === 2, 'the other seat')

    await sleep(SHORT_COOLDOWN_MS)
    expect(await isHeard(table, TEXT)).toBe(true)
  })

  it('[chat] refuses a console holding no seat', async () => {
    const { host, max } = await tableOn(ALWAYS)

    host.sendRaw(JSON.stringify({ content: TEXT, type: 'player.chat' }))
    await waitFor(() => errorsIn(host).length === 1, 'the refusal')

    expect(chatsIn(max)).toEqual([])
  })
})
