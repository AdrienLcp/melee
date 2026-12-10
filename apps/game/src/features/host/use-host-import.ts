import { withOwnLinesImported } from '@melee/core/challenge/own-lines-import'
import type { SavedEvening } from '@melee/core/room/saved-evening'

import { readFileText } from '@/infrastructure/browser'
import { parseHostExport } from '@/infrastructure/storage/host-export-file'
import { OWN_LINES_MAX } from '@/infrastructure/storage/own-lines-storage'

import { setOwnLines, useOwnLines } from './use-own-lines'

export type HostImportOutcome =
  | {
      /** The evenings the file carried, as they were folded in. */
      evenings: readonly SavedEvening[]
      /** How many lines written ahead it added. */
      lines: number
      status: 'imported'
    }
  | { status: 'refused' }

/**
 * Reads a host export file and folds it in here without losing anything
 * already kept: its evenings through `onImport`, its lines written ahead
 * straight into their games' own.
 */
export const useHostImport = (
  onImport: (evenings: readonly SavedEvening[]) => void
): ((file: File) => Promise<HostImportOutcome>) => {
  const challengeLines = useOwnLines('challenge')
  const mostlikelyLines = useOwnLines('mostlikely')
  const thinkalikeLines = useOwnLines('thinkalike')

  return async (file) => {
    const text = await readFileText(file)
    const read = text.status === 'success' ? parseHostExport(text.data) : text

    if (read.status === 'failure') {
      return { status: 'refused' }
    }

    const challenge = withOwnLinesImported({
      imported: read.data.challengeLines,
      lines: challengeLines,
      max: OWN_LINES_MAX
    })
    const mostlikely = withOwnLinesImported({
      imported: read.data.mostlikelyLines,
      lines: mostlikelyLines,
      max: OWN_LINES_MAX
    })
    const thinkalike = withOwnLinesImported({
      imported: read.data.thinkalikeLines,
      lines: thinkalikeLines,
      max: OWN_LINES_MAX
    })

    onImport(read.data.savedEvenings)
    setOwnLines({ game: 'challenge', lines: challenge })
    setOwnLines({ game: 'mostlikely', lines: mostlikely })
    setOwnLines({ game: 'thinkalike', lines: thinkalike })

    return {
      evenings: read.data.savedEvenings,
      lines:
        challenge.length +
        mostlikely.length +
        thinkalike.length -
        challengeLines.length -
        mostlikelyLines.length -
        thinkalikeLines.length,
      status: 'imported'
    }
  }
}
