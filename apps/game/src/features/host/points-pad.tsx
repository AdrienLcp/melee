import type React from 'react'
import { useState } from 'react'
import {
  Button as AriaButton,
  Group,
  Input,
  Label,
  Text,
  TextField
} from 'react-aria-components'

import { Button } from '@/presentation/components/button'
import { EraseIcon } from '@/presentation/components/icons'
import { VisuallyHidden } from '@/presentation/components/visually-hidden'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import type { PointsRow } from './points-rows'

import './points-pad.sass'

const DIGIT_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0']

type PointsPadProps = {
  /** Whether a press reaches the room: a closed socket greys the presses out. */
  isLive: boolean
  /** Moves the standing by a signed amount, in points or in cases on a track. */
  onChange: (amount: number) => void
  /** Called once a typed amount is sent; a `−1` or a `+1` is pressed several times in a row. */
  onDone: () => void
  row: PointsRow
  /** The score or the case, as the row prints it. */
  standing: React.ReactNode
}

/**
 * Points by hand, or cases on a track: one at a time either side of the
 * standing, or any amount typed, then given or taken. The pad is drawn so a
 * phone never raises a keyboard over the press that sends; a computer types in
 * the same field.
 */
export const PointsPad: React.FC<PointsPadProps> = ({
  isLive,
  onChange,
  onDone,
  row,
  standing
}) => {
  const translate = useTranslate()
  const [typed, setTyped] = useState('')
  const amount = Number(typed)
  const canTake = isLive && row.canTake
  const canGive = isLive && row.canGive

  const type = (text: string) => {
    const figure = Number(text.replaceAll(/\D/g, ''))

    setTyped(figure === 0 ? '' : String(Math.min(figure, row.most)))
  }
  const send = (signed: number) => {
    onChange(signed)
    onDone()
  }

  return (
    <div className='points-pad'>
      <div className='by-one'>
        <Button
          aria-label={row.takeLabel}
          isDisabled={!canTake}
          onPress={() => {
            onChange(-1)
          }}
          variant='outlined'
        >
          {translate('host.points.oneLess')}
        </Button>
        <span className='standing'>{standing}</span>
        <Button
          aria-label={row.giveLabel}
          isDisabled={!canGive}
          onPress={() => {
            onChange(1)
          }}
          variant='outlined'
        >
          {translate('host.points.oneMore')}
        </Button>
      </div>
      <TextField
        autoFocus
        className='amount'
        inputMode='none'
        onChange={type}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && amount > 0 && canGive) {
            send(amount)
          }
        }}
        value={typed}
      >
        <VisuallyHidden>
          <Label>{translate('host.points.amount')}</Label>
        </VisuallyHidden>
        <Input autoComplete='off' placeholder='0' />
        <Text slot='description'>
          {translate(
            row.pawnCase === null ? 'host.points.unit' : 'board.setting.unit'
          )}
        </Text>
      </TextField>
      <Group aria-label={translate('host.points.amount')} className='keys'>
        {DIGIT_KEYS.map((digits) => (
          <AriaButton
            className='key'
            key={digits}
            onPress={() => {
              type(typed + digits)
            }}
          >
            {digits}
          </AriaButton>
        ))}
        <AriaButton
          aria-label={translate('host.points.erase')}
          className='key'
          onPress={() => {
            type(typed.slice(0, -1))
          }}
        >
          <EraseIcon />
        </AriaButton>
      </Group>
      <div className='sends'>
        <Button
          isDisabled={!canTake || amount === 0}
          onPress={() => {
            send(-amount)
          }}
          variant='outlined'
        >
          {translate('host.points.remove')}
        </Button>
        <Button
          isDisabled={!canGive || amount === 0}
          onPress={() => {
            send(amount)
          }}
        >
          {translate('host.points.add')}
        </Button>
      </div>
    </div>
  )
}
