import { useState } from 'react'

import { isSameLineUp, withTablesMovedTo } from '@melee/core/room/recent-tables'
import {
  isSameName,
  type SavedEvening,
  withEveningSaved,
  withEveningsImported,
  withoutEvening
} from '@melee/core/room/saved-evening'

import {
  readStoredRecentTables,
  readStoredSavedEvenings,
  writeStoredRecentTables,
  writeStoredSavedEvenings
} from '@/infrastructure/storage/preferences-storage'

const storedEvenings = (): readonly SavedEvening[] => {
  const stored = readStoredSavedEvenings()

  return stored.status === 'success' ? stored.data : []
}

/**
 * The evenings this host kept on this machine, and the ways the list
 * changes — an evening kept again changed takes the tables that played it
 * along. Written through on every change, so a console closed straight after
 * keeping one has kept it.
 */
export const useSavedEvenings = () => {
  const [evenings, setEvenings] = useState(storedEvenings)

  const keep = (next: readonly SavedEvening[]) => {
    setEvenings(next)
    writeStoredSavedEvenings(next)
  }

  return {
    evenings,
    forget: (name: string) => {
      keep(withoutEvening({ evenings, name }))
    },
    importEvenings: (imported: readonly SavedEvening[]) => {
      keep(withEveningsImported({ evenings, imported }))
    },
    /** Keeps `evening` in place of the one kept as `replacing`, its own name unless renamed. */
    save: (evening: SavedEvening, replacing = evening.name) => {
      const kept =
        evenings.find((saved) => isSameName(saved.name, replacing)) ??
        evenings.find((saved) => isSameName(saved.name, evening.name))
      const recents = readStoredRecentTables()

      // Kept again changed, it is still the evening its tables played.
      if (
        kept !== undefined &&
        !isSameLineUp({ left: kept, right: evening }) &&
        recents.status === 'success'
      ) {
        writeStoredRecentTables(
          withTablesMovedTo({ from: kept, recents: recents.data, to: evening })
        )
      }

      keep(withEveningSaved({ evening, evenings, replacing }))
    }
  }
}
