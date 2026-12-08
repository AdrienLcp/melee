import { describe, expect, it } from 'vite-plus/test'

import {
  bankedMostLikelyLines,
  drawMostLikelyLine,
  playedMostLikelyLineId
} from './most-likely-bank'
import bank from './most-likely-bank.json' with { type: 'json' }

describe('the most-likely bank', () => {
  it('[mostlikely] parses every line, each id once, in both languages', () => {
    const lines = bankedMostLikelyLines()
    const ids = lines.map(({ id }) => id)

    expect(lines.length).toBeGreaterThanOrEqual(120)
    expect(new Set(ids).size).toBe(ids.length)

    for (const { id, labels } of lines) {
      expect(labels.en, id).toMatch(/^Who .+\?$/)
      expect(labels.fr, id).toMatch(/\bqui\b.+ \?$/i)
    }
  })

  it('[mostlikely] writes every line in Portuguese ahead of the locale', () => {
    expect(
      bank
        .filter(({ labels }) => !/^Quem .+[^ ]\?$/.test(labels.pt))
        .map(({ id }) => id)
    ).toEqual([])
  })

  it('[mostlikely] writes no French line with “susceptible”, which agrees with nobody yet', () => {
    expect(
      bankedMostLikelyLines()
        .filter(({ labels }) => /susceptible/i.test(labels.fr))
        .map(({ id }) => id)
    ).toEqual([])
  })

  it('[mostlikely] deals a line the room has not heard, and any line once every one has been', () => {
    const lines = bankedMostLikelyLines()
    const [kept, ...rest] = lines

    if (kept === undefined) {
      throw new Error('the bank is empty')
    }

    const allButOne = new Set(rest.map(({ id }) => playedMostLikelyLineId(id)))

    expect(
      drawMostLikelyLine({ isFamilyFriendly: false, playedIds: allButOne })?.id
    ).toBe(kept.id)

    const all = new Set(lines.map(({ id }) => playedMostLikelyLineId(id)))

    expect(
      drawMostLikelyLine({ isFamilyFriendly: false, playedIds: all })
    ).not.toBeNull()
  })

  it('[mostlikely] never deals an adult line to a family-friendly room, the bank spent or not', () => {
    const lines = bankedMostLikelyLines()
    const adult = lines.filter(({ isAdult }) => isAdult)
    const family = lines.filter(({ isAdult }) => !isAdult)

    expect(adult.length).toBeGreaterThan(0)
    expect(family.length).toBeGreaterThanOrEqual(100)

    const familyPlayed = new Set(
      family.map(({ id }) => playedMostLikelyLineId(id))
    )
    const all = new Set(lines.map(({ id }) => playedMostLikelyLineId(id)))

    for (let draw = 0; draw < 200; draw += 1) {
      for (const playedIds of [new Set<string>(), familyPlayed, all]) {
        expect(
          drawMostLikelyLine({ isFamilyFriendly: true, playedIds })?.isAdult
        ).toBe(false)
      }
    }

    expect(
      drawMostLikelyLine({ isFamilyFriendly: false, playedIds: familyPlayed })
        ?.isAdult
    ).toBe(true)
  })
})
