import { QRCodeSVG } from 'qrcode.react'
import type React from 'react'
import { useState } from 'react'

import type { ReadyMadeLineUpId } from '@melee/core/room/ready-made-line-ups'

import {
  CANONICAL_ORIGIN,
  newTablePathFor,
  scannedUrlOf
} from '@/infrastructure/router/navigation'
import { hasRunTable } from '@/infrastructure/storage/preferences-storage'
import { ArrowIcon } from '@/presentation/components/icons'
import { Link } from '@/presentation/components/link'
import { TableOpener } from '@/presentation/components/table-ticket'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './open-table-door.sass'

/** A code of the right shape for the picture: drawn, and never looked up. */
const PICTURED_CODE = 'KWRH'

/**
 * The line-up the door opens: the one nobody has to explain until this device
 * has run a table to its first reveal, the best-of from then on.
 */
const lineUpToOpen = (): ReadyMadeLineUpId =>
  hasRunTable() ? 'bestOf' : 'firstGame'

/**
 * The host's door of the first screen: one press, and a table ready to play —
 * never an empty lobby, never the whole shelf. On a first visit it is a panel
 * showing what the press gives, a code and a square to scan; the picture is
 * for the eye alone, and a device that has been at a table is shown the plain
 * press without it (`data-returning`, set ahead of the first paint).
 */
export const OpenTableDoor: React.FC = () => {
  const translate = useTranslate()
  const [readyMade] = useState(lineUpToOpen)

  return (
    <TableOpener opener='open-table-door'>
      {(onPressStart) => (
        <Link
          className='open-table-door'
          href={newTablePathFor({ door: 'readyMade', readyMade })}
          icon={<ArrowIcon />}
          onPressStart={onPressStart}
          size='large'
        >
          {translate('join.host.action')}
          <span aria-hidden='true' className='door-picture'>
            <span className='code-token'>{PICTURED_CODE}</span>
            <span className='qr-card'>
              <QRCodeSVG
                bgColor='transparent'
                fgColor='currentColor'
                marginSize={0}
                size={256}
                value={scannedUrlOf(CANONICAL_ORIGIN)}
              />
            </span>
          </span>
        </Link>
      )}
    </TableOpener>
  )
}
