import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { DEFAULT_LIGHTS_SETTINGS } from '@melee/protocol/game'
import { healthResponseSchema } from '@melee/protocol/http'
import {
  DEFAULT_MODE_SETTINGS,
  DEFAULT_ROOM_SETTINGS,
  type RoomSettings
} from '@melee/protocol/room'
import { API_ROUTES } from '@melee/protocol/routes'

import { startRoomHarness } from './node-room-harness'
import {
  errorsIn,
  hostView,
  type RoomHarness,
  ticked,
  waitFor
} from './room-harness'

vi.mock('@/infrastructure/music/deezer-client', async () => {
  const { deezerClientStub } = await import('./room-harness')

  return deezerClientStub()
})

const trialSwitch = vi.hoisted(() => ({ isOn: false }))

vi.mock('@/env', async (importOriginal) => {
  const { env } = await importOriginal<typeof import('@/env')>()

  return {
    env: {
      ...env,
      get TRIAL_GAMES() {
        return trialSwitch.isOn
      }
    }
  }
})

// No game is on trial between two trial games, so one is put there for the
// suite: what is checked is the switch, not the list it holds today.
vi.mock('@melee/protocol/game', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@melee/protocol/game')>()),
  trialGames: ['lights']
}))

const LIGHTS_GAME: RoomSettings = ticked({
  ...DEFAULT_ROOM_SETTINGS,
  game: DEFAULT_LIGHTS_SETTINGS,
  mode: DEFAULT_MODE_SETTINGS.tap,
  roundCount: null
})

let room: RoomHarness

beforeEach(async () => {
  room = await startRoomHarness()
})

afterEach(async () => {
  trialSwitch.isOn = false
  await room.stop()
})

const openRoomOn = (games: readonly string[]) =>
  fetch(`http://${room.origin}${API_ROUTES.rooms}`, {
    body: JSON.stringify({ games }),
    headers: { 'content-type': 'application/json' },
    method: 'POST'
  })

const healthSays = async () =>
  healthResponseSchema.parse(
    await (await fetch(`http://${room.origin}${API_ROUTES.health}`)).json()
  ).offersTrialGames

/** Sends `LIGHTS_GAME` from a console in the lobby, and what it answered. */
const tickTrialGame = async () => {
  const { host } = await room.openRoom()
  const errorsBefore = errorsIn(host).length

  host.send({ settings: LIGHTS_GAME, type: 'host.updateSettings' })
  await waitFor(
    () =>
      errorsIn(host).length > errorsBefore ||
      hostView(host)?.settings.game?.kind === 'lights',
    'the settings to be answered'
  )

  return { errors: errorsIn(host).slice(errorsBefore), host }
}

describe('the trial switch off, as on production', () => {
  it('[trial] tells the browser the games on trial are not offered', async () => {
    expect(await healthSays()).toBe(false)
  })

  it('[trial] refuses a room opened on a game on trial', async () => {
    const response = await openRoomOn(['lights'])

    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({ code: 'invalid_input' })
  })

  it('[trial] still opens a room on a game from the shelf', async () => {
    expect((await openRoomOn(['blindtest'])).status).toBe(201)
  })

  it('[trial] refuses a settings frame naming a game on trial', async () => {
    const { errors, host } = await tickTrialGame()

    expect(errors.map(({ code }) => code)).toEqual(['invalid_message'])
    expect(
      hostView(host)?.settings.lineUp.some(({ kind }) => kind === 'lights')
    ).toBe(false)
  })
})

describe('the trial switch on, as on staging', () => {
  beforeEach(() => {
    trialSwitch.isOn = true
  })

  it('[trial] tells the browser the games on trial are offered', async () => {
    expect(await healthSays()).toBe(true)
  })

  it('[trial] opens a room on a game on trial', async () => {
    expect((await openRoomOn(['lights'])).status).toBe(201)
  })

  it('[trial] plays a settings frame naming a game on trial', async () => {
    const { errors, host } = await tickTrialGame()

    expect(errors).toEqual([])
    expect(hostView(host)?.settings.game?.kind).toBe('lights')
  })
})
