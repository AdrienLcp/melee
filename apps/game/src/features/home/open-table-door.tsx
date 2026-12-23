import { QRCodeSVG } from 'qrcode.react'
import type React from 'react'

import {
  CANONICAL_ORIGIN,
  newTablePathFor,
  scannedUrlOf
} from '@/infrastructure/router/navigation'
import { ArrowIcon } from '@/presentation/components/icons'
import { Link } from '@/presentation/components/link'
import { TableOpener } from '@/presentation/components/table-ticket'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './open-table-door.sass'

/** A code of the right shape for the picture: drawn, and never looked up. */
const PICTURED_CODE = 'KWRH'

/**
 * The host's door of the first screen: one press, and a table ready to play —
 * never an empty lobby, never the whole shelf. It opens the line-up nobody
 * has to explain until this device has run a table to its first reveal, the
 * best-of from then on.
 *
 * Both doors are in the page and the stylesheet shows one, by the marks
 * `stored-shelf-marks.ts` sets on the root ahead of the first paint: the
 * served page, written before any device is known, then never offers a host
 * the first game for the time the app takes to load. On a first visit the
 * door is a panel showing what the press gives, a code and a square to scan;
 * the picture is for the eye alone, and the best-of's door has none, since a
 * device that has run a table is never shown the panel.
 */
export const OpenTableDoor: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <TableOpener opener='open-table-door'>
        {(onPressStart) => (
          <Link
            className='open-table-door'
            href={newTablePathFor({
              door: 'readyMade',
              readyMade: 'firstGame'
            })}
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
      <TableOpener opener='open-table-door-best-of'>
        {(onPressStart) => (
          <Link
            className='open-table-door best-of'
            href={newTablePathFor({ door: 'readyMade', readyMade: 'bestOf' })}
            icon={<ArrowIcon />}
            onPressStart={onPressStart}
            size='large'
          >
            {translate('join.host.action')}
          </Link>
        )}
      </TableOpener>
    </>
  )
}
