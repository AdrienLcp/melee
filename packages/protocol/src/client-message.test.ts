import { describe, expect, it } from 'vite-plus/test'

import {
  ANSWER_KEY_MAX_LENGTH,
  clientMessageSchema,
  HOST_ONLY_MESSAGE_TYPES,
  playerClientMessageSchema
} from './client-message'
import { MAX_PLAYERS_PER_ROOM } from './room'

const allMessageTypes = clientMessageSchema.options.map(
  (option) => option.shape.type.value
)

describe('HOST_ONLY_MESSAGE_TYPES', () => {
  // The server gates privileged actions on this set, so a new `host.*` message
  // that nobody adds to it is silently executable by any player socket. The
  // naming convention is the invariant; this test is what makes it load-bearing
  // instead of decorative.
  it('[protocol] holds exactly the host-prefixed messages', () => {
    const hostPrefixed = allMessageTypes.filter((type) =>
      type.startsWith('host.')
    )

    expect([...HOST_ONLY_MESSAGE_TYPES].toSorted()).toEqual(
      hostPrefixed.toSorted()
    )
  })
})

describe('playerClientMessageSchema', () => {
  it('[protocol] omits every host-only message', () => {
    const playerTypes = playerClientMessageSchema.options.map(
      (option) => option.shape.type.value
    )

    expect(
      playerTypes.filter((type) => HOST_ONLY_MESSAGE_TYPES.has(type))
    ).toEqual([])
  })

  it('[protocol] rejects a host frame sent from a player socket', () => {
    const judge = {
      playerId: 'p1',
      roundId: 'r1',
      type: 'host.judge',
      verdict: { artistCorrect: true, kind: 'halves', titleCorrect: true }
    }

    expect(playerClientMessageSchema.safeParse(judge).success).toBe(false)
    expect(clientMessageSchema.safeParse(judge).success).toBe(true)
  })
})

describe('buzz', () => {
  // Documented as a guarantee, so it gets a test: accepting a client-supplied
  // timestamp is what would make buzz order forgeable.
  it('[protocol] carries no client timestamp', () => {
    const buzzSchema = clientMessageSchema.options.find(
      (option) => option.shape.type.value === 'player.buzz'
    )

    expect(buzzSchema).toBeDefined()
    expect(Object.keys(buzzSchema?.shape ?? {}).toSorted()).toEqual([
      'roundId',
      'type'
    ])
  })
})

describe('a lights tap', () => {
  it('[lights] carries no client timestamp', () => {
    const tapSchema = clientMessageSchema.options.find(
      (option) => option.shape.type.value === 'lights.tap'
    )

    expect(tapSchema).toBeDefined()
    expect(Object.keys(tapSchema?.shape ?? {}).toSorted()).toEqual([
      'cell',
      'roundId',
      'step',
      'type'
    ])
  })

  it('[lights] refuses a cell off the board', () => {
    const tap = { cell: 9, roundId: 'r1', step: 0, type: 'lights.tap' }

    expect(playerClientMessageSchema.safeParse(tap).success).toBe(false)
    expect(
      playerClientMessageSchema.safeParse({ ...tap, cell: 8 }).success
    ).toBe(true)
  })
})

describe('a seat repaint', () => {
  it('[protocol] reads a repaint sent before heads as the round head', () => {
    const repaint = clientMessageSchema.parse({
      colour: 5,
      type: 'player.recolourSeat'
    })

    expect(repaint).toEqual({
      colour: 5,
      head: 'round',
      type: 'player.recolourSeat'
    })
  })

  it('[protocol] keeps the head a repaint asks for', () => {
    expect(
      clientMessageSchema.parse({
        colour: 5,
        head: 'point',
        playerId: 'anna',
        type: 'host.recolourSeat'
      })
    ).toMatchObject({ head: 'point' })
  })
})

describe('free-length fields', () => {
  const roundId = 'r0und1d000'

  it.each([
    { categoryIndex: 0, isStruck: true, roundId, type: 'host.strikeRow' },
    { roundId, type: 'host.splitGroup' },
    {
      itemIndex: 0,
      roundId,
      type: 'host.judgeGroup',
      verdict: { isCorrect: true, kind: 'single' }
    }
  ])('[protocol] caps the answer key of $type', (frame) => {
    const longest = 'a'.repeat(ANSWER_KEY_MAX_LENGTH)
    const keyed = (key: string) => ({
      ...frame,
      groupKey: key,
      key,
      rowKey: key
    })

    expect(clientMessageSchema.safeParse(keyed(longest)).success).toBe(true)
    expect(clientMessageSchema.safeParse(keyed(`${longest}a`)).success).toBe(
      false
    )
  })

  it('[protocol] caps both keys of a think-alike merge', () => {
    const over = 'a'.repeat(ANSWER_KEY_MAX_LENGTH + 1)

    expect(
      clientMessageSchema.safeParse({
        from: over,
        into: 'fridge',
        roundId,
        type: 'host.mergeGroups'
      }).success
    ).toBe(false)
  })

  it('[protocol] caps each team of a draw at a full room', () => {
    const team = (size: number) =>
      Array.from({ length: size }, (_, index) => `player${index}`)

    const drawn = (size: number) =>
      clientMessageSchema.safeParse({
        assignment: [team(size), team(1)],
        type: 'host.drawTeams'
      }).success

    expect(drawn(MAX_PLAYERS_PER_ROOM)).toBe(true)
    expect(drawn(MAX_PLAYERS_PER_ROOM + 1)).toBe(false)
  })
})
