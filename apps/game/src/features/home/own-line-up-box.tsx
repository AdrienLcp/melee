import type React from 'react'
import { useRef } from 'react'
import { Button, Link } from 'react-aria-components'

import { gameOfEntry } from '@melee/core/room/ready-made-line-ups'
import type { LineUpColour, SavedEvening } from '@melee/core/room/saved-evening'
import { cardOf } from '@melee/core/room/shelf-cards'

import { useEveningFragment } from '@/features/host/use-evening-fragment'
import { keyedRepeats } from '@/helpers/keyed-repeats'
import {
  composePathFor,
  eveningUrlFor,
  newTablePathFor
} from '@/infrastructure/router/navigation'
import {
  ArrowIcon,
  CheckIcon,
  CopyLinkIcon,
  CrossIcon,
  FaultIcon,
  RenameIcon
} from '@/presentation/components/icons'
import { CutNameTip, LabelTip } from '@/presentation/components/label-tip'
import { LineUpColourPress } from '@/presentation/components/line-up-colour-press'
import { PendingGlyph } from '@/presentation/components/pending-glyph'
import { TableOpener } from '@/presentation/components/table-ticket'
import { COPY_OUTCOME_KEYS, useCopy } from '@/presentation/components/use-copy'
import { useI18n, useTranslate } from '@/presentation/i18n/i18n-provider'

import {
  RemovedSocket,
  type TicketRemoval,
  useRemovalFocus
} from './line-up-ticket'

import './own-line-up-box.sass'

type OwnLineUpBoxProps = {
  /** The evening the host kept, as it stands now, its colour included. */
  evening: SavedEvening
  /** When its last table was played, or `null` for one never played. */
  meta: string | null
  onRecolour: (colour: LineUpColour | null) => void
  removal: TicketRemoval
}

/**
 * An evening the host kept, as a lid printed in the colour they gave it —
 * the ready-made lids' grammar, so theirs stand beside the app's at the same
 * weight: a tick per entry in its game's spine, its name, when it was last
 * played and an _Open →_ pill, the whole lid a link to a table opened on it.
 * The colour, the pencil that opens it on the compose page, the link that
 * shares it and the cross that takes it off sit at its foot, presses of their
 * own above the lid's.
 */
export const OwnLineUpBox: React.FC<OwnLineUpBoxProps> = ({
  evening,
  meta,
  onRecolour,
  removal
}) => {
  const translate = useTranslate()
  const { locale } = useI18n()
  const eveningFragment = useEveningFragment(evening)
  const href =
    eveningFragment === undefined
      ? undefined
      : newTablePathFor({ door: 'lineUp', eveningFragment })
  const { copy, outcome, state } = useCopy()
  const { openRef, putBackRef } = useRemovalFocus(removal.isRemoved)
  const { colour = null, name } = evening
  const nameRef = useRef<HTMLSpanElement>(null)

  return (
    <TableOpener opener={`own-${href ?? name}`}>
      {(onPressStart) => (
        <div
          className='own-line-up-box'
          data-coloured={colour !== null || undefined}
          data-removed={removal.isRemoved || undefined}
          style={
            colour === null
              ? undefined
              : { '--line-up': `var(--line-up-${colour})` }
          }
        >
          <CutNameTip name={name} nameRef={nameRef}>
            <Link
              className='open'
              href={href}
              onPressStart={onPressStart}
              ref={openRef}
            >
              <span aria-hidden='true' className='ticks'>
                {keyedRepeats(
                  evening.lineUp.map((entry) => cardOf(gameOfEntry(entry)))
                ).map(({ key, value: card }) => (
                  <span
                    key={key}
                    style={{ '--spine': `var(--spine-${card})` }}
                  />
                ))}
              </span>
              <span className='name' ref={nameRef}>
                {name}
              </span>
              {meta !== null && <span className='meta'>{meta}</span>}
              <span aria-hidden='true' className='go'>
                <span className='go-word'>{translate('readyMade.open')}</span>
                <PendingGlyph>
                  <ArrowIcon />
                </PendingGlyph>
              </span>
            </Link>
          </CutNameTip>
          <div className='tools'>
            <LineUpColourPress
              colour={colour}
              name={name}
              onChange={onRecolour}
            />
            <LabelTip isShown label={translate('home.yourLineUps.editTip')}>
              <Link
                aria-label={translate('home.yourLineUps.edit', { name })}
                className='token'
                href={composePathFor(name)}
              >
                <RenameIcon />
              </Link>
            </LabelTip>
            <LabelTip
              isShown
              label={translate(
                state === 'idle' ? 'invite.copyLink' : COPY_OUTCOME_KEYS[state]
              )}
            >
              <Button
                aria-label={
                  state === 'idle'
                    ? translate('home.yourLineUps.copyLink', { name })
                    : translate(COPY_OUTCOME_KEYS[state])
                }
                className='token copy-link'
                data-outcome={outcome}
                onPress={() => {
                  if (eveningFragment !== undefined) {
                    void copy(eveningUrlFor({ eveningFragment, locale }))
                  }
                }}
              >
                {state === 'copied' ? (
                  <CheckIcon />
                ) : state === 'failed' ? (
                  <FaultIcon />
                ) : (
                  <CopyLinkIcon />
                )}
              </Button>
            </LabelTip>
            <LabelTip isShown label={translate('home.yourLineUps.removeTip')}>
              <Button
                aria-label={translate('home.yourLineUps.remove', { name })}
                className='token remove'
                onPress={removal.onRemove}
              >
                <CrossIcon />
              </Button>
            </LabelTip>
          </div>
          <RemovedSocket
            name={name}
            onPutBack={removal.onPutBack}
            ref={putBackRef}
          />
        </div>
      )}
    </TableOpener>
  )
}
