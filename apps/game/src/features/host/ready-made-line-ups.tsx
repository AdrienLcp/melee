import type React from 'react'
import { useId } from 'react'

import type {
  ReadyMadeLineUp,
  ReadyMadeLineUpId
} from '@melee/core/room/ready-made-line-ups'

import { Button } from '@/presentation/components/button'
import { PartyRack } from '@/presentation/components/party-rack'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './ready-made-line-ups.sass'

type ReadyMadeRackProps = {
  /** No socket, so a press would send nothing. */
  isDisabled: boolean
  /** Puts the room on `lineUp`, from its first round. */
  onLoad: (lineUp: ReadyMadeLineUp) => void
}

/**
 * The home page's lids, at the head of a table nobody has decided for yet:
 * one press plans the line-up, and the games it holds are listed in its place.
 */
export const ReadyMadeRack: React.FC<ReadyMadeRackProps> = ({
  isDisabled,
  onLoad
}) => {
  const translate = useTranslate()
  const titleId = useId()

  return (
    <section aria-labelledby={titleId}>
      <VisuallyHidden>
        <h3 id={titleId}>{translate('readyMade.heading')}</h3>
      </VisuallyHidden>
      <PartyRack
        aria-labelledby={titleId}
        pressOf={(lineUp) => ({
          isDisabled,
          onPress: () => {
            onLoad(lineUp)
          }
        })}
      />
    </section>
  )
}

type ReadyMadeNoteProps = {
  id: ReadyMadeLineUpId
  /** Takes the line-up off the table, back to the ready-made choice. */
  onChange: () => void
}

/** Which ready-made line-up the planned games below came from, and the way back to the choice. */
export const ReadyMadeNote: React.FC<ReadyMadeNoteProps> = ({
  id,
  onChange
}) => {
  const translate = useTranslate()

  return (
    <div className='ready-made-note'>
      <p role='status'>
        {translate('readyMade.loaded', {
          name: translate(`readyMade.lineUps.${id}.name`)
        })}
      </p>
      <Button onPress={onChange} size='small' variant='underlined'>
        {translate('readyMade.change')}
      </Button>
    </div>
  )
}
