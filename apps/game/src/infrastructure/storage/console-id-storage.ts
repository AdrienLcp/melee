import { writeStoredJson } from '@adrienlcp/safe-storage'
import { z } from 'zod'

import { newConsoleId } from '@melee/core/room/session-id'

import { readStoredWithSchema } from './read-stored-with-schema'

/** The id a device opening tables gives the ledger, so `/admin` reads its tables as one session. */
export const CONSOLE_ID_KEY = 'melee:console-id'

/** Thirteen months, the ledger's own retention: an id never outlives the rows it groups. */
const CONSOLE_ID_LIFETIME_MS = 396 * 86_400_000

const storedConsoleIdSchema = z.object({
  drawnAt: z.number().int(),
  id: z.string()
})

/**
 * This device's id, drawn on its first table and drawn again once it is
 * thirteen months old. `null` when storage is out of reach: an id that cannot
 * be kept would make every table a session of its own.
 */
export const readConsoleId = ({ now }: { now: number }): string | null => {
  const stored = readStoredWithSchema({
    key: CONSOLE_ID_KEY,
    schema: storedConsoleIdSchema
  })

  if (stored.status === 'success' && stored.data !== null) {
    if (now - stored.data.drawnAt < CONSOLE_ID_LIFETIME_MS) {
      return stored.data.id
    }
  }

  const drawn = { drawnAt: now, id: newConsoleId() }
  const kept = writeStoredJson({ key: CONSOLE_ID_KEY, value: drawn })

  return kept.status === 'success' ? drawn.id : null
}
