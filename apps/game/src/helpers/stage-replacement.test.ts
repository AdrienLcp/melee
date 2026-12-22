import { describe, expect, it } from 'vite-plus/test'

import { playerIdSchema } from '@melee/protocol/identifiers'
import type { RoomPhase } from '@melee/protocol/room'

import {
  type ConsoleStageOnScreen,
  consoleStageLanding,
  lobbyCrossing,
  replacesTheStage,
  type StageOnScreen,
  wallStageLanding
} from './stage-replacement'

const SEAT = playerIdSchema.parse('seat-1')

const onStage = (
  phase: RoomPhase,
  { isPaused = false }: { isPaused?: boolean } = {}
): NonNullable<StageOnScreen> => ({ isPaused, phase, round: null })

const petitBac = ({
  sheetsClosed
}: {
  sheetsClosed: boolean
}): NonNullable<StageOnScreen> => ({
  isPaused: false,
  phase: 'playing',
  round: { content: { kind: 'petitbac', sheetsClosed } }
})

describe('replacesTheStage', () => {
  it('[stage] plays every change of phase, the floor changing hands included', () => {
    expect(
      replacesTheStage({
        from: onStage('lobby'),
        to: onStage('countdown')
      })
    ).toBe(true)
    expect(
      replacesTheStage({
        from: onStage('playing'),
        to: onStage('buzzed')
      })
    ).toBe(true)
    expect(
      replacesTheStage({
        from: onStage('finished'),
        to: onStage('lobby')
      })
    ).toBe(true)
  })

  it('[stage] plays a pause taken and lifted', () => {
    expect(
      replacesTheStage({
        from: onStage('playing'),
        to: onStage('playing', { isPaused: true })
      })
    ).toBe(true)
    expect(
      replacesTheStage({
        from: onStage('playing', { isPaused: true }),
        to: onStage('playing')
      })
    ).toBe(true)
  })

  it("[stage] plays Petit Bac's sheets closing on the vote, inside the round", () => {
    expect(
      replacesTheStage({
        from: petitBac({ sheetsClosed: false }),
        to: petitBac({ sheetsClosed: true })
      })
    ).toBe(true)
    expect(
      replacesTheStage({
        from: petitBac({ sheetsClosed: true }),
        to: petitBac({ sheetsClosed: true })
      })
    ).toBe(false)
  })

  it('[stage] leaves a snapshot that keeps the stage alone, and the first one', () => {
    expect(
      replacesTheStage({
        from: onStage('playing'),
        to: onStage('playing')
      })
    ).toBe(false)
    expect(
      replacesTheStage({
        from: null,
        to: onStage('revealed')
      })
    ).toBe(false)
  })
})

describe('consoleStageLanding', () => {
  const seated = (
    stage: Omit<ConsoleStageOnScreen, 'youId'>
  ): ConsoleStageOnScreen => ({
    ...stage,
    youId: SEAT
  })
  const unseated = (
    stage: Omit<ConsoleStageOnScreen, 'youId'>
  ): ConsoleStageOnScreen => ({
    ...stage,
    youId: null
  })

  it('[stage] fades the skeleton off over the first stage, seated or not', () => {
    expect(
      consoleStageLanding({ from: null, to: unseated(onStage('lobby')) })
    ).toBe('faded-over')
    expect(
      consoleStageLanding({ from: null, to: seated(onStage('playing')) })
    ).toBe('faded-over')
  })

  it('[stage] fades the stage off a copy where a seated console has a race to answer', () => {
    expect(
      consoleStageLanding({
        from: seated(onStage('playing', { isPaused: true })),
        to: seated(onStage('playing'))
      })
    ).toBe('faded-over')
    expect(
      consoleStageLanding({
        from: seated(onStage('buzzed')),
        to: seated(onStage('playing'))
      })
    ).toBe('faded-over')
    expect(
      consoleStageLanding({
        from: seated(onStage('countdown')),
        to: seated(onStage('playing'))
      })
    ).toBe('faded-over')
  })

  it('[stage] swaps every other replacement, and every one on a console with no seat', () => {
    expect(
      consoleStageLanding({
        from: seated(onStage('playing')),
        to: seated(onStage('playing', { isPaused: true }))
      })
    ).toBe('swapped')
    expect(
      consoleStageLanding({
        from: seated(onStage('playing')),
        to: seated(onStage('revealed'))
      })
    ).toBe('swapped')
    expect(
      consoleStageLanding({
        from: unseated(onStage('playing', { isPaused: true })),
        to: unseated(onStage('playing'))
      })
    ).toBe('swapped')
  })

  it("[stage] swaps Petit Bac's vote in on a seated console, since it opens no race", () => {
    expect(
      consoleStageLanding({
        from: seated(petitBac({ sheetsClosed: false })),
        to: seated(petitBac({ sheetsClosed: true }))
      })
    ).toBe('swapped')
  })

  it('[stage] draws a snapshot that keeps the stage', () => {
    expect(
      consoleStageLanding({
        from: seated(onStage('playing')),
        to: seated(onStage('playing'))
      })
    ).toBe('drawn')
  })
})

describe('wallStageLanding', () => {
  it('[stage] fades the skeleton off over the first view', () => {
    expect(
      wallStageLanding({
        from: null,
        to: onStage('lobby')
      })
    ).toBe('faded-over')
  })

  it('[stage] draws a snapshot that keeps the stage', () => {
    expect(
      wallStageLanding({
        from: onStage('lobby'),
        to: onStage('lobby')
      })
    ).toBe('drawn')
  })

  it("[stage] swaps Petit Bac's vote in", () => {
    expect(
      wallStageLanding({
        from: petitBac({ sheetsClosed: false }),
        to: petitBac({ sheetsClosed: true })
      })
    ).toBe('swapped')
  })
})

describe('lobbyCrossing', () => {
  it('[stage] says which way a table goes through the door of its lobby', () => {
    expect(
      lobbyCrossing({ from: onStage('lobby'), to: onStage('countdown') })
    ).toBe('lobby-left')
    expect(
      lobbyCrossing({ from: onStage('finished'), to: onStage('lobby') })
    ).toBe('lobby-reached')
  })

  it('[stage] says nothing of a round going on, a lobby that stays or a first view', () => {
    expect(
      lobbyCrossing({ from: onStage('playing'), to: onStage('revealed') })
    ).toBeUndefined()
    expect(
      lobbyCrossing({ from: onStage('lobby'), to: onStage('lobby') })
    ).toBeUndefined()
    expect(lobbyCrossing({ from: null, to: onStage('lobby') })).toBeUndefined()
  })
})
