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
import { useOwnLines } from './use-own-lines'

type ImportOutcome =
  | { evenings: number; lines: number; status: 'imported' }
  | { status: 'idle' }
  | { status: 'refused' }

type SavedEveningsTransferProps = {
  evenings: readonly SavedEvening[]
  /** Folds the evenings a file carried in among the kept ones. */
  onImport: (evenings: readonly SavedEvening[]) => void
}

/**
 * Carries what this host spent effort on — the kept line-ups and the lines
 * they wrote ahead — to another machine as one file, and folds such a file in
 * here without losing anything already kept.
 */
export const SavedEveningsTransfer: React.FC<SavedEveningsTransferProps> = ({
  evenings,
  onImport
}) => {
  const translate = useTranslate()
  const challengeLines = useOwnLines('challenge')
  const mostlikelyLines = useOwnLines('mostlikely')
  const thinkalikeLines = useOwnLines('thinkalike')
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
      <p className='hint'>{translate('host.saved.transferHint')}</p>
      <div className='presses'>
        <Button
          isDisabled={
            evenings.length === 0 &&
            challengeLines.length === 0 &&
            mostlikelyLines.length === 0 &&
            thinkalikeLines.length === 0
          }
          onPress={() => {
            saveTextFile({
              name: translate('host.saved.exportFileName'),
              text: hostExportText({
                challengeLines,
                mostlikelyLines,
                savedEvenings: evenings,
                thinkalikeLines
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
