import { exports } from 'cloudflare:workers'

import type { RoomCode } from '@melee/protocol/identifiers'

import { generateRoomCode } from '@melee/core/room/room-code'

import { env as serverEnv } from '@/env'
import type { RoomDoor, WallPairings } from '@/infrastructure/http/http-ports'
import { newWallPairingCode, newWallSecret } from '@/infrastructure/ids'
import { logger } from '@/infrastructure/logging/logger'

/**
 * A code is drawn, and the object it names refuses when it already holds a
 * room, so uniqueness needs no registry. 28^4 codes against a handful of live
 * rooms makes a second attempt a curiosity.
 */
const MAX_CODE_ATTEMPTS = 20

/**
 * Every object is created in the European Union and stores its state there
 * alone: a room holds nicknames, answers and session ids. A jurisdiction is an
 * id space of its own, so the same name outside it is a different object —
 * which is why no call may reach a namespace except through here. The local
 * runtime implements no jurisdiction, and runs with `none`.
 */
const inJurisdiction = <T extends Rpc.DurableObjectBranded | undefined>(
  namespace: DurableObjectNamespace<T>
): DurableObjectNamespace<T> =>
  serverEnv.DURABLE_OBJECT_JURISDICTION === 'none'
    ? namespace
    : namespace.jurisdiction(serverEnv.DURABLE_OBJECT_JURISDICTION)

const rooms = () => inJurisdiction(exports.RoomObject)

const wallPairings = () => inJurisdiction(exports.WallPairingObject)

export const roomObjectFor = (code: RoomCode) => {
  const namespace = rooms()

  return namespace.get(namespace.idFromName(code))
}

const wallPairingObjectFor = (pairingCode: string) => {
  const namespace = wallPairings()

  return namespace.get(namespace.idFromName(pairingCode))
}

export const durableRoomDoor: RoomDoor = {
  clipUrl: ({ clipId, code }) => roomObjectFor(code).clipUrl(clipId),
  issueWallKey: ({ code, hostToken }) =>
    roomObjectFor(code).issueWallKey(hostToken),
  openRoom: async ({ games, locale, marks }) => {
    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
      const code = generateRoomCode()
      const opened = await roomObjectFor(code).open({
        code,
        games,
        locale,
        marks
      })

      if (opened !== null) {
        return opened
      }
    }

    logger.error('Exhausted room code attempts')

    return null
  },
  roomExists: (code) => roomObjectFor(code).exists()
}

export const durableWallPairings: WallPairings = {
  collect: ({ pairingCode, secret }) =>
    wallPairingObjectFor(pairingCode).collect(secret),
  isLive: (pairingCode) => wallPairingObjectFor(pairingCode).isLive(),
  open: async () => {
    const secret = newWallSecret()

    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
      const pairingCode = newWallPairingCode()

      if (await wallPairingObjectFor(pairingCode).open(secret)) {
        return { pairingCode, secret }
      }
    }

    return null
  },
  pair: ({ pairingCode, roomCode, wallKey }) =>
    wallPairingObjectFor(pairingCode).pair({ roomCode, wallKey })
}
