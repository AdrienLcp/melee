import { describe, expect, it } from 'vite-plus/test'

import {
  forgetWallKeys,
  freeWallNumber,
  isWallKeyOf,
  keepWallKey,
  MAX_WALL_KEYS,
  speakingWallOf
} from './room-walls'

const wall = ({
  id,
  isSpeaker = false,
  number
}: {
  id: string
  isSpeaker?: boolean
  number: number
}) => ({ isSpeaker, number, sessionId: id })

describe('the speaking wall', () => {
  const one = wall({ id: 'one', number: 1 })
  const two = wall({ id: 'two', isSpeaker: true, number: 2 })
  const three = wall({ id: 'three', number: 3 })

  it('[speaker] is the wall the host picked while it is there', () => {
    expect(
      speakingWallOf({
        choice: { kind: 'wall', wallId: 'three' },
        walls: [one, two, three]
      })
    ).toBe(three)
  })

  it('[speaker] stays with the wall already sounding when the pick is gone', () => {
    expect(
      speakingWallOf({
        choice: { kind: 'wall', wallId: 'gone' },
        walls: [one, two, three]
      })
    ).toBe(two)
  })

  it('[speaker] falls to the first wall when none is sounding', () => {
    expect(speakingWallOf({ choice: null, walls: [one, three] })).toBe(one)
  })

  it('[speaker] is no wall when the host picked the console', () => {
    expect(
      speakingWallOf({ choice: { kind: 'console' }, walls: [one, two] })
    ).toBeNull()
  })

  it('[speaker] keeps one wall answering for the clip when every screen sounds', () => {
    expect(
      speakingWallOf({ choice: { kind: 'everywhere' }, walls: [one, two] })
    ).toBe(two)
  })

  it('[speaker] is no wall when there is none', () => {
    expect(speakingWallOf({ choice: null, walls: [] })).toBeNull()
  })
})

describe('a wall number', () => {
  it('[speaker] starts at one', () => {
    expect(freeWallNumber([])).toBe(1)
  })

  it('[speaker] fills the lowest gap a wall that left made', () => {
    expect(freeWallNumber([{ number: 1 }, { number: 3 }])).toBe(2)
  })
})

describe('wall keys', () => {
  it('[wall] admits the keys the room handed out until the host lets the walls go', () => {
    const room = { wallKeyDigests: [] }

    keepWallKey(room, 'digest-of-the-first-key')

    expect(isWallKeyOf({ digest: 'digest-of-the-first-key', room })).toBe(true)
    expect(isWallKeyOf({ digest: 'digest-of-another-key', room })).toBe(false)

    forgetWallKeys(room)

    expect(isWallKeyOf({ digest: 'digest-of-the-first-key', room })).toBe(false)
  })

  it('[wall] keeps the newest keys when a host pairs more screens than a room hangs', () => {
    const room = { wallKeyDigests: [] }

    for (let index = 0; index <= MAX_WALL_KEYS; index++) {
      keepWallKey(room, `digest-${index}`)
    }

    expect(room.wallKeyDigests).toHaveLength(MAX_WALL_KEYS)
    expect(isWallKeyOf({ digest: 'digest-0', room })).toBe(false)
    expect(isWallKeyOf({ digest: `digest-${MAX_WALL_KEYS}`, room })).toBe(true)
  })
})
