import type React from 'react'
import { useState } from 'react'
import { FileTrigger } from 'react-aria-components'

import type { SavedEvening } from '@melee/core/room/saved-evening'

import { saveTextFile } from '@/infrastructure/browser'
import { hostExportText } from '@/infrastructure/storage/host-export-file'
import { Button } from '@/presentation/components/button'
import { ExportIcon, ImportIcon } from '@/presentation/components/icons'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { useHostImport } from './use-host-import'

type ImportOutcome =
  | { evenings: number; lines: number; status: 'imported' }
  | { status: 'idle' }
  | { status: 'refused' }

type SavedEveningsTransferProps = {
  /** The evening the table is on, which the file carries; `null` before a game is chosen. */
  current: SavedEvening | null
  /** Folds the evenings a file carried in among the kept ones. */
  onImport: (evenings: readonly SavedEvening[]) => void
}

/**
 * Carries the evening on the table to another machine as a file, and folds
 * such a file in here — any host export, older ones holding every kept
 * evening and lines written ahead included — without losing anything kept.
 */
export const SavedEveningsTransfer: React.FC<SavedEveningsTransferProps> = ({
  current,
  onImport
}) => {
  const translate = useTranslate()
  const [outcome, setOutcome] = useState<ImportOutcome>({ status: 'idle' })

  const readImport = useHostImport(onImport)

  const importFile = async (file: File) => {
    const read = await readImport(file)

    setOutcome(
      read.status === 'imported'
        ? {
            evenings: read.evenings.length,
            lines: read.lines,
            status: 'imported'
          }
        : read
    )
  }

  return (
    <div className='transfer'>
      <div className='presses'>
        <Button
          isDisabled={current === null}
          onPress={() => {
            if (current === null) {
              return
            }

            saveTextFile({
              name: `${current.name}.json`,
              text: hostExportText({
                challengeLines: [],
                mostlikelyLines: [],
                savedEvenings: [current],
                thinkalikeLines: []
              })
            })
          }}
          variant='outlined'
        >
          <ExportIcon />
          {translate('host.saved.export')}
        </Button>
        <FileTrigger
          acceptedFileTypes={['application/json', '.json']}
          onSelect={(files) => {
            const file = files?.[0]

            if (file !== undefined) {
              void importFile(file)
            }
          }}
        >
          <Button variant='outlined'>
            <ImportIcon />
            {translate('host.saved.import')}
          </Button>
        </FileTrigger>
      </div>
      <p className='outcome' role='status'>
        {outcome.status === 'imported' &&
          translate('host.saved.imported', {
            evenings: outcome.evenings,
            lines: outcome.lines
          })}
        {outcome.status === 'refused' && translate('host.saved.importRefused')}
      </p>
    </div>
  )
}
