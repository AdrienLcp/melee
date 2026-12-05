import { normalizeRoomCode } from '@melee/core/room/room-code'

import { NO_TABLE_MARKS } from '@/domain/room/new-room'
import { roomObjectFor } from '@/infrastructure/worker/durable-ports'
import worker from '@/worker'

export { RoomObject, WallPairingObject } from '@/worker'

/**
 * The Worker `worker-object.test.ts` bundles: the deployed one, plus a door
 * that opens a room on a code the test names. The real door draws the code at
 * random, and a room opened on the code a closed one used is the case the
 * suite has to reach.
 */
const REOPEN_PREFIX = '/test/reopen/'

export default {
  fetch: async (request, env, context) => {
    const url = new URL(request.url)
    const code = url.pathname.startsWith(REOPEN_PREFIX)
      ? normalizeRoomCode(url.pathname.slice(REOPEN_PREFIX.length))
      : null

    if (request.method !== 'POST' || code === null) {
      return worker.fetch(request, env, context)
    }

    return Response.json(
      await roomObjectFor(code).open({
        code,
        games: ['buzzer'],
        locale: 'fr',
        marks: NO_TABLE_MARKS
      })
    )
  },
  scheduled: worker.scheduled
} satisfies ExportedHandler<Env>
