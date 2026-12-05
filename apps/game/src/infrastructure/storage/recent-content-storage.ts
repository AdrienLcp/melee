import { writeStoredJson } from '@adrienlcp/safe-storage'

import {
  RECENT_CONTENT_MAX,
  recentContentIdsSchema
} from '@melee/protocol/recent-content'

import { readStoredWithSchema } from './read-stored-with-schema'

/** What this console's last tables dealt from the banks, newest last. */
export const RECENT_CONTENT_KEY = 'melee:recent-content'

/** Unreadable reads as none: the next table then draws as a first one would. */
export const readRecentContent = (): string[] => {
  const stored = readStoredWithSchema({
    key: RECENT_CONTENT_KEY,
    schema: recentContentIdsSchema
  })

  return stored.status === 'success' ? (stored.data ?? []) : []
}

/**
 * `played` moved to the newest end, whatever of it was kept already, and the
 * oldest dropped past `RECENT_CONTENT_MAX`. A table's list is whole on every
 * view, so merging the same one twice changes nothing.
 */
export const mergedRecentContent = ({
  kept,
  played
}: {
  kept: readonly string[]
  played: readonly string[]
}): string[] => {
  const playedIds = new Set(played)

  return [...kept.filter((id) => !playedIds.has(id)), ...played].slice(
    -RECENT_CONTENT_MAX
  )
}

export const rememberPlayedContent = (played: readonly string[]): void => {
  const kept = readRecentContent()
  const merged = mergedRecentContent({ kept, played })

  if (merged.join('\n') !== kept.join('\n')) {
    writeStoredJson({ key: RECENT_CONTENT_KEY, value: merged })
  }
}
